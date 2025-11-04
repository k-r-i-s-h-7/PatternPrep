"use client";
import { useState, useEffect } from "react";
import { Search, Filter, BookOpen, Clock, BarChart3, AlertCircle } from "lucide-react";
import QuestionCard from "@/components/QuestionCard";
import LoadingAnimation from "@/components/LoadingAnimation";
import { Question, ApiQuestionResponse } from "@/lib/types";

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState({
    difficulty: "all",
    subject: "all",
    sortBy: "relevance"
  });

  const searchQuestions = async (searchQuery: string) => {
    if (!searchQuery.trim()) {
      setQuestions([]);
      return;
    };
    
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(
        `http://localhost:8001/get_questions?query=${encodeURIComponent(searchQuery)}`
      );
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data: ApiQuestionResponse = await response.json();
      
      // Validate and sanitize the data
      const validQuestions = (data.results || []).filter(q => 
        q && 
        q.question_text && 
        Array.isArray(q.options) && 
        q.options.length > 0 &&
        q.answer &&
        q.solution
      ).map(q => ({
        ...q,
        options: q.options || [],
        difficulty: q.difficulty || 5,
        answer: q.answer || 'A',
        solution: q.solution || 'No solution available',
        question_text: q.question_text || 'No question text'
      }));
      
      setQuestions(validQuestions);
      
    } catch (error) {
      console.error("Search error:", error);
      setError(error instanceof Error ? error.message : "Failed to search questions");
      setQuestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchQuestions(query);
  };

  // Safe filtering and sorting
  const filteredQuestions = questions.filter(q => {
    if (!q) return false;
    
    if (filters.difficulty !== "all") {
      const difficultyFilter = parseInt(filters.difficulty);
      if (filters.difficulty === "3" && q.difficulty > 3) return false;
      if (filters.difficulty === "6" && (q.difficulty <= 3 || q.difficulty > 6)) return false;
      if (filters.difficulty === "10" && q.difficulty <= 6) return false;
    }
    
    if (filters.subject !== "all" && q.subject !== filters.subject) return false;
    return true;
  });

  const sortedQuestions = [...filteredQuestions].sort((a, b) => {
    switch (filters.sortBy) {
      case "difficulty":
        return (b.difficulty || 0) - (a.difficulty || 0);
      case "easy":
        return (a.difficulty || 0) - (b.difficulty || 0);
      default:
        return 0;
    }
  });

  const subjects = [...new Set(questions.map(q => q?.subject).filter(Boolean))] as string[];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent mb-4">
            Search Question Bank
          </h1>
          <p className="text-gray-600 text-lg">
            Find existing questions from our database using semantic search
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="mb-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by topic, concept, or question type (e.g., 'integration problems', 'electrostatics mcq')..."
              className="block w-full pl-10 pr-32 py-4 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg shadow-lg"
            />
            <button
              type="submit"
              disabled={isLoading || !query.trim()}
              className="absolute right-2 top-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-2 rounded-xl font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Searching..." : "Search"}
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
            <div>
              <p className="text-red-800 font-medium">Search Error</p>
              <p className="text-red-600 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Filters - Only show when we have results */}
        {questions.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8 border border-blue-100">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-700">Filters</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Difficulty
                </label>
                <select
                  value={filters.difficulty}
                  onChange={(e) => setFilters(prev => ({ ...prev, difficulty: e.target.value }))}
                  className="w-full border-2 border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="all">All Levels</option>
                  <option value="3">Easy (1-3)</option>
                  <option value="6">Medium (4-6)</option>
                  <option value="10">Hard (7-10)</option>
                </select>
              </div>
              
              {subjects.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Subject
                  </label>
                  <select
                    value={filters.subject}
                    onChange={(e) => setFilters(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full border-2 border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="all">All Subjects</option>
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort By
                </label>
                <select
                  value={filters.sortBy}
                  onChange={(e) => setFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                  className="w-full border-2 border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="relevance">Relevance</option>
                  <option value="difficulty">Hardest First</option>
                  <option value="easy">Easiest First</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              {isLoading ? "Searching..." : `Found ${sortedQuestions.length} Questions`}
            </h2>
            {questions.length > 0 && (
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <BookOpen className="w-4 h-4" />
                  <span>{subjects.length} subjects</span>
                </div>
                <div className="flex items-center gap-1">
                  <BarChart3 className="w-4 h-4" />
                  <span>Difficulty filtered</span>
                </div>
              </div>
            )}
          </div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <LoadingAnimation text="Searching questions..." />
            </div>
          ) : sortedQuestions.length > 0 ? (
            <div className="grid gap-6">
              {sortedQuestions.map((question, index) => (
                <QuestionCard 
                  key={question.id || `question-${index}`} 
                  question={question} 
                  showSolutionInitially={false}
                />
              ))}
            </div>
          ) : query && !isLoading ? (
            <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-blue-100">
              <Search className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                No questions found
              </h3>
              <p className="text-gray-500">
                Try different search terms or check the spelling
              </p>
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl shadow-lg border border-blue-100">
              <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-700 mb-2">
                Start searching
              </h3>
              <p className="text-gray-500">
                Enter a topic above to find existing questions
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}