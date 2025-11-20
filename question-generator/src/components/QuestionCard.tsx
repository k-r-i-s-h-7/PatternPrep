"use client";
import { useState } from "react";
import { ChevronDown, CheckCircle, Lightbulb, Clock, BarChart3, XCircle } from "lucide-react";
import DifficultyBadge from "./DifficultyBadge";
import LatexRenderer from "./LatexRenderer";
import { Question } from "@/lib/types";

// Helper function to normalize answer format
const normalizeAnswer = (answer: string, options: string[]): string => {
  if (!answer || !options || options.length === 0) return 'A';
  
  // If answer is already a single letter (A, B, C, D), return it
  if (/^[A-D]$/i.test(answer.trim())) {
    return answer.trim().toUpperCase();
  }
  
  // Check for format like "C) text" or "C text" at the start
  const letterMatch = answer.match(/^([A-D])\s*[\)\.]?\s*/i);
  if (letterMatch) {
    return letterMatch[1].toUpperCase();
  }
  
  // If answer is in Option_X format, extract index
  const optionMatch = answer.match(/Option_?(\d+)/i);
  if (optionMatch) {
    const index = parseInt(optionMatch[1]);
    if (index >= 0 && index < options.length) {
      return String.fromCharCode(65 + index);
    }
  }
  
  // Try to match the answer text with one of the options
  const cleanAnswer = answer.replace(/^[A-D]\s*[\)\.]?\s*/i, '').trim();
  
  for (let i = 0; i < options.length; i++) {
    const cleanOption = options[i].replace(/^[A-D]\s*[\)\.]?\s*/i, '').trim();
    
    if (cleanOption === cleanAnswer || cleanOption.replace(/\s+/g, '') === cleanAnswer.replace(/\s+/g, '')) {
      return String.fromCharCode(65 + i);
    }
  }
  
  const firstChar = answer.charAt(0).toUpperCase();
  return /[A-D]/.test(firstChar) ? firstChar : 'A';
};

// Helper function to clean option text (remove "A) " prefix)
const cleanOptionText = (option: string): string => {
  return option.replace(/^[A-D]\s*[\)\.]?\s*/i, '').trim();
};

interface QuestionCardProps {
  question: Question;
  showSolutionInitially?: boolean;
  onAnswer?: (selectedOption: string, isCorrect: boolean) => void;
}

export default function QuestionCard({ 
  question, 
  showSolutionInitially = false,
  onAnswer 
}: QuestionCardProps) {
  const [showSolution, setShowSolution] = useState(showSolutionInitially);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Safe defaults for question data
  const safeQuestion = {
    ...question,
    options: question.options || [],
    difficulty: question.difficulty || 5,
    answer: question.answer || 'A',
    solution: question.solution || 'No solution available',
    question_text: question.question_text || 'No question text available',
    subject: question.subject || 'Unknown Subject',
    topic: question.topic || 'Unknown Topic'
  };

  // Normalize the answer
  const normalizedAnswer = normalizeAnswer(safeQuestion.answer, safeQuestion.options);

  const handleOptionSelect = (option: string, index: number) => {
    if (selectedOption) return;
    
    const optionLetter = String.fromCharCode(65 + index);
    setSelectedOption(optionLetter);
    
    if (onAnswer) {
      onAnswer(optionLetter, optionLetter === normalizedAnswer);
    }
  };

  const isCorrect = selectedOption === normalizedAnswer;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 border border-blue-100 hover:border-blue-200 transition-all duration-300">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-100 px-3 py-1 rounded-full">
              Question
            </span>
            <DifficultyBadge difficulty={safeQuestion.difficulty} />
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-500">
            {safeQuestion.subject && (
              <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200">
                {safeQuestion.subject}
              </span>
            )}
            {safeQuestion.topic && (
              <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full border border-green-200">
                {safeQuestion.topic}
              </span>
            )}
          </div>
        </div>

        {/* Question Text */}
        <div className="text-lg text-gray-800 leading-relaxed bg-blue-50/50 p-4 rounded-xl border border-blue-100">
          <LatexRenderer text={safeQuestion.question_text} />
        </div>

        {/* Diagram */}
        {safeQuestion.diagram_image && (
          <div className="my-4 p-4 bg-white border border-blue-200 rounded-xl shadow-inner">
            <img
              src={`data:image/png;base64,${safeQuestion.diagram_image}`}
              alt="Diagram"
              className="w-full max-w-md mx-auto rounded-lg"
            />
          </div>
        )}

        {/* Options */}
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Options
          </h3>
          <div className="space-y-3">
            {safeQuestion.options.map((opt, idx) => {
              const optionLetter = String.fromCharCode(65 + idx);
              const isSelected = selectedOption === optionLetter;
              const isCorrectOption = optionLetter === normalizedAnswer;
              const showAsCorrect = selectedOption && isCorrectOption;
              const showAsIncorrect = isSelected && !isCorrectOption;

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionSelect(opt, idx)}
                  disabled={!!selectedOption}
                  className={`w-full text-left flex items-start gap-4 p-4 rounded-xl border-2 transition-all duration-200 ${
                    isSelected
                      ? showAsCorrect
                        ? "bg-green-50 border-green-400 shadow-lg shadow-green-100"
                        : showAsIncorrect
                        ? "bg-red-50 border-red-400 shadow-lg shadow-red-100"
                        : "bg-blue-50 border-blue-400 shadow-lg shadow-blue-100"
                      : "bg-white border-blue-200 hover:border-blue-400 hover:bg-blue-50/50"
                  } disabled:cursor-default`}
                >
                  <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${
                    isSelected
                      ? showAsCorrect
                        ? "bg-green-500 text-white border-green-500"
                        : showAsIncorrect
                        ? "bg-red-500 text-white border-red-500"
                        : "bg-blue-500 text-white border-blue-500"
                      : "bg-gray-100 text-gray-600 border-gray-300"
                  }`}>
                    {optionLetter}
                  </div>
                  <span className={`font-medium flex-1 mt-1 ${
                    isSelected
                      ? showAsCorrect
                        ? "text-green-800"
                        : showAsIncorrect
                        ? "text-red-800"
                        : "text-blue-800"
                      : "text-gray-700"
                  }`}>
                    <LatexRenderer text={cleanOptionText(opt)} />
                  </span>
                  {showAsCorrect && (
                    <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-1" />
                  )}
                  {showAsIncorrect && (
                    <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Solution Toggle */}
        <div className="border-t border-blue-200/50 pt-6">
          <button
            onClick={() => setShowSolution(!showSolution)}
            className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold transition-all duration-300 ${
              showSolution
                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg shadow-green-200"
                : "bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300"
            }`}
          >
            {showSolution ? (
              <>
                <ChevronDown className="w-5 h-5" />
                Hide Solution
              </>
            ) : (
              <>
                <Lightbulb className="w-5 h-5" />
                Show Solution
              </>
            )}
          </button>

          {showSolution && (
            <div className="mt-6 space-y-6 animate-fadeIn">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-5">
                <div className="flex items-center gap-3 mb-3">
                  <CheckCircle className="w-6 h-6 text-green-500" />
                  <span className="font-bold text-green-800 text-lg">
                    Correct Answer: <LatexRenderer text={safeQuestion.answer} />
                  </span>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  Step-by-Step Solution
                </h3>
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border-2 border-blue-200 text-gray-800 leading-relaxed space-y-3">
                  <LatexRenderer text={safeQuestion.solution} />
                </div>
              </div>

              {safeQuestion.diagram_code && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">
                    Diagram Code (LaTeX)
                  </h3>
                  <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl text-xs overflow-x-auto border-2 border-gray-700">
                    {safeQuestion.diagram_code}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}