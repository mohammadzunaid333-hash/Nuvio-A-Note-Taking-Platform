import React, { useState } from 'react';
import {
  GraduationCap,
  Sparkles,
  RotateCw,
  CheckCircle2,
  XCircle,
  HelpCircle,
  BookOpen,
  Layers,
  ChevronRight,
  ChevronLeft,
  Plus,
  Bookmark,
  Check
} from 'lucide-react';
import { PDFDocument, Flashcard, QuizQuestion } from '../../types';
import { GeminiService } from '../../services/gemini';
import { useApp } from '../../context/AppContext';

interface PDFStudyAssistantProps {
  document: PDFDocument;
  onJumpToPage: (page: number) => void;
  showToast: (title: string, message?: string, type?: 'info' | 'success' | 'error') => void;
}

type StudyMode = 'mcq' | 'short_answer' | 'long_answer' | 'flashcards' | 'glossary';

export const PDFStudyAssistant: React.FC<PDFStudyAssistantProps> = ({
  document: doc,
  onJumpToPage,
  showToast,
}) => {
  const { addFlashcards, addQuiz } = useApp();

  const [activeStudyMode, setActiveStudyMode] = useState<StudyMode>('mcq');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [studyData, setStudyData] = useState<any[]>([]);

  // MCQ state: user answers and checked state
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showExplanations, setShowExplanations] = useState<Record<string, boolean>>({});

  // Flashcards state
  const [activeCardIndex, setActiveCardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [savedCards, setSavedCards] = useState<boolean>(false);

  // Short/Long answer reveal toggles
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});

  const handleGenerate = async () => {
    setIsLoading(true);
    setSelectedAnswers({});
    setShowExplanations({});
    setActiveCardIndex(0);
    setIsFlipped(false);
    setSavedCards(false);

    try {
      const pagesToUse =
        doc.extractedPages && doc.extractedPages.length > 0
          ? doc.extractedPages
          : [{ pageNumber: 1, text: doc.fullText }];

      const results = await GeminiService.generateStudyMaterials(
        activeStudyMode,
        pagesToUse,
        questionCount,
        difficulty,
        doc.title
      );

      setStudyData(results);
      showToast('Study Materials Generated', `${results.length} items created`, 'success');
    } catch (e) {
      showToast('Generation failed', undefined, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectAnswer = (qId: string, optionIdx: number) => {
    if (showExplanations[qId]) return;
    setSelectedAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleCheckAnswer = (qId: string) => {
    setShowExplanations((prev) => ({ ...prev, [qId]: true }));
  };

  const calculateScore = () => {
    let correct = 0;
    studyData.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    return correct;
  };

  const handleSaveFlashcardsToWorkspace = () => {
    if (!studyData.length || activeStudyMode !== 'flashcards') return;

    const cardsToAdd: Flashcard[] = studyData.map((c, idx) => ({
      id: 'fc_pdf_' + Date.now() + '_' + idx,
      question: c.question,
      answer: c.answer,
      category: doc.title.replace(/\.pdf$/i, ''),
      difficulty: (c.difficulty as 'easy' | 'medium' | 'hard') || difficulty,
    }));

    addFlashcards(cardsToAdd);
    setSavedCards(true);
    showToast('Saved to Flashcards', `${cardsToAdd.length} cards added to your library`, 'success');
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white text-[#202020] overflow-hidden select-none text-xs">
      {/* Top Navigation Mode Tabs */}
      <div className="h-10 border-b border-[#EAEAEA] bg-[#FAFAFA] px-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { id: 'mcq' as const, label: 'MCQ Quiz' },
            { id: 'short_answer' as const, label: 'Short Answer' },
            { id: 'long_answer' as const, label: 'Essay / Long Qs' },
            { id: 'flashcards' as const, label: 'Flashcards' },
            { id: 'glossary' as const, label: 'Glossary & Terms' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveStudyMode(tab.id);
                setStudyData([]);
              }}
              className={`px-2.5 py-1 rounded text-xs transition-colors shrink-0 ${
                activeStudyMode === tab.id
                  ? 'bg-white font-medium text-[#202020] shadow-2xs border border-[#EAEAEA]'
                  : 'text-[#666666] hover:text-[#202020]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Question Count & Difficulty Selectors */}
        <div className="flex items-center gap-2">
          <select
            value={questionCount}
            onChange={(e) => setQuestionCount(parseInt(e.target.value, 10))}
            className="bg-white border border-[#EAEAEA] rounded px-2 py-0.5 text-[11px] text-[#555555]"
          >
            <option value={3}>3 Items</option>
            <option value={5}>5 Items</option>
            <option value={10}>10 Items</option>
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as any)}
            className="bg-white border border-[#EAEAEA] rounded px-2 py-0.5 text-[11px] text-[#555555] capitalize"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Action Bar */}
      <div className="p-3 border-b border-[#EAEAEA] bg-white flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#202020] hover:bg-[#333333] text-white text-xs font-medium disabled:opacity-40"
          >
            {isLoading ? (
              <RotateCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
            ) : (
              <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
            )}
            <span>
              {isLoading
                ? 'Synthesizing...'
                : `Generate ${activeStudyMode.replace('_', ' ').toUpperCase()}`}
            </span>
          </button>

          {activeStudyMode === 'mcq' && studyData.length > 0 && (
            <span className="text-[11px] font-mono text-[#555555] bg-[#FAFAFA] px-2 py-1 rounded border border-[#EAEAEA]">
              Score: {calculateScore()} / {studyData.length}
            </span>
          )}
        </div>

        {activeStudyMode === 'flashcards' && studyData.length > 0 && (
          <button
            onClick={handleSaveFlashcardsToWorkspace}
            disabled={savedCards}
            className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-medium border transition-colors ${
              savedCards
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-white hover:bg-[#F5F5F5] text-[#202020] border-[#EAEAEA]'
            }`}
          >
            {savedCards ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5 text-indigo-600" />}
            <span>{savedCards ? 'Saved to Workspace' : 'Save to Flashcards'}</span>
          </button>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full">
        {isLoading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
            <RotateCw className="w-6 h-6 animate-spin text-indigo-600" />
            <p className="text-xs font-medium text-[#202020]">Generating grounded study materials...</p>
            <p className="text-[11px] text-[#888888]">Extracting syllabus concepts and generating answers</p>
          </div>
        ) : studyData.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
            <GraduationCap className="w-8 h-8 text-indigo-500/60" />
            <h4 className="text-xs font-semibold text-[#202020]">AI Study Assistant</h4>
            <p className="text-[11px] text-[#888888] max-w-sm">
              Generate interactive multiple-choice quizzes, flashcards, short-answer questions, and terminology glossaries directly from this PDF.
            </p>
            <button
              onClick={handleGenerate}
              className="mt-2 px-4 py-2 bg-[#202020] text-white rounded text-xs font-medium hover:bg-[#333333]"
            >
              Generate 5 Practice Questions
            </button>
          </div>
        ) : (
          /* Render based on mode */
          <div className="space-y-4">
            {/* MCQ Quiz Render */}
            {activeStudyMode === 'mcq' && (
              <div className="space-y-4">
                {studyData.map((q: QuizQuestion & { page?: number }, idx) => {
                  const isAnswered = selectedAnswers[q.id] !== undefined;
                  const isChecked = showExplanations[q.id];
                  const userChoice = selectedAnswers[q.id];
                  const isCorrect = userChoice === q.correctAnswer;

                  return (
                    <div
                      key={q.id || idx}
                      className="bg-white border border-[#EAEAEA] rounded-lg p-5 shadow-2xs space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h4 className="font-semibold text-xs text-[#202020]">
                          <span className="font-mono text-[#888888] mr-1.5">Q{idx + 1}.</span>
                          {q.question}
                        </h4>
                        {q.page && (
                          <button
                            onClick={() => onJumpToPage(q.page!)}
                            className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-mono shrink-0 hover:bg-indigo-100"
                          >
                            Page {q.page}
                          </button>
                        )}
                      </div>

                      {/* Options */}
                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = userChoice === optIdx;
                          let btnStyle = 'bg-[#FAFAFA] border-[#EAEAEA] text-[#333333] hover:bg-[#F5F5F5]';

                          if (isChecked) {
                            if (optIdx === q.correctAnswer) {
                              btnStyle = 'bg-emerald-50 border-emerald-300 text-emerald-800 font-medium';
                            } else if (isSelected && !isCorrect) {
                              btnStyle = 'bg-rose-50 border-rose-300 text-rose-800 line-through';
                            }
                          } else if (isSelected) {
                            btnStyle = 'bg-indigo-50 border-indigo-400 text-indigo-900 font-medium';
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => handleSelectAnswer(q.id, optIdx)}
                              className={`w-full text-left p-2.5 rounded border text-xs flex items-center justify-between transition-colors ${btnStyle}`}
                            >
                              <span>
                                <span className="font-mono text-[#888888] mr-2">
                                  {String.fromCharCode(65 + optIdx)}.
                                </span>
                                {opt}
                              </span>
                              {isChecked && optIdx === q.correctAnswer && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                              )}
                              {isChecked && isSelected && !isCorrect && (
                                <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Check Button & Explanation */}
                      {!isChecked ? (
                        <button
                          onClick={() => handleCheckAnswer(q.id)}
                          disabled={!isAnswered}
                          className="px-3 py-1 rounded bg-[#202020] text-white text-xs disabled:opacity-30"
                        >
                          Check Answer
                        </button>
                      ) : (
                        <div className="p-3 rounded bg-[#FAFAFA] border border-[#EAEAEA] space-y-1 text-xs">
                          <p className={`font-semibold ${isCorrect ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {isCorrect ? 'Correct!' : 'Incorrect'}
                          </p>
                          <p className="text-[#555555] leading-relaxed">{q.explanation}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Flashcards Flip Mode */}
            {activeStudyMode === 'flashcards' && (
              <div className="flex flex-col items-center justify-center space-y-5 py-4">
                {studyData[activeCardIndex] && (
                  <div
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="w-full max-w-lg min-h-[220px] rounded-xl border border-[#EAEAEA] bg-white shadow-sm p-8 cursor-pointer flex flex-col justify-between hover:border-indigo-300 transition-all text-center select-none"
                  >
                    <div className="flex items-center justify-between text-[11px] text-[#888888]">
                      <span className="font-mono">
                        Card {activeCardIndex + 1} of {studyData.length}
                      </span>
                      <span className="text-[10px] font-mono uppercase bg-[#FAFAFA] px-2 py-0.5 rounded border border-[#EAEAEA]">
                        Click to Flip
                      </span>
                    </div>

                    <div className="my-auto py-4">
                      {!isFlipped ? (
                        <div className="space-y-2">
                          <p className="text-[11px] font-semibold text-indigo-600 uppercase tracking-wider">
                            Question
                          </p>
                          <p className="text-sm font-semibold text-[#202020] leading-snug">
                            {studyData[activeCardIndex].question}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p className="text-[11px] font-semibold text-emerald-600 uppercase tracking-wider">
                            Answer
                          </p>
                          <p className="text-xs text-[#333333] leading-relaxed">
                            {studyData[activeCardIndex].answer}
                          </p>
                          {studyData[activeCardIndex].page && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                onJumpToPage(studyData[activeCardIndex].page);
                              }}
                              className="inline-block mt-2 px-2 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-mono"
                            >
                              Source: Page {studyData[activeCardIndex].page}
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="text-[10px] text-[#AAAAAA] font-mono">
                      Category: {doc.title.slice(0, 32)}
                    </div>
                  </div>
                )}

                {/* Flip Navigation Controls */}
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setActiveCardIndex((i) => Math.max(0, i - 1));
                      setIsFlipped(false);
                    }}
                    disabled={activeCardIndex <= 0}
                    className="p-2 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-xs text-[#555555]">
                    {activeCardIndex + 1} / {studyData.length}
                  </span>
                  <button
                    onClick={() => {
                      setActiveCardIndex((i) => Math.min(studyData.length - 1, i + 1));
                      setIsFlipped(false);
                    }}
                    disabled={activeCardIndex >= studyData.length - 1}
                    className="p-2 rounded bg-white border border-[#EAEAEA] hover:bg-[#F5F5F5] disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Short Answer Questions */}
            {activeStudyMode === 'short_answer' && (
              <div className="space-y-3">
                {studyData.map((item, i) => (
                  <div key={i} className="bg-white border border-[#EAEAEA] rounded-lg p-5 shadow-2xs space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-semibold text-xs text-[#202020]">
                        <span className="font-mono text-[#888888] mr-1.5">{i + 1}.</span>
                        {item.question}
                      </h4>
                      {item.page && (
                        <button
                          onClick={() => onJumpToPage(item.page)}
                          className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-mono shrink-0 hover:bg-indigo-100"
                        >
                          Page {item.page}
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() =>
                        setRevealedAnswers((prev) => ({ ...prev, [i]: !prev[i] }))
                      }
                      className="px-2.5 py-1 rounded bg-[#FAFAFA] border border-[#EAEAEA] hover:bg-[#F5F5F5] text-xs text-[#555555]"
                    >
                      {revealedAnswers[i] ? 'Hide Model Answer' : 'Show Model Answer'}
                    </button>

                    {revealedAnswers[i] && (
                      <div className="p-3 rounded bg-[#FAFAFA] border border-[#EAEAEA] space-y-2 text-xs">
                        <div>
                          <p className="font-semibold text-emerald-700">Model Answer:</p>
                          <p className="text-[#333333] leading-relaxed mt-0.5">{item.modelAnswer}</p>
                        </div>
                        {item.keyPoints && (
                          <div>
                            <p className="text-[11px] font-semibold text-[#666666]">Scoring Criteria / Key Points:</p>
                            <ul className="list-disc list-inside space-y-0.5 text-[#555555] text-[11px] mt-0.5">
                              {item.keyPoints.map((kp: string, idx: number) => (
                                <li key={idx}>{kp}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Long Answer / Essay */}
            {activeStudyMode === 'long_answer' && (
              <div className="space-y-4">
                {studyData.map((item, i) => (
                  <div key={i} className="bg-white border border-[#EAEAEA] rounded-lg p-5 shadow-2xs space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-bold text-xs text-[#202020]">
                        <span className="font-mono text-[#888888] mr-1.5">Prompt {i + 1}:</span>
                        {item.question}
                      </h4>
                      {item.page && (
                        <button
                          onClick={() => onJumpToPage(item.page)}
                          className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-mono shrink-0 hover:bg-indigo-100"
                        >
                          Page {item.page}
                        </button>
                      )}
                    </div>

                    <p className="text-xs text-[#555555] leading-relaxed bg-[#FAFAFA] p-3 rounded border border-[#EAEAEA]">
                      {item.prompt || 'Synthesize a cohesive essay addressing all architectural constraints and findings.'}
                    </p>

                    {item.gradingCriteria && (
                      <div className="p-3 rounded bg-white border border-[#EAEAEA] space-y-1.5">
                        <p className="text-[11px] font-semibold text-[#202020]">Grading Rubric & Expected Components:</p>
                        <ul className="list-disc list-inside space-y-1 text-[11px] text-[#555555]">
                          {item.gradingCriteria.map((gc: string, idx: number) => (
                            <li key={idx}>{gc}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Glossary & Key Terminology */}
            {activeStudyMode === 'glossary' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {studyData.map((term, i) => (
                  <div key={i} className="bg-white border border-[#EAEAEA] rounded-lg p-4 shadow-2xs space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-indigo-600">{term.term}</h4>
                      {term.page && (
                        <button
                          onClick={() => onJumpToPage(term.page)}
                          className="px-1.5 py-0.5 rounded bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-mono hover:bg-indigo-100"
                        >
                          Page {term.page}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#202020] leading-relaxed">{term.definition}</p>
                    {term.contextSnippet && (
                      <p className="text-[11px] text-[#777777] italic border-l-2 border-[#CCCCCC] pl-2">
                        "{term.contextSnippet}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
