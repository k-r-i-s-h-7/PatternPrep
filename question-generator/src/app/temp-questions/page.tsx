"use client";
import { useState, useEffect } from "react";

interface Question {
  id: string;
  question_text: string;
  options: string[];
  difficulty: number;
  answer: string;
  solution: string;
  diagram_code: string | null;
  diagram: string | null;
  subject: string;
  chapter: string;
  topic: string;
  subtopic: string;
  created_at: string;
}

export default function TempQuestionsPage() {
  const [query, setQuery] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchQuestions = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    
    setLoading(true);
    setError("");
    try {
      const response = await fetch(
        `http://localhost:8001/get_questions?query=${encodeURIComponent(searchQuery)}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      setQuestions(data.results || []);
    } catch (err) {
      setError("Failed to fetch questions. Make sure the backend is running on port 8001.");
      console.error("Error fetching questions:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchQuestions(query);
  };

  const getDifficultyColor = (difficulty: number) => {
    if (difficulty <= 3) return "bg-green-100 text-green-800";
    if (difficulty <= 6) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getDifficultyLabel = (difficulty: number) => {
    if (difficulty <= 3) return "Easy";
    if (difficulty <= 6) return "Medium";
    return "Hard";
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Question Database Viewer
          </h1>
          <p className="text-gray-600">
            Temporary page to view questions from the database
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <form onSubmit={handleSubmit} className="flex gap-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter subject, topic, or chapter (e.g., Physics, Calculus, Electrostatics)..."
              className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? "Searching..." : "Search"}
            </button>
          </form>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Results Count */}
        {questions.length > 0 && (
          <div className="mb-4 text-gray-600">
            Found {questions.length} question{questions.length !== 1 ? 's' : ''}
          </div>
        )}

        {/* Questions List */}
        <div className="space-y-6">
          {questions.map((question, index) => (
            <div
              key={question.id || index}
              className="bg-white rounded-lg shadow-md p-6 border border-gray-200"
            >
              {/* Question Header */}
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">
                    Question
                  </h3>
                  <div className="text-gray-700 whitespace-pre-wrap">
                    {question.question_text}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`text-sm font-semibold px-3 py-1 rounded-full ${getDifficultyColor(
                      question.difficulty
                    )}`}
                  >
                    {getDifficultyLabel(question.difficulty)}
                  </span>
                  <span className="text-xs text-gray-500">
                    Diff: {question.difficulty}/10
                  </span>
                </div>
              </div>

              {/* Diagram */}
              {question.diagram && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-gray-600 mb-2">
                    Diagram:
                  </h4>
                  <img
                    src={`data:image/png;base64,${question.diagram}`}
                    alt="Question diagram"
                    className="max-w-md border border-gray-300 rounded-lg"
                  />
                </div>
              )}

              {/* Options */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">
                  Options:
                </h4>
                <div className="space-y-2">
                  {question.options.map((option, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-3 p-3 rounded-lg ${
                        String.fromCharCode(65 + idx) === question.answer
                          ? "bg-green-50 border border-green-200"
                          : "bg-gray-50 border border-gray-200"
                      }`}
                    >
                      <span
                        className={`font-semibold ${
                          String.fromCharCode(65 + idx) === question.answer
                            ? "text-green-600"
                            : "text-gray-600"
                        }`}
                      >
                        {String.fromCharCode(65 + idx)}.
                      </span>
                      <span className="text-gray-700">{option}</span>
                      {String.fromCharCode(65 + idx) === question.answer && (
                        <span className="text-green-600 text-sm font-semibold ml-auto">
                          ✓ Correct
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Solution */}
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-600 mb-2">
                  Solution:
                </h4>
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <div className="text-gray-700 whitespace-pre-wrap">
                    {question.solution}
                  </div>
                </div>
              </div>

              {/* Metadata */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600 border-t border-gray-200 pt-4">
                <div>
                  <span className="font-semibold">Subject:</span>
                  <div>{question.subject}</div>
                </div>
                <div>
                  <span className="font-semibold">Chapter:</span>
                  <div>{question.chapter}</div>
                </div>
                <div>
                  <span className="font-semibold">Topic:</span>
                  <div>{question.topic}</div>
                </div>
                <div>
                  <span className="font-semibold">Subtopic:</span>
                  <div>{question.subtopic}</div>
                </div>
              </div>

              {/* Diagram Code (if available) */}
              {question.diagram_code && (
                <div className="mt-4">
                  <h4 className="text-sm font-semibold text-gray-600 mb-2">
                    Diagram Code:
                  </h4>
                  <pre className="bg-gray-900 text-gray-100 p-3 rounded-lg text-xs overflow-x-auto">
                    {question.diagram_code}
                  </pre>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* No Results */}
        {!loading && questions.length === 0 && query && (
          <div className="text-center text-gray-500 py-8">
            No questions found for "{query}". Try a different search term.
          </div>
        )}

        {/* Empty State */}
        {!loading && questions.length === 0 && !query && (
          <div className="text-center text-gray-500 py-8">
            Enter a search term above to find questions from the database.
          </div>
        )}
      </div>
    </div>
  );
}