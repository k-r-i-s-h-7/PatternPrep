"use client";
import { useEffect, useRef, useState } from "react";
import { BlockMath, InlineMath } from "react-katex";
import { Send, Sparkles, ChevronDown, CheckCircle, XCircle, Lightbulb, Trophy, Clock } from "lucide-react";
import { supabase } from "../lib/supabase";
import { MarkdownLaTeX } from "@/components/Chatbot/RenderWithLatex";
import Link from "next/link";
import Image from "next/image";
import { updateStreakInProfile } from "@/lib/streakUtils";

// Helper function to normalize answer format
const normalizeAnswer = (answer: string, options: string[]): string => {
  if (!answer || !options || options.length === 0) return 'A';
  
  if (/^[A-D]$/i.test(answer.trim())) {
    return answer.trim().toUpperCase();
  }
  
  const letterMatch = answer.match(/^([A-D])\s*[\)\.]?\s*/i);
  if (letterMatch) {
    return letterMatch[1].toUpperCase();
  }
  
  const optionMatch = answer.match(/Option_?(\d+)/i);
  if (optionMatch) {
    const index = parseInt(optionMatch[1]);
    if (index >= 0 && index < options.length) {
      return String.fromCharCode(65 + index);
    }
  }
  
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

// Helper function to clean option text
const cleanOptionText = (option: string): string => {
  return option.replace(/^[A-D]\s*[\)\.]?\s*/i, '').trim();
};

interface Question {
    id: string;
    question_text: string;
    options: string[];
    difficulty: number;
    answer: string;
    solution: string;
    diagram_code: string;
    diagram_image?: string;
}

interface Message {
    id: string;
    type: "user" | "question" | "feedback" | "chat";
    content: Question | string;
    showSolution?: boolean;
    userAnswer?: string;
    isCorrect?: boolean;
    timeSpent?: number;
    isComplete?: boolean;
}

export default function Home() {
    const [topic, setTopic] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [status, setStatus] = useState("Disconnected");
    const [isLoading, setIsLoading] = useState(false);
    const [loadingType, setLoadingType] = useState<"question" | "chat" | null>(null);
    const [selectedOption, setSelectedOption] = useState<string | null>(null);
    const [timer, setTimer] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const ws = useRef<WebSocket | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const streamingMessageIdRef = useRef<string | null>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (isTimerRunning) {
            timerRef.current = setInterval(() => {
                setTimer((prev) => prev + 1);
            }, 1000);
        } else if (timerRef.current) {
            clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isTimerRunning]);

    useEffect(() => {
        const setupWS = async () => {
            // 1. Get Supabase session token
            const { data } = await supabase.auth.getSession();
            const accessToken = data?.session?.access_token;

            const socket = new WebSocket("ws://127.0.0.1:8001/ws/question");

            // 2. Authenticate immediately on open
            socket.onopen = () => {
                setStatus("Connected & Authenticating...");

                if (accessToken) {
                    socket.send(
                        JSON.stringify({
                            type: "auth",
                            token: accessToken,
                        })
                    );
                } else {
                    console.warn("No access token found!");
                }

                setStatus("Connected ✅");
            };

            socket.onclose = () => setStatus("Disconnected ❌");

            socket.onerror = (err) => {
                console.error("WebSocket error:", err);
                setStatus("Error ⚠️");
            };

            // ---- KEEP YOUR ORIGINAL socket.onmessage HERE ----
            socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);

                    if (data.type === "question") {
                        setMessages((prev) => [
                            ...prev,
                            {
                                id: data.id,
                                type: "question",
                                content: data,
                                showSolution: false,
                                isComplete: true,
                            },
                        ]);
                        setStatus("Question received 🎯");
                        setIsLoading(false);
                        setLoadingType(null);
                        setSelectedOption(null);
                        setTimer(0);
                        setIsTimerRunning(true);
                        streamingMessageIdRef.current = null;
                    } else if (data.type === "chat") {
                        const messageId =
                            data.id ||
                            streamingMessageIdRef.current ||
                            Date.now().toString();

                        const isFinished =
                            data.finish === "yes" || data.finsih === "stop";

                        if (!streamingMessageIdRef.current) {
                            streamingMessageIdRef.current = messageId;
                        }

                        setMessages((prev) => {
                            const existingIdx = prev.findIndex(
                                (msg) =>
                                    msg.id === messageId && msg.type === "chat"
                            );

                            if (existingIdx >= 0) {
                                const updated = [...prev];
                                updated[existingIdx] = {
                                    ...updated[existingIdx],
                                    content:
                                        (updated[existingIdx].content as string) +
                                        data.content,
                                    isComplete: isFinished,
                                };
                                return updated;
                            } else {
                                return [
                                    ...prev,
                                    {
                                        id: messageId,
                                        type: "chat",
                                        content: data.content || "",
                                        isComplete: isFinished,
                                    },
                                ];
                            }
                        });

                        if (isFinished) {
                            setIsLoading(false);
                            setLoadingType(null);
                            streamingMessageIdRef.current = null;
                        } else {
                            setIsLoading(true);
                            setLoadingType("chat");
                            setStatus("Receiving response...");
                        }
                    }
                } catch (err) {
                    console.error("Error parsing message:", err);
                    setStatus(event.data);
                    setIsLoading(false);
                    setLoadingType(null);
                }
            };

            ws.current = socket;
        };

        setupWS();
        return () => ws.current?.close();
    }, []);


    const sendPrompt = () => {
        if (!topic.trim()) return;
        if (ws.current && ws.current.readyState === WebSocket.OPEN) {
            setMessages((prev) => [
                ...prev,
                {
                    id: Date.now().toString(),
                    type: "user",
                    content: topic,
                },
            ]);
            setTopic("");
            setStatus("Generating question...");
            setIsLoading(true);
            setLoadingType("question");
            ws.current.send(topic);
        } else {
            alert("WebSocket is not connected");
        }
    };

    const handleAnswer = async (question: Question, option: string, optionIndex: number) => {
        if (selectedOption) return;

        setIsTimerRunning(false);
        const normalizedAnswer = normalizeAnswer(question.answer, question.options);
        const optionLetter = String.fromCharCode(65 + optionIndex);
        const isCorrect = optionLetter === normalizedAnswer;

        setSelectedOption(optionLetter);

        // Add feedback message immediately
        setMessages((prev) => [
            ...prev,
            {
                id: Date.now().toString() + '-feedback',
                type: "feedback",
                content: `You selected ${optionLetter}`,
                userAnswer: optionLetter,
                isCorrect,
                timeSpent: timer,
                isComplete: true,
            },
        ]);

        // -------------------------------------------------
        //  🔥 Send attempt directly to Supabase
        // -------------------------------------------------
        try {
            const { data: userData } = await supabase.auth.getUser();
            const user = userData?.user;

            if (!user) {
                console.error("User not logged in — skipping recording.");
                return;
            }

            const attemptPayload = {
                user_id: user.id,
                question_id: question?.id, // depends on your question shape
                is_pyq: false,                                  // or true if from PYQS
                pyq_id: null,                                   // use if needed
                selected_option: optionLetter,
                is_correct: isCorrect,
                // time_spent: timer,
            };

            const { error } = await supabase.from("question_attempts").insert(attemptPayload);

            if (error) {
                console.error("Supabase insert error:", error);
            } else {
                // Update streak after successful attempt
                updateStreakInProfile(user.id).catch(err => 
                    console.error("Failed to update streak:", err)
                );
            }
        } catch (err) {
            console.error("Failed to send attempt:", err);
        }

        // -------------------------------------------------
        // If wrong, show solution after delay
        // -------------------------------------------------
        if (!isCorrect) {
            setTimeout(() => {
                setMessages((prev) =>
                    prev.map((msg) =>
                        msg.type === "question" ? { ...msg, showSolution: true } : msg
                    )
                );
            }, 1500);
        }
    };


    const toggleSolution = (messageId: string) => {
        setMessages((prev) =>
            prev.map((msg) =>
                msg.id === messageId ? { ...msg, showSolution: !msg.showSolution } : msg
            )
        );
    };

    const renderWithLatex = (text: any) => {
        // Handle non-string inputs
        if (typeof text !== 'string') {
            if (text === null || text === undefined) {
                return null;
            }
            // Convert other types to string
            text = String(text);
        }
        text = String(text)
        if (!text.trim()) return null;

        const blockParts = text.split(/(\$\$[^$]+\$\$)/g);

        return blockParts.map((block: String, i: number) => {
            if (block.startsWith("$$") && block.endsWith("$$")) {
                const math = block.slice(2, -2);
                return <BlockMath key={i} math={math} />;
            }

            const inlineParts = block.split(/(\$[^$]+\$)/g);
            return inlineParts.map((part, j) => {
                if (part.startsWith("$") && part.endsWith("$")) {
                    const math = part.slice(1, -1);
                    return <InlineMath key={`${i}-${j}`} math={math} />;
                }
                return <span key={`${i}-${j}`}>{part}</span>;
            });
        });
    };

    const getDifficultyColor = (difficulty: number) => {
        if (difficulty <= 3) return "bg-green-100 text-green-800 border-green-200";
        if (difficulty <= 6) return "bg-yellow-100 text-yellow-800 border-yellow-200";
        return "bg-red-100 text-red-800 border-red-200";
    };

    const getDifficultyLabel = (difficulty: number) => {
        if (difficulty <= 3) return "Easy";
        if (difficulty <= 6) return "Medium";
        return "Hard";
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 flex flex-col">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50">
                <div className="max-w-4xl mx-auto px-4 py-2 flex justify-center">
                    <div className="flex gap-1 bg-blue-50 rounded-xl p-1 border border-blue-200">
                        <button className="px-4 py-2 rounded-lg bg-blue-500 text-white font-medium text-sm">
                            Generate Questions
                        </button>
                        <a
                            href="/search"
                            className="px-4 py-2 rounded-lg text-gray-600 hover:text-gray-800 font-medium text-sm transition-colors"
                        >
                            Search Database
                        </a>
                    </div>
                </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50 shadow-sm sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-12 h-12 flex items-center justify-center">
                            <Image 
                                src="/logo.svg" 
                                alt="PatternPrep Logo" 
                                width={48} 
                                height={48}
                                className="object-contain"
                            />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                PatternPrep
                            </h1>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                <Trophy className="w-3 h-3" />
                                JEE/CET Preparation Platform
                            </p>
                        </div>
                    </Link>
                    <div className="flex items-center gap-4">
                        {isTimerRunning && (
                            <div className="flex items-center gap-2 bg-blue-100 px-3 py-1 rounded-full border border-blue-200">
                                <Clock className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-mono text-blue-700">{formatTime(timer)}</span>
                            </div>
                        )}
                        <div className="flex items-center gap-2">
                            <div
                                className={`w-3 h-3 rounded-full ${status === "Connected ✅" ? "bg-green-500" : "bg-red-500"
                                    } animate-pulse shadow-sm`}
                            ></div>
                            <span className="text-sm text-gray-600 font-medium">{status}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 max-w-4xl mx-auto w-full px-4 py-6 overflow-y-auto">
                {messages.length === 0 ? (
                    <div className="h-full flex items-center justify-center py-12">
                        <div className="text-center max-w-md">
                            <div className="w-20 h-20 bg-linear-to-br from-blue-100 to-indigo-200 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                                <Sparkles className="w-10 h-10 text-blue-600" />
                            </div>
                            <h2 className="text-3xl font-bold text-gray-800 mb-3">
                                Ready to Challenge Yourself?
                            </h2>
                            <p className="text-gray-500 mb-8 leading-relaxed">
                                Enter any JEE/CET topic below and get instant personalized questions with detailed solutions and interactive feedback.
                            </p>
                            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-sm text-gray-600">
                                <Lightbulb className="w-4 h-4 inline mr-2 text-blue-500" />
                                Try topics like "Electrostatics", "Calculus", or "Organic Chemistry"
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {messages.map((msg) => (
                            <div
                                key={msg.id}
                                className={`flex ${msg.type === "user" ? "justify-end" : "justify-start"} ${msg.type === "feedback" ? "justify-center" : ""
                                    }`}
                            >
                                {msg.type === "user" ? (
                                    <div className="bg-linear-to-br from-blue-500 to-indigo-600 text-white rounded-2xl rounded-tr-sm px-5 py-3 max-w-xs lg:max-w-md shadow-lg transform hover:scale-105 transition-transform duration-200">
                                        <p className="text-sm font-medium">{typeof msg.content === 'string' ? msg.content : ''}</p>
                                    </div>
                                ) : msg.type === "chat" ? (
                                    <div className="bg-white rounded-2xl rounded-tl-sm shadow-xl p-6 max-w-2xl border border-blue-100/50 hover:border-blue-200 transition-all duration-300">
                                        <div className="flex items-start gap-3 mb-3">
                                            <Lightbulb className="w-5 h-5 text-indigo-600 shrink-0 mt-1" />
                                            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-100 px-3 py-1 rounded-full">
                                                Assistant Response
                                            </span>
                                        </div>
                                        <div className="text-gray-800 leading-relaxed">
                                            {/* {renderWithLatex(msg.content as string)} */}
                                            <MarkdownLaTeX text={msg.content as string} />

                                        </div>
                                        {!msg.isComplete && (
                                            <div className="mt-4 flex items-center gap-2">
                                                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></div>
                                                <span className="text-xs text-gray-500">Still receiving response...</span>
                                            </div>
                                        )}
                                    </div>
                                ) : msg.type === "feedback" ? (
                                    <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl border-2 shadow-lg transform transition-all duration-300 ${msg.isCorrect
                                        ? "bg-green-50 border-green-300 text-green-800"
                                        : "bg-red-50 border-red-300 text-red-800"
                                        }`}>
                                        {msg.isCorrect ? (
                                            <CheckCircle className="w-6 h-6 text-green-500 shrink-0" />
                                        ) : (
                                            <XCircle className="w-6 h-6 text-red-500 shrink-0" />
                                        )}
                                        <div>
                                            <p className="font-semibold">
                                                {msg.isCorrect ? "Correct! 🎉" : "Incorrect Answer"}
                                            </p>
                                            <p className="text-sm opacity-80">
                                                You selected {msg.userAnswer} • Time: {formatTime(msg.timeSpent || 0)}
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="bg-white rounded-2xl rounded-tl-sm shadow-xl p-6 max-w-2xl border border-blue-100/50 hover:border-blue-200 transition-all duration-300">
                                        <div className="space-y-5">
                                            {/* Header with Difficulty */}
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider bg-gray-100 px-3 py-1 rounded-full">
                                                    Question
                                                </h3>
                                                <div className="flex items-center gap-3">
                                                    {isTimerRunning && (
                                                        <div className="flex items-center gap-1 text-sm text-gray-500">
                                                            <Clock className="w-4 h-4" />
                                                            {formatTime(timer)}
                                                        </div>
                                                    )}
                                                    <span
                                                        className={`text-xs font-bold px-3 py-1 rounded-full border ${getDifficultyColor(
                                                            (msg.content as Question).difficulty
                                                        )}`}
                                                    >
                                                        {getDifficultyLabel((msg.content as Question).difficulty)}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Question Text */}
                                            <div className="text-lg text-gray-800 leading-relaxed bg-blue-50/50 p-4 rounded-xl border border-blue-100">
                                                <MarkdownLaTeX text={(msg.content as Question).question_text} />

                                            </div>

                                            {/* Diagram Image */}
                                            {(msg.content as Question).diagram_image && (
                                                <div className="my-4 p-4 bg-white border border-blue-200 rounded-xl shadow-inner">
                                                    <img
                                                        src={(msg.content as Question).diagram_image}   // URL directly
                                                        alt="Diagram"
                                                        className="w-full max-w-md mx-auto rounded-lg"
                                                    />
                                                </div>
                                            )}


                                            {/* Options */}
                                            <div>
                                                <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
                                                    Choose your answer:
                                                </h3>
                                                <div className="space-y-3">
                                                    {(msg.content as Question).options.map(
                                                        (opt, idx) => {
                                                            const question = msg.content as Question;
                                                            const normalizedAnswer = normalizeAnswer(question.answer, question.options);
                                                            const optionLetter = String.fromCharCode(65 + idx);
                                                            const isSelected = selectedOption === optionLetter;
                                                            const isCorrect = optionLetter === normalizedAnswer;
                                                            const showCorrect = selectedOption && isCorrect;
                                                            const showIncorrect = isSelected && !isCorrect;

                                                            return (
                                                                <button
                                                                    key={idx}
                                                                    onClick={() => handleAnswer(msg.content as Question, opt, idx)}
                                                                    disabled={!!selectedOption}
                                                                    className={`w-full text-left flex items-start gap-4 p-4 rounded-xl border-2 transition-all duration-200 transform hover:scale-[1.02] ${isSelected
                                                                        ? showCorrect
                                                                            ? "bg-green-50 border-green-400 shadow-lg shadow-green-100"
                                                                            : showIncorrect
                                                                                ? "bg-red-50 border-red-400 shadow-lg shadow-red-100"
                                                                                : "bg-blue-50 border-blue-400 shadow-lg shadow-blue-100"
                                                                        : "bg-white border-blue-200 hover:border-blue-400 hover:bg-blue-50/50"
                                                                        } disabled:cursor-default disabled:transform-none disabled:hover:scale-100`}
                                                                >
                                                                    <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${isSelected
                                                                        ? showCorrect
                                                                            ? "bg-green-500 text-white border-green-500"
                                                                            : showIncorrect
                                                                                ? "bg-red-500 text-white border-red-500"
                                                                                : "bg-blue-500 text-white border-blue-500"
                                                                        : "bg-gray-100 text-gray-600 border-gray-300"
                                                                        }`}>
                                                                        {optionLetter}
                                                                    </div>
                                                                    <span className={`font-medium flex-1 mt-1 ${isSelected
                                                                        ? showCorrect
                                                                            ? "text-green-800"
                                                                            : showIncorrect
                                                                                ? "text-red-800"
                                                                                : "text-blue-800"
                                                                        : "text-gray-700"
                                                                        }`}>
                                                                        {/* {renderWithLatex(opt)} */}
                                                                        <MarkdownLaTeX text={cleanOptionText(opt)} />

                                                                    </span>
                                                                    {showCorrect && (
                                                                        <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-1" />
                                                                    )}
                                                                    {showIncorrect && (
                                                                        <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-1" />
                                                                    )}
                                                                </button>
                                                            );
                                                        }
                                                    )}
                                                </div>
                                            </div>

                                            {/* Solution Section */}
                                            <div className="border-t border-blue-200/50 pt-5">
                                                <button
                                                    onClick={() => toggleSolution(msg.id)}
                                                    className={`w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-[1.02] ${msg.showSolution
                                                        ? "bg-linear-to-br from-green-500 to-emerald-600 text-white shadow-lg shadow-green-200"
                                                        : "bg-linear-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-200 hover:shadow-xl hover:shadow-blue-300"
                                                        }`}
                                                >
                                                    {msg.showSolution ? (
                                                        <>
                                                            <CheckCircle className="w-5 h-5" />
                                                            Hide Solution
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Lightbulb className="w-5 h-5" />
                                                            Show Solution
                                                        </>
                                                    )}
                                                </button>

                                                {msg.showSolution && (
                                                    <div className="mt-5 space-y-5 animate-fadeIn">
                                                        <div className="bg-linear-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-5">
                                                            <div className="flex items-center gap-3 mb-3">
                                                                <CheckCircle className="w-6 h-6 text-green-500" />
                                                                <span className="font-bold text-green-800 text-lg">
                                                                    Correct Answer: 
                                                                    {/* {renderWithLatex((msg.content as Question).answer)} */}
                                                                    <MarkdownLaTeX text={(msg.content as Question).solution} />

                                                                </span>
                                                            </div>
                                                        </div>

                                                        <div>
                                                            <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3 flex items-center gap-2">
                                                                <Lightbulb className="w-4 h-4" />
                                                                Step-by-Step Solution
                                                            </h3>
                                                            <div className="bg-linear-to-br from-blue-50 to-indigo-50 p-5 rounded-xl border-2 border-blue-200 text-gray-800 leading-relaxed space-y-3">
                                                                {renderWithLatex(
                                                                    (msg.content as Question).solution
                                                                )}
                                                            </div>
                                                        </div>

                                                        {(msg.content as Question).diagram_code && (
                                                            <div>
                                                                <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-3">
                                                                    Diagram Code (LaTeX)
                                                                </h3>
                                                                <pre className="bg-gray-900 text-gray-100 p-4 rounded-xl text-xs overflow-x-auto border-2 border-gray-700">
                                                                    {(msg.content as Question).diagram_code}
                                                                </pre>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* Loading Animation */}
                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white rounded-2xl rounded-tl-sm shadow-xl p-6 border border-blue-100">
                                    <div className="flex items-center gap-4">
                                        <div className="flex gap-1">
                                            <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '0ms' }}></div>
                                            <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '150ms' }}></div>
                                            <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '300ms' }}></div>
                                            <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '450ms' }}></div>
                                            <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '600ms' }}></div>
                                        </div>
                                        <div className="text-gray-600 font-medium">
                                            {loadingType === "question" ? "Crafting your question..." : "Getting response..."}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                )}
            </div>

            {/* Input Area */}
            <div className="bg-white/80 backdrop-blur-sm border-t border-blue-200/50 shadow-xl sticky bottom-0">
                <div className="max-w-4xl mx-auto px-4 py-4">
                    <div className="flex gap-3">
                        <input
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            onKeyPress={(e) => e.key === "Enter" && sendPrompt()}
                            placeholder="Enter a JEE/CET topic (e.g., Electrostatics, Calculus, Organic Chemistry)..."
                            className="flex-1 border-2 border-blue-200 rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-400 bg-white placeholder-gray-400 transition-all shadow-inner text-lg text-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed"
                            disabled={isLoading}
                        />
                        <button
                            onClick={sendPrompt}
                            disabled={isLoading || !topic.trim()}
                            className="bg-linear-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:from-gray-400 disabled:to-gray-500 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 disabled:hover:scale-100 disabled:cursor-not-allowed text-lg"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            ) : (
                                <Send className="w-5 h-5" />
                            )}
                            {isLoading ? "Generating..." : "Generate"}
                        </button>
                    </div>
                </div>
            </div>

            {/* Add custom animations */}
            <style jsx>{`
        @keyframes wave {
          0%, 60%, 100% { transform: scaleY(0.5); }
          30% { transform: scaleY(1); }
        }
        .animate-wave {
          animation: wave 1.2s ease-in-out infinite;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
        </div>
    );
}