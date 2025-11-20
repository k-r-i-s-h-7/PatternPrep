"use client";
import { useState, useEffect, useRef } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Lightbulb,
  Brain,
  MessageCircle,
  Send,
  Sparkles,
  BookOpen,
  Clock,
  Target,
  Trophy,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { supabase } from "@/app/lib/supabase";
import LatexRenderer from "@/components/LatexRenderer";
import DifficultyBadge from "@/components/DifficultyBadge";
import LoadingAnimation from "@/components/LoadingAnimation";
import { MarkdownLaTeX } from "@/components/Chatbot/RenderWithLatex";

interface Question {
  id: string;
  question_text: string;
  options: string[];
  difficulty: number;
  answer: string;
  solution: string;
  diagram_code?: string;
  diagram_image?: string;
  subject?: string;
  chapter?: string;
  topic?: string;
  subtopic?: string;
  exam_name?: string;
  exam_year?: string;
}

interface ChatMessage {
  id: string;
  type: "user" | "bot";
  content: string;
  isComplete?: boolean;
}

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
  // Strip any leading letter+parenthesis from both answer and options for comparison
  const cleanAnswer = answer.replace(/^[A-D]\s*[\)\.]?\s*/i, '').trim();
  
  for (let i = 0; i < options.length; i++) {
    const cleanOption = options[i].replace(/^[A-D]\s*[\)\.]?\s*/i, '').trim();
    
    // Direct match
    if (cleanOption === cleanAnswer) {
      return String.fromCharCode(65 + i);
    }
    
    // Fuzzy match (in case of minor whitespace differences)
    if (cleanOption.replace(/\s+/g, '') === cleanAnswer.replace(/\s+/g, '')) {
      return String.fromCharCode(65 + i);
    }
  }
  
  // Fallback: return first letter if it looks like a letter, otherwise 'A'
  const firstChar = answer.charAt(0).toUpperCase();
  return /[A-D]/.test(firstChar) ? firstChar : 'A';
};

// Helper function to clean option text (remove "A) " prefix)
const cleanOptionText = (option: string): string => {
  return option.replace(/^[A-D]\s*[\)\.]?\s*/i, '').trim();
};

// Helper function to get answer index from normalized letter
const getAnswerIndex = (answer: string): number => {
  if (/^[A-D]$/i.test(answer)) {
    return answer.toUpperCase().charCodeAt(0) - 65;
  }
  return 0; // fallback
};

export default function ReviewQuestionPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const questionId = searchParams.get("id");
  const isPyq = searchParams.get("pyq") === "true";

  const [question, setQuestion] = useState<Question | null>(null);
  const [normalizedAnswer, setNormalizedAnswer] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  // Chatbot states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isChatOpen, setIsChatOpen] = useState(true);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const ws = useRef<WebSocket | null>(null);
  const streamingMessageIdRef = useRef<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Scroll chat to bottom
  const scrollChatToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollChatToBottom();
  }, [chatMessages]);

  // Load question
  useEffect(() => {
    if (!questionId) {
      setError("No question ID provided");
      setLoading(false);
      return;
    }

    const loadQuestion = async () => {
      setLoading(true);
      setError(null);

      try {
        const tableName = isPyq ? "PYQS" : "questions";
        const { data, error: fetchError } = await supabase
          .from(tableName)
          .select("*")
          .eq("id", questionId)
          .single();

        if (fetchError) throw fetchError;

        if (!data) {
          throw new Error("Question not found");
        }

        const questionData = data as Question;
        setQuestion(questionData);
        
        // Normalize the answer format
        if (questionData.answer && questionData.options) {
          const normalized = normalizeAnswer(questionData.answer, questionData.options);
          setNormalizedAnswer(normalized);
          console.log('Original answer:', questionData.answer, 'Normalized:', normalized);
        }
      } catch (err) {
        console.error("Error loading question:", err);
        setError(err instanceof Error ? err.message : "Failed to load question");
      } finally {
        setLoading(false);
      }
    };

    loadQuestion();
  }, [questionId, isPyq]);

  // Setup WebSocket for chatbot
  useEffect(() => {
    const setupWS = async () => {
      const { data } = await supabase.auth.getSession();
      const accessToken = data?.session?.access_token;

      const socket = new WebSocket("ws://127.0.0.1:8001/ws/question");

      socket.onopen = () => {
        if (accessToken) {
          socket.send(JSON.stringify({ type: "auth", token: accessToken }));
        }
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === "chat") {
            const messageId = data.id || streamingMessageIdRef.current || Date.now().toString();
            const isFinished = data.finish === "yes" || data.finish === "stop";

            if (!streamingMessageIdRef.current) {
              streamingMessageIdRef.current = messageId;
            }

            setChatMessages((prev) => {
              const existingIdx = prev.findIndex(
                (msg) => msg.id === messageId && msg.type === "bot"
              );

              if (existingIdx >= 0) {
                const updated = [...prev];
                updated[existingIdx] = {
                  ...updated[existingIdx],
                  content: updated[existingIdx].content + data.content,
                  isComplete: isFinished,
                };
                return updated;
              } else {
                return [
                  ...prev,
                  {
                    id: messageId,
                    type: "bot",
                    content: data.content || "",
                    isComplete: isFinished,
                  },
                ];
              }
            });

            if (isFinished) {
              setIsChatLoading(false);
              streamingMessageIdRef.current = null;
            } else {
              setIsChatLoading(true);
            }
          }
        } catch (err) {
          console.error("Error parsing message:", err);
          setIsChatLoading(false);
        }
      };

      socket.onerror = (err) => {
        console.error("WebSocket error:", err);
        setIsChatLoading(false);
      };

      socket.onclose = () => {
        setIsChatLoading(false);
      };

      ws.current = socket;
    };

    setupWS();

    return () => {
      ws.current?.close();
    };
  }, []);

  const sendChatMessage = () => {
    if (!chatInput.trim() || !ws.current || ws.current.readyState !== WebSocket.OPEN) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: "user",
      content: chatInput,
      isComplete: true,
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");
    setIsChatLoading(true);

    // Send context with question if available
    const contextMessage = question
      ? `Question Context: ${question.question_text}\n\nUser Query: ${chatInput}`
      : chatInput;

    ws.current.send(contextMessage);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <LoadingAnimation text="Loading question..." />
      </div>
    );
  }

  if (error || !question) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl border border-red-200 p-8 max-w-md w-full text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Question</h2>
          <p className="text-gray-600 mb-6">{error || "Question not found"}</p>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link
                href="/profile"
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="font-medium">Back to Dashboard</span>
              </Link>
              <div className="h-6 w-px bg-gray-300"></div>
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-gray-700">Review Question</span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-lg font-bold bg-gradient-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Quantum Quiz
                </h1>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Question Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-xl border border-blue-100 p-8">
              {/* Question Header */}
              <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-100 px-3 py-1 rounded-full">
                    {isPyq ? "Previous Year Question" : "Question"}
                  </span>
                  <DifficultyBadge difficulty={question.difficulty} />
                </div>

                <div className="flex items-center gap-3 text-sm">
                  {question.subject && (
                    <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-200 font-medium">
                      {question.subject}
                    </span>
                  )}
                  {question.topic && (
                    <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full border border-green-200 font-medium">
                      {question.topic}
                    </span>
                  )}
                </div>
              </div>

              {/* PYQ Badge */}
              {isPyq && question.exam_name && (
                <div className="mb-6 p-4 bg-purple-50 border border-purple-200 rounded-xl">
                  <div className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-purple-600" />
                    <span className="font-semibold text-purple-800">
                      {question.exam_name} {question.exam_year}
                    </span>
                  </div>
                </div>
              )}

              {/* Question Text */}
              <div className="mb-8">
                <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Question
                </h2>
                <div className="text-lg text-gray-800 leading-relaxed bg-blue-50/50 p-6 rounded-xl border border-blue-100">
                  <LatexRenderer text={question.question_text} />
                </div>
              </div>

              {/* Diagram */}
              {question.diagram_image && (
                <div className="mb-8">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Diagram
                  </h3>
                  <div className="p-4 bg-white border border-blue-200 rounded-xl shadow-inner">
                    <img
                      src={`data:image/png;base64,${question.diagram_image}`}
                      alt="Diagram"
                      className="w-full max-w-md mx-auto rounded-lg"
                    />
                  </div>
                </div>
              )}

              {/* Options */}
              <div className="mb-8">
                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Options {!selectedOption && "(Click to select your answer)"}
                </h3>
                <div className="space-y-3">
                  {question.options.map((opt, idx) => {
                    const optionLetter = String.fromCharCode(65 + idx);
                    const isCorrect = optionLetter === normalizedAnswer;
                    const isSelected = selectedOption === optionLetter;
                    const showAsCorrect = showAnswer && isCorrect;
                    const showAsIncorrect = isSelected && showAnswer && !isCorrect;

                    return (
                      <button
                        key={idx}
                        onClick={() => !selectedOption && setSelectedOption(optionLetter)}
                        disabled={!!selectedOption}
                        className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                          showAsCorrect
                            ? "bg-green-50 border-green-500 shadow-lg"
                            : showAsIncorrect
                            ? "bg-red-50 border-red-500 shadow-lg"
                            : isSelected
                            ? "bg-blue-50 border-blue-500 shadow-lg"
                            : "bg-gray-50 border-gray-200 hover:border-blue-300 hover:shadow-md"
                        } ${!selectedOption ? "cursor-pointer" : "cursor-default"}`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                              showAsCorrect
                                ? "bg-green-500 text-white"
                                : showAsIncorrect
                                ? "bg-red-500 text-white"
                                : isSelected
                                ? "bg-blue-500 text-white"
                                : "bg-gray-300 text-gray-700"
                            }`}
                          >
                            {optionLetter}
                          </div>
                          <div className="flex-1 text-gray-800 leading-relaxed">
                            <LatexRenderer text={cleanOptionText(opt)} />
                          </div>
                          {showAsCorrect && (
                            <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                          )}
                          {showAsIncorrect && (
                            <XCircle className="w-6 h-6 text-red-500 flex-shrink-0" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Show Answer Button */}
              {!showAnswer && selectedOption && (
                <button
                  onClick={() => setShowAnswer(true)}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
                >
                  <Target className="w-5 h-5" />
                  Check Answer & Show Solution
                </button>
              )}
              {!showAnswer && !selectedOption && (
                <div className="w-full bg-gray-100 border-2 border-gray-300 text-gray-500 py-4 rounded-xl font-bold flex items-center justify-center gap-3">
                  <Target className="w-5 h-5" />
                  Select an option to check your answer
                </div>
              )}

              {/* Answer Section */}
              {showAnswer && (
                <div className="mb-8">
                  {/* User's Answer Feedback */}
                  {selectedOption && (
                    <div className={`p-6 mb-4 rounded-2xl shadow-lg ${
                      selectedOption === normalizedAnswer
                        ? "bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300"
                        : "bg-gradient-to-br from-red-50 to-orange-50 border-2 border-red-300"
                    }`}>
                      <div className="flex items-center gap-3 mb-2">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          selectedOption === normalizedAnswer ? "bg-green-500" : "bg-red-500"
                        }`}>
                          {selectedOption === normalizedAnswer ? (
                            <CheckCircle className="w-6 h-6 text-white" />
                          ) : (
                            <XCircle className="w-6 h-6 text-white" />
                          )}
                        </div>
                        <h3 className={`text-xl font-bold ${
                          selectedOption === normalizedAnswer ? "text-green-800" : "text-red-800"
                        }`}>
                          {selectedOption === normalizedAnswer ? "Correct! Well Done! 🎉" : "Incorrect"}
                        </h3>
                      </div>
                      <p className={`text-sm ${
                        selectedOption === normalizedAnswer ? "text-green-700" : "text-red-700"
                      }`}>
                        You selected option {selectedOption}
                      </p>
                    </div>
                  )}
                  
                  {/* Correct Answer Display */}
                  <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-300 rounded-2xl shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center">
                        <CheckCircle className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="text-xl font-bold text-green-800">Correct Answer</h3>
                    </div>
                    <div className="bg-white rounded-xl p-4 border border-green-200">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
                          {normalizedAnswer}
                        </div>
                        <div className="flex-1 text-gray-800 text-lg leading-relaxed">
                          <LatexRenderer
                            text={cleanOptionText(question.options[getAnswerIndex(normalizedAnswer)] || question.options[0])}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Solution Section */}
              {showAnswer && (
                <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-300 rounded-2xl shadow-lg">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-500 rounded-xl flex items-center justify-center">
                      <Lightbulb className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-blue-800">Detailed Solution</h3>
                  </div>
                  <div className="bg-white rounded-xl p-6 border border-blue-200 text-gray-800 leading-relaxed">
                    <LatexRenderer text={question.solution} />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Chatbot Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              <div className="bg-white rounded-2xl shadow-xl border border-blue-100 overflow-hidden">
                {/* Chatbot Header */}
                <div className="bg-gradient-to-r from-blue-500 to-indigo-600 p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-lg flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-lg">Ask Doubts</h3>
                      <p className="text-blue-100 text-xs">AI-powered assistance</p>
                    </div>
                  </div>
                </div>

                {/* Chat Messages */}
                <div className="h-96 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-gray-50 to-white">
                  {chatMessages.length === 0 ? (
                    <div className="text-center py-12">
                      <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500 text-sm">
                        Ask any questions about this problem
                      </p>
                      <p className="text-gray-400 text-xs mt-2">
                        Get step-by-step explanations
                      </p>
                    </div>
                  ) : (
                    chatMessages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[85%] p-3 rounded-2xl ${
                            msg.type === "user"
                              ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white"
                              : "bg-gray-100 text-gray-800 border border-gray-200"
                          }`}
                        >
                          {msg.type === "bot" ? (
                            <div className="text-sm leading-relaxed">
                              <MarkdownLaTeX text={msg.content} />
                            </div>
                          ) : (
                            <p className="text-sm leading-relaxed">{msg.content}</p>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  {isChatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 border border-gray-200 p-3 rounded-2xl">
                        <div className="flex gap-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div
                            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                            style={{ animationDelay: "0.1s" }}
                          ></div>
                          <div
                            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                            style={{ animationDelay: "0.2s" }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input */}
                <div className="p-4 bg-white border-t border-gray-200">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && sendChatMessage()}
                      placeholder="Ask your doubt..."
                      disabled={isChatLoading}
                      className="flex-1 px-4 py-3 bg-gray-50 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all disabled:opacity-50"
                    />
                    <button
                      onClick={sendChatMessage}
                      disabled={!chatInput.trim() || isChatLoading}
                      className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white p-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
                    >
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-6 space-y-3">
                <Link
                  href="/chatbot"
                  className="block w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-3 rounded-xl font-bold text-center shadow-lg hover:shadow-xl transition-all"
                >
                  Practice More Questions
                </Link>
                <Link
                  href="/profile"
                  className="block w-full bg-white border-2 border-blue-300 hover:border-blue-400 text-blue-600 py-3 rounded-xl font-bold text-center shadow-lg hover:shadow-xl transition-all"
                >
                  Back to Dashboard
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}