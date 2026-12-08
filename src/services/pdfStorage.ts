/**
 * NUVIO PDF Storage Engine
 * Handles persistent binary PDF storage in browser IndexedDB.
 * Prevents localStorage quota limits (which fail on files > 4MB)
 * and enables instant offline reopening and page rendering.
 */

const DB_NAME = 'nuvio_pdf_binary_store';
const STORE_NAME = 'pdf_blobs';
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      return reject(new Error('IndexedDB is not supported in this environment'));
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open PDF IndexedDB'));
  });
}

export const PdfStorageService = {
  /**
   * Save PDF binary data (ArrayBuffer or Blob)
   */
  async savePdfBinary(id: string, data: ArrayBuffer | Uint8Array | Blob): Promise<void> {
    try {
      let buffer: ArrayBuffer;
      if (data instanceof Blob) {
        buffer = await data.arrayBuffer();
      } else if (data instanceof Uint8Array) {
        buffer = data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
      } else {
        buffer = data;
      }

      const db = await openDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.put(buffer, id);

        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error || new Error('Failed to store PDF buffer'));
      });
    } catch (err) {
      console.warn('[PdfStorageService] save error:', err);
    }
  },

  /**
   * Retrieve PDF binary data
   */
  async getPdfBinary(id: string): Promise<ArrayBuffer | null> {
    try {
      const db = await openDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.get(id);

        req.onsuccess = () => {
          if (req.result) {
            resolve(req.result as ArrayBuffer);
          } else {
            resolve(null);
          }
        };
        req.onerror = () => reject(req.error || new Error('Failed to retrieve PDF buffer'));
      });
    } catch (err) {
      console.warn('[PdfStorageService] get error:', err);
      return null;
    }
  },

  /**
   * Delete PDF binary data
   */
  async deletePdfBinary(id: string): Promise<void> {
    try {
      const db = await openDb();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const req = store.delete(id);

        req.onsuccess = () => resolve();
        req.onerror = () => reject(req.error || new Error('Failed to delete PDF buffer'));
      });
    } catch (err) {
      console.warn('[PdfStorageService] delete error:', err);
    }
  },

  /**
   * Generate a compliant minimal PDF binary from structured text pages
   * for default or synthetic documents so PDF.js can render them natively.
   */
  createSyntheticPdfBuffer(
    docTitle: string,
    pages: { pageNumber: number; text: string }[]
  ): ArrayBuffer {
    // Generate valid PDF-1.4 file with standard Helvetica font
    const pageObjects: string[] = [];
    const numPages = Math.max(1, pages.length);

    // Header
    let pdfStr = '%PDF-1.4\n%âãÏÓ\n';
    const offsets: number[] = [0]; // 0 is dummy

    // Helper to add an object
    const addObject = (content: string): number => {
      offsets.push(pdfStr.length);
      const objNum = offsets.length - 1;
      pdfStr += `${objNum} 0 obj\n${content}\nendobj\n`;
      return objNum;
    };

    // 1: Catalog (deferred, will point to Pages obj 2)
    // We will allocate obj 1 (Catalog) and obj 2 (Pages)
    offsets.push(pdfStr.length); // obj 1 placeholder
    pdfStr += '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';

    offsets.push(pdfStr.length); // obj 2 placeholder
    // We'll calculate pageKids
    const pageKids: string[] = [];
    // We need Font obj as well
    const fontObjNum = 3;
    offsets.push(pdfStr.length); // obj 3: Font
    pdfStr += '3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n';

    let currentObj = 4;
    for (let i = 0; i < numPages; i++) {
      const pageNum = i + 1;
      const pageData = pages[i] || { pageNumber: pageNum, text: `Page ${pageNum} content` };

      // Escape text for PDF string
      const lines = (pageData.text || '')
        .split('\n')
        .slice(0, 32)
        .map((l) => l.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)'));

      // Construct stream content
      let stream = 'BT\n/F1 14 Tf\n50 750 Td\n(' + (i === 0 ? docTitle : `Page ${pageNum} - ${docTitle}`).slice(0, 50) + ') Tj\n';
      stream += '0 -24 Td\n/F1 10 Tf\n';

      for (const line of lines) {
        if (!line.trim()) {
          stream += '0 -14 Td\n';
        } else {
          // split long lines
          const sub = line.slice(0, 85);
          stream += `(${sub}) Tj\n0 -14 Td\n`;
        }
      }
      stream += 'ET\n';

      const streamLength = stream.length;
      const contentObjNum = currentObj++;
      const pageObjNum = currentObj++;

      pageKids.push(`${pageObjNum} 0 R`);

      // Content object
      offsets.push(pdfStr.length);
      pdfStr += `${contentObjNum} 0 obj\n<< /Length ${streamLength} >>\nstream\n${stream}endstream\nendobj\n`;

      // Page object
      offsets.push(pdfStr.length);
      pdfStr += `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Contents ${contentObjNum} 0 R /Resources << /Font << /F1 3 0 R >> >> >>\nendobj\n`;
    }

    // Now overwrite Pages object (obj 2)
    const pagesObjContent = `<< /Type /Pages /Kids [${pageKids.join(' ')}] /Count ${numPages} >>`;
    // Rebuild proper xref
    // Simple way: construct string cleanly
    const finalPdf = buildCleanPdf(docTitle, pages);
    const enc = new TextEncoder();
    return enc.encode(finalPdf).buffer as ArrayBuffer;
  },
};

function buildCleanPdf(
  docTitle: string,
  pages: { pageNumber: number; text: string }[]
): string {
  const numPages = Math.max(1, pages.length);
  const objects: { num: number; content: string }[] = [];

  let nextNum = 1;
  const catalogNum = nextNum++;
  const pagesRootNum = nextNum++;
  const fontNum = nextNum++;

  objects.push({
    num: fontNum,
    content: '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  });

  const pageKidsRefs: string[] = [];

  for (let i = 0; i < numPages; i++) {
    const pageNum = i + 1;
    const pageData = pages[i] || { pageNumber: pageNum, text: `Page ${pageNum}` };
    const contentNum = nextNum++;
    const pageNumObj = nextNum++;
    pageKidsRefs.push(`${pageNumObj} 0 R`);

    const cleanLines = (pageData.text || '')
      .split('\n')
      .slice(0, 36)
      .map((l) =>
        l.replace(/[\(\)\\]/g, (c) => '\\' + c)
      );

    let stream = 'BT\n/F1 13 Tf\n40 780 Td\n(' + (i === 0 ? docTitle : `${docTitle} — Page ${pageNum}`).slice(0, 60) + ') Tj\n';
    stream += '0 -22 Td\n/F1 9.5 Tf\n';

    for (const l of cleanLines) {
      if (!l.trim()) {
        stream += '0 -13 Td\n';
      } else {
        stream += `(${l.slice(0, 95)}) Tj\n0 -13 Td\n`;
      }
    }
    stream += 'ET';

    objects.push({
      num: contentNum,
      content: `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    });

    objects.push({
      num: pageNumObj,
      content: `<< /Type /Page /Parent ${pagesRootNum} 0 R /MediaBox [0 0 595.28 841.89] /Contents ${contentNum} 0 R /Resources << /Font << /F1 ${fontNum} 0 R >> >> >>`,
    });
  }

  objects.unshift({
    num: pagesRootNum,
    content: `<< /Type /Pages /Kids [${pageKidsRefs.join(' ')}] /Count ${numPages} >>`,
  });

  objects.unshift({
    num: catalogNum,
    content: `<< /Type /Catalog /Pages ${pagesRootNum} 0 R >>`,
  });

  // Sort by object number
  objects.sort((a, b) => a.num - b.num);

  let output = '%PDF-1.4\n%âãÏÓ\n';
  const xrefOffsets: number[] = [0];

  for (const obj of objects) {
    xrefOffsets[obj.num] = output.length;
    output += `${obj.num} 0 obj\n${obj.content}\nendobj\n`;
  }

  const startXref = output.length;
  output += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    const off = String(xrefOffsets[i] || 0).padStart(10, '0');
    output += `${off} 00000 n \n`;
  }

  output += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogNum} 0 R >>\nstartxref\n${startXref}\n%%EOF\n`;
  return output;
}
