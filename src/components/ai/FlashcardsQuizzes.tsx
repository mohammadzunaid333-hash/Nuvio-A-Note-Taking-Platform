import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  XCircle,
  RotateCw,
  ArrowRight
} from 'lucide-react';
import { GeminiService } from '../../services/gemini';
import { Flashcard, Quiz } from '../../types';

export const FlashcardsQuizzes: React.FC = () => {
  const {
    flashcards,
    addFlashcards,
    quizzes,
    addQuiz,
    documents,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'flashcards' | 'quiz'>('flashcards');
  const [selectedDocId, setSelectedDocId] = useState<string>(documents[0]?.id || '');
  const [isGenerating, setIsGenerating] = useState(false);

  // Flashcards state
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Quiz state
  const currentQuiz = quizzes[0];
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const activeCard = flashcards[cardIndex] || flashcards[0];

  const handleNextCard = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev + 1) % (flashcards.length || 1));
  };

  const handlePrevCard = () => {
    setIsFlipped(false);
    setCardIndex((prev) => (prev - 1 + flashcards.length) % (flashcards.length || 1));
  };

  const handleGenerateCardsAndQuiz = async () => {
    const targetDoc = documents.find((d) => d.id === selectedDocId);
    if (!targetDoc) return;

    setIsGenerating(true);
    try {
      const docText = targetDoc.content || (targetDoc.blocks || []).map((b) => b.content).join(' ');
      const newCards = await GeminiService.generateFlashcards(targetDoc.title, docText);
      const newQuestions = await GeminiService.generateQuiz(targetDoc.title, docText);

      addFlashcards(newCards);
      const newQ: Quiz = {
        id: 'qz_' + Date.now(),
        title: `${targetDoc.title} Quiz`,
        sourceDocTitle: targetDoc.title,
        questions: newQuestions,
      };
      addQuiz(newQ);
      showToast('Flashcards & Quiz generated', targetDoc.title, 'success');
    } catch (e) {
      showToast('Generation failed', undefined, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 w-full overflow-y-auto bg-white text-[#202020]">
      <div className="max-w-4xl mx-auto w-full px-4 sm:px-8 md:px-12 py-6 space-y-6">
        {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#EAEAEA]">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-[#202020]">
            Flashcards & Quizzes
          </h1>
          <p className="text-xs text-[#777777] mt-0.5">
            Active recall and spaced repetition generated from your workspace documents.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedDocId}
            onChange={(e) => setSelectedDocId(e.target.value)}
            className="bg-[#FAFAFA] border border-[#EAEAEA] rounded px-2.5 py-1 text-xs text-[#202020]"
          >
            {documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.title}
              </option>
            ))}
          </select>

          <button
            onClick={handleGenerateCardsAndQuiz}
            disabled={isGenerating}
            className="flex items-center gap-1.5 px-3 py-1 bg-[#202020] hover:bg-[#333333] disabled:opacity-40 text-white rounded text-xs font-medium"
          >
            {isGenerating ? <RotateCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{isGenerating ? 'Generating...' : 'Generate AI Deck'}</span>
          </button>
        </div>
      </div>

      {/* Mode switch */}
      <div className="flex p-0.5 bg-[#FAFAFA] border border-[#EAEAEA] rounded w-fit text-xs">
        <button
          onClick={() => setActiveTab('flashcards')}
          className={`px-3 py-1 rounded ${activeTab === 'flashcards' ? 'bg-white shadow-2xs font-medium text-[#202020]' : 'text-[#777777]'}`}
        >
          Flashcards ({flashcards.length})
        </button>
        <button
          onClick={() => setActiveTab('quiz')}
          className={`px-3 py-1 rounded ${activeTab === 'quiz' ? 'bg-white shadow-2xs font-medium text-[#202020]' : 'text-[#777777]'}`}
        >
          Quizzes ({quizzes.length})
        </button>
      </div>

      {/* Flashcards View */}
      {activeTab === 'flashcards' && (
        <div className="space-y-4 max-w-md mx-auto">
          {activeCard ? (
            <div className="space-y-4">
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="min-h-56 p-6 rounded-lg border border-[#EAEAEA] bg-white hover:border-[#CCCCCC] cursor-pointer flex flex-col justify-between select-none shadow-2xs transition-all"
              >
                <div className="flex items-center justify-between text-[11px] text-[#777777]">
                  <span className="font-mono uppercase font-semibold">{activeCard.category}</span>
                  <span className="font-mono">
                    {cardIndex + 1} / {flashcards.length}
                  </span>
                </div>

                <div className="py-6 text-center">
                  {!isFlipped ? (
                    <div>
                      <span className="text-[10px] uppercase font-mono text-[#888888] block mb-1">Question</span>
                      <p className="text-sm font-semibold text-[#202020] leading-relaxed">
                        {activeCard.question}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <span className="text-[10px] uppercase font-mono text-emerald-600 block mb-1">Answer</span>
                      <p className="text-xs text-[#333333] leading-relaxed font-normal">
                        {activeCard.answer}
                      </p>
                    </div>
                  )}
                </div>

                <div className="text-center text-[10px] text-[#888888]">
                  Click card to flip
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <button
                  onClick={handlePrevCard}
                  className="px-3 py-1.5 rounded border border-[#EAEAEA] bg-white hover:bg-[#FAFAFA] text-[#555555]"
                >
                  Previous
                </button>
                <button
                  onClick={handleNextCard}
                  className="px-3 py-1.5 rounded bg-[#202020] hover:bg-[#333333] text-white"
                >
                  Next Card
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-center text-[#777777] py-8">No flashcards in deck.</p>
          )}
        </div>
      )}

      {/* Quiz View */}
      {activeTab === 'quiz' && (
        <div className="space-y-4 max-w-xl mx-auto">
          {currentQuiz ? (
            <div className="p-6 rounded-lg border border-[#EAEAEA] bg-white space-y-5 text-xs">
              <div className="border-b border-[#EAEAEA] pb-2">
                <h3 className="font-semibold text-sm text-[#202020]">{currentQuiz.title}</h3>
                <p className="text-[#777777] text-[11px]">Source: {currentQuiz.sourceDocTitle}</p>
              </div>

              <div className="space-y-4">
                {currentQuiz.questions.map((q, qIdx) => {
                  const userAnswer = selectedAnswers[qIdx];
                  return (
                    <div key={q.id} className="space-y-2 p-3 rounded bg-[#FAFAFA] border border-[#EAEAEA]">
                      <p className="font-medium text-[#202020]">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="space-y-1">
                        {q.options.map((opt, optIdx) => {
                          const isSelected = userAnswer === optIdx;
                          return (
                            <button
                              key={optIdx}
                              onClick={() => setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))}
                              className={`w-full text-left px-3 py-1.5 rounded border text-xs transition-colors flex items-center justify-between ${
                                isSelected
                                  ? 'bg-white border-[#202020] font-medium'
                                  : 'bg-white border-[#EAEAEA] hover:border-[#CCCCCC]'
                              }`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && optIdx === q.correctAnswer && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {!quizSubmitted ? (
                <button
                  onClick={() => {
                    setQuizSubmitted(true);
                    showToast('Quiz submitted', undefined, 'success');
                  }}
                  className="w-full py-2 bg-[#202020] hover:bg-[#333333] text-white rounded text-xs font-medium"
                >
                  Submit Answers
                </button>
              ) : (
                <div className="p-3 rounded bg-[#FAFAFA] border border-[#EAEAEA] flex items-center justify-between text-xs">
                  <span className="font-medium text-[#202020]">Assessment complete.</span>
                  <button
                    onClick={() => {
                      setQuizSubmitted(false);
                      setSelectedAnswers({});
                    }}
                    className="text-indigo-600 hover:underline"
                  >
                    Retake
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-center text-[#777777] py-8">No quizzes generated yet.</p>
          )}
        </div>
      )}
      </div>
    </div>
  );
};
