"use client";
import { useEffect, useState } from "react";
import {
    Trophy,
    BookOpen,
    BarChart3,
    Rocket,
    Sparkles,
    ArrowRight,
    Clock,
    Award,
    Target,
    Zap,
    PieChart,
    TrendingUp,
    Calendar,
    Hash,
    Layers,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "../lib/supabase";
import { calculateStreak, getNextStreakMilestone, type StreakData } from "@/lib/streakUtils";

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<any>(null);
    const [recentAttempts, setRecentAttempts] = useState<any[]>([]);
    const [wrongQuestions, setWrongQuestions] = useState<any[]>([]);
    const [recommendedTopics, setRecommendedTopics] = useState<any[]>([]);
    const [pastQuestions, setPastQuestions] = useState<any[]>([]);
    const [subjectBreakdown, setSubjectBreakdown] = useState<any[]>([]);
    const [streakData, setStreakData] = useState<StreakData>({
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: null,
        todayActive: false,
    });

    useEffect(() => {
        let mounted = true;

        async function load() {
            setLoading(true);

            const {
                data: { user },
                error: userErr,
            } = await supabase.auth.getUser();

            if (!user || userErr) {
                setLoading(false);
                return;
            }

            // 1) Load profile
            const { data: profileData } = await supabase
                .from("profiles")
                .select("id, username, avatar_url, total_questions_solved, total_correct, total_wrong")
                .eq("id", user.id)
                .single();

            if (!mounted) return;
            setProfile(profileData || null);

            // 2) Load recent attempts (last 10)
            const { data: attempts } = await supabase
                .from("question_attempts")
                .select(`
                    id,
                    question_id,
                    pyq_id,
                    is_correct,
                    solved_at,
                    questions:question_id (
                        id,
                        question_text,
                        options,
                        subject,
                        chapter,
                        topic,
                        subtopic
                    ),
                    PYQS:pyq_id (
                        id,
                        question_text,
                        subject,
                        chapter,
                        topic,
                        exam_name,
                        exam_year
                    )
                `)
                .eq("user_id", user.id)
                .order("solved_at", { ascending: false })
                .limit(10);

            if (!mounted) return;
            setRecentAttempts(attempts || []);

            // 3) Load wrong attempts
            const { data: wrong } = await supabase
                .from("question_attempts")
                .select(`
                    id,
                    is_correct,
                    solved_at,
                    selected_option,
                    question_id,
                    pyq_id,
                    questions:question_id (
                        id,
                        question_text,
                        subject,
                        chapter,
                        topic,
                        difficulty
                    ),
                    PYQS:pyq_id (
                        id,
                        subject,
                        chapter,
                        topic,
                        exam_name
                    )
                `)
                .eq("user_id", user.id)
                .eq("is_correct", false)
                .order("solved_at", { ascending: false })
                .limit(50);

            if (!mounted) return;
            setWrongQuestions(wrong || []);

            // 4) Get topic stats and subject breakdown
            const { data: allAttempts } = await supabase
                .from("question_attempts")
                .select(`
                    id,
                    is_correct,
                    solved_at,
                    question_id,
                    pyq_id,
                    questions ( id, subject, chapter, topic ),
                    PYQS ( id, subject, chapter, topic )
                `)
                .eq("user_id", user.id)
                .limit(500);

            if (!mounted) return;

            // Process subject breakdown
            const subjectData: Record<string, { attempts: number; correct: number }> = {};
            const topicData: Record<string, { subject?: string; chapter?: string; topic?: string; attempts: number; correct: number }> = {};

            (allAttempts || []).forEach((a: any) => {
                const q = a.questions || a.PYQS;
                if (!q) return;

                // Subject breakdown
                const subject = q.subject || "Unknown";
                if (!subjectData[subject]) {
                    subjectData[subject] = { attempts: 0, correct: 0 };
                }
                subjectData[subject].attempts += 1;
                if (a.is_correct) subjectData[subject].correct += 1;

                // Topic breakdown
                const key = `${q.subject || "Unknown"}||${q.chapter || ""}||${q.topic || ""}`;
                if (!topicData[key]) {
                    topicData[key] = { subject: q.subject, chapter: q.chapter, topic: q.topic, attempts: 0, correct: 0 };
                }
                topicData[key].attempts += 1;
                if (a.is_correct) topicData[key].correct += 1;
            });

            // Convert to arrays
            const subjectBreakdownArray = Object.entries(subjectData).map(([subject, data]) => ({
                subject,
                attempts: data.attempts,
                correct: data.correct,
                accuracy: data.attempts ? Math.round((data.correct / data.attempts) * 100) : 0,
            }));

            const computedTopics = Object.entries(topicData)
                .map(([k, v]) => {
                    const progress = v.attempts ? Math.round((v.correct / v.attempts) * 100) : 0;
                    const priority = progress < 50 ? "High" : progress < 75 ? "Medium" : "Low";
                    return {
                        name: `${v.subject}${v.chapter ? " → " + v.chapter : ""}${v.topic ? " → " + v.topic : ""}`,
                        subject: v.subject,
                        chapter: v.chapter,
                        topic: v.topic,
                        progress,
                        questions: v.attempts,
                        priority,
                    };
                })
                .sort((a, b) => a.progress - b.progress)
                .slice(0, 12);

            setSubjectBreakdown(subjectBreakdownArray);
            setRecommendedTopics(computedTopics);

            // 5) Past Questions
            const { data: recentForHistory } = await supabase
                .from("question_attempts")
                .select(`
                    id,
                    is_correct,
                    solved_at,
                    question_id,
                    pyq_id,
                    questions ( id, question_text, subject, chapter, topic ),
                    PYQS ( id, question_text, subject, chapter, topic, exam_name, exam_year )
                `)
                .eq("user_id", user.id)
                .order("solved_at", { ascending: false })
                .limit(200);

            if (!mounted) return;

            const seen = new Set<string>();
            const history: any[] = [];

            (recentForHistory || []).forEach((a: any) => {
                if (a.question_id && a.questions) {
                    const idKey = `q:${a.questions.id}`;
                    if (!seen.has(idKey)) {
                        seen.add(idKey);
                        history.push({
                            id: a.questions.id,
                            pyq: false,
                            subject: a.questions.subject,
                            chapter: a.questions.chapter,
                            topic: a.questions.topic,
                            last_attempted: a.solved_at,
                            is_correct: a.is_correct,
                        });
                    }
                } else if (a.pyq_id && a.PYQS) {
                    const idKey = `pyq:${a.PYQS.id}`;
                    if (!seen.has(idKey)) {
                        seen.add(idKey);
                        history.push({
                            id: a.PYQS.id,
                            pyq: true,
                            subject: a.PYQS.subject,
                            chapter: a.PYQS.chapter,
                            topic: a.PYQS.topic,
                            exam_name: a.PYQS.exam_name,
                            exam_year: a.PYQS.exam_year,
                            last_attempted: a.solved_at,
                            is_correct: a.is_correct,
                        });
                    }
                }
                if (history.length >= 30) return;
            });

            setPastQuestions(history);

            // 6) Calculate streak data
            const streak = await calculateStreak(user.id);
            if (!mounted) return;
            setStreakData(streak);

            setLoading(false);
        }

        load();

        return () => {
            mounted = false;
        };
    }, []);

    const accuracy =
        profile && profile.total_questions_solved
            ? Math.round((profile.total_correct / profile.total_questions_solved) * 10000) / 100
            : 0;

    const stats = [
        { 
            label: "Questions Solved", 
            value: profile?.total_questions_solved ?? 0,
            icon: Hash,
            color: "from-blue-500 to-cyan-500"
        },
        { 
            label: "Correct Answers", 
            value: profile?.total_correct ?? 0,
            icon: Trophy,
            color: "from-green-500 to-emerald-500"
        },
        { 
            label: "Wrong Answers", 
            value: profile?.total_wrong ?? 0,
            icon: Target,
            color: "from-red-500 to-orange-500"
        },
        { 
            label: "Accuracy Rate", 
            value: `${accuracy}%`,
            icon: TrendingUp,
            color: "from-purple-500 to-pink-500"
        },
    ];

    const getSubjectColor = (subject: string) => {
        const colors: Record<string, string> = {
            "Physics": "from-blue-500 to-cyan-500",
            "Chemistry": "from-green-500 to-emerald-500",
            "Mathematics": "from-purple-500 to-pink-500",
            "Math": "from-purple-500 to-pink-500",
        };
        return colors[subject] || "from-gray-500 to-gray-600";
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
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
                        <nav className="flex gap-1 bg-blue-50 rounded-xl p-1 border border-blue-200">
                            <Link href="/profile" className="px-4 py-2 rounded-lg bg-blue-500 text-white font-medium text-sm">
                                Dashboard
                            </Link>
                            <Link href="/chatbot" className="px-4 py-2 rounded-lg text-gray-600 hover:text-gray-800 font-medium text-sm transition-colors">
                                Practice Questions
                            </Link>
                            <Link href="/search" className="px-4 py-2 rounded-lg text-gray-600 hover:text-gray-800 font-medium text-sm transition-colors">
                                Search Database
                            </Link>
                        </nav>

                        <Link href="/chatbot" className="bg-gradient-to-br from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-lg transition-all">
                            <Rocket className="w-4 h-4" />
                            Try It Out Now
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Welcome Section */}
                <div className="mb-8">
                    <div className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-xl border border-blue-100/50 p-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                                    Welcome back, <span className="bg-gradient-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">{profile?.username ?? "Student"}</span> 👋
                                </h1>
                                <p className="text-gray-600 text-lg">Track your progress and focus on areas that need improvement.</p>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="text-center">
                                    <div className="text-2xl font-bold text-gray-800">{profile?.total_questions_solved ?? 0}</div>
                                    <div className="text-sm text-gray-600">Total Attempts</div>
                                </div>
                                <div className="w-24 h-24 relative">
                                    <div className="absolute inset-0">
                                        <svg className="w-full h-full" viewBox="0 0 36 36">
                                            <path
                                                d="M18 2.0845
                                                    a 15.9155 15.9155 0 0 1 0 31.831
                                                    a 15.9155 15.9155 0 0 1 0 -31.831"
                                                fill="none"
                                                stroke="#E5E7EB"
                                                strokeWidth="3"
                                            />
                                            <path
                                                d="M18 2.0845
                                                    a 15.9155 15.9155 0 0 1 0 31.831
                                                    a 15.9155 15.9155 0 0 1 0 -31.831"
                                                fill="none"
                                                stroke="#10B981"
                                                strokeWidth="3"
                                                strokeDasharray={`${accuracy}, 100`}
                                            />
                                        </svg>
                                    </div>
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="text-center">
                                            <div className="text-lg font-bold text-gray-800">{accuracy}%</div>
                                            <div className="text-xs text-gray-600">Accuracy</div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {stats.map((s, i) => {
                        const Icon = s.icon;
                        return (
                            <div key={i} className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6 hover:shadow-xl transition-all">
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`w-12 h-12 bg-gradient-to-br ${s.color} rounded-xl flex items-center justify-center shadow-lg`}>
                                        <Icon className="w-6 h-6 text-white" />
                                    </div>
                                </div>
                                <h3 className="text-2xl font-bold text-gray-800 mb-1">{s.value}</h3>
                                <p className="text-gray-600 text-sm">{s.label}</p>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Subject Performance */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <PieChart className="w-5 h-5 text-blue-600" />
                                    Subject Performance
                                </h2>
                            </div>

                            <div className="space-y-4">
                                {subjectBreakdown.map((subject, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className={`w-12 h-12 bg-gradient-to-br ${getSubjectColor(subject.subject)} rounded-xl flex items-center justify-center shadow-lg`}>
                                                <span className="text-white font-bold text-sm">
                                                    {subject.subject.charAt(0)}
                                                </span>
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold text-gray-800">{subject.subject}</h3>
                                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                                    <span>{subject.attempts} attempts</span>
                                                    <span>{subject.correct} correct</span>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="text-right">
                                            <div className="text-2xl font-bold text-gray-800">{subject.accuracy}%</div>
                                            <div className="text-sm text-gray-600">Accuracy</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recommended Topics */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-blue-600" />
                                    Recommended Topics (Weakest First)
                                </h2>
                                <Link href="/analytics" className="text-blue-600 font-medium text-sm flex items-center gap-1">
                                    View analytics <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {recommendedTopics.slice(0, 6).map((t, idx) => (
                                    <div key={idx} className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200 hover:shadow-md transition-all">
                                        <div className="flex items-center justify-between mb-3">
                                            <h3 className="font-semibold text-gray-800 text-sm line-clamp-2">{t.topic || t.chapter || t.subject}</h3>
                                            <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                                                t.priority === "High" ? "bg-red-100 text-red-800" : 
                                                t.priority === "Medium" ? "bg-yellow-100 text-yellow-800" : 
                                                "bg-green-100 text-green-800"
                                            }`}>
                                                {t.priority}
                                            </span>
                                        </div>
                                        
                                        <div className="space-y-2">
                                            <div className="text-xs text-gray-600">
                                                {t.subject} {t.chapter && `• ${t.chapter}`}
                                            </div>
                                            <div className="w-full bg-gray-200 rounded-full h-2">
                                                <div 
                                                    className="bg-gradient-to-r from-blue-500 to-indigo-600 h-2 rounded-full transition-all duration-500" 
                                                    style={{ width: `${t.progress}%` }} 
                                                />
                                            </div>
                                            <div className="flex justify-between text-xs text-gray-500">
                                                <span>{t.progress}% accuracy</span>
                                                <span>{t.questions} attempts</span>
                                            </div>
                                        </div>

                                        <div className="mt-3">
                                            <Link 
                                                href={`/practice?focus=${encodeURIComponent(t.name)}`} 
                                                className="w-full px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium text-center block hover:bg-blue-700 transition-colors"
                                            >
                                                Practice
                                            </Link>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Attempts by Topic */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-blue-600" /> 
                                    Recent Attempts by Topic
                                </h2>
                                <Link href="/history" className="text-blue-600 font-medium text-sm">Full history</Link>
                            </div>
                                
                            <div className="space-y-3">
                                {recentAttempts.length === 0 ? (
                                    <div className="text-gray-500 text-center py-8">No recent attempts — start a practice session to populate this list.</div>
                                ) : (
                                    recentAttempts.map((a: any) => {
                                        const question = a.questions || a.PYQS;
                                        const isPyq = !!a.pyq_id;
                                        const qId = isPyq ? a.PYQS?.id : a.questions?.id;
                                        
                                        return (
                                            <div key={a.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200 hover:shadow-sm transition-all">
                                                <div className="flex items-center gap-4 flex-1">
                                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                                                        a.is_correct ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                                                    }`}>
                                                        {a.is_correct ? '✓' : '✗'}
                                                    </div>
                                                    <div className="flex-1">
                                                        <div className="font-semibold text-gray-800">
                                                            {question?.topic || question?.chapter || question?.subject || "General"}
                                                        </div>
                                                        <div className="text-sm text-gray-600">
                                                            {question?.subject} • {question?.chapter} {isPyq && `• ${a.PYQS?.exam_name}`}
                                                        </div>
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            {new Date(a.solved_at).toLocaleDateString()} • {new Date(a.solved_at).toLocaleTimeString()}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex flex-col items-end gap-2">
                                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                                        a.is_correct ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                                    }`}>
                                                        {a.is_correct ? "Correct" : "Wrong"}
                                                    </span>
                                                    <Link 
                                                        href={`/review/question?id=${qId}&pyq=${isPyq}`} 
                                                        className="text-sm text-blue-600 font-medium hover:text-blue-800 transition-colors"
                                                    >
                                                        Review
                                                    </Link>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="space-y-8">
                        {/* Quick Actions */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6">
                                <Zap className="w-5 h-5 text-blue-600" /> 
                                Quick Actions
                            </h2>

                            <div className="space-y-3">
                                <Link href="/chatbot" className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200 hover:shadow-md transition-all group">
                                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Sparkles className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-800">Practice Questions</div>
                                        <div className="text-sm text-gray-600">AI-powered practice mode</div>
                                    </div>
                                </Link>

                                <Link href="/search" className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200 hover:shadow-md transition-all group">
                                    <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <BookOpen className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-800">Search Questions</div>
                                        <div className="text-sm text-gray-600">Find existing questions</div>
                                    </div>
                                </Link>

                                <Link href="/analytics" className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl border border-purple-200 hover:shadow-md transition-all group">
                                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <BarChart3 className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-800">Performance Analytics</div>
                                        <div className="text-sm text-gray-600">Deep insights & charts</div>
                                    </div>
                                </Link>

                                <Link href="/patterns" className="flex items-center gap-3 p-4 bg-orange-50 rounded-xl border border-orange-200 hover:shadow-md transition-all group">
                                    <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                                        <Layers className="w-5 h-5 text-white" />
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-800">Learn Patterns</div>
                                        <div className="text-sm text-gray-600">11th & 12th chapter patterns</div>
                                    </div>
                                </Link>
                            </div>
                        </div>

                        {/* Topic History */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <Calendar className="w-5 h-5 text-blue-600" /> 
                                    Topic History
                                </h2>
                                <Link href="/past-questions" className="text-blue-600 text-sm font-medium">See all</Link>
                            </div>

                            <div className="space-y-3">
                                {pastQuestions.length === 0 ? (
                                    <div className="text-gray-500 text-center py-4">No topic history yet — attempt some questions to build your history.</div>
                                ) : (
                                    pastQuestions.slice(0, 8).map((q: any, index: number) => (
                                        <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200 hover:shadow-sm transition-all">
                                            <div className="flex-1">
                                                <div className="font-medium text-gray-800">
                                                    {q.topic || q.chapter || q.subject || "General"}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {q.subject} {q.chapter && `• ${q.chapter}`} 
                                                    {q.exam_name && ` • ${q.exam_name} ${q.exam_year || ''}`}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {q.is_correct != null && (
                                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                                                        q.is_correct ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                                                    }`}>
                                                        {q.is_correct ? "✓" : "✗"}
                                                    </span>
                                                )}
                                                <Link 
                                                    href={`/review/question?id=${q.id}&pyq=${q.pyq}`} 
                                                    className="text-sm text-blue-600 font-medium hover:text-blue-800 transition-colors"
                                                >
                                                    Retry
                                                </Link>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Study Streak */}
                        <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl shadow-lg p-6 text-center text-white">
                            <h3 className="text-lg font-bold mb-2">Study Streak</h3>
                            <div className="text-4xl font-bold mb-1">{streakData.currentStreak}</div>
                            <div className="text-orange-100">
                                {streakData.currentStreak === 0
                                    ? "Start your streak today! 🎯"
                                    : streakData.currentStreak === 1
                                    ? "day — keep it going! 🔥"
                                    : "days in a row 🔥"}
                            </div>
                            <div className="mt-4 bg-white/20 rounded-xl p-3 text-sm text-white">
                                {(() => {
                                    const nextMilestone = getNextStreakMilestone(streakData.currentStreak);
                                    const daysLeft = nextMilestone.days - streakData.currentStreak;
                                    if (daysLeft > 0) {
                                        return `${daysLeft} more ${daysLeft === 1 ? 'day' : 'days'} for "${nextMilestone.badge}" badge! 🏆`;
                                    }
                                    return `You've earned the "${nextMilestone.badge}" badge! 🏆`;
                                })()}
                            </div>
                            {streakData.longestStreak > streakData.currentStreak && (
                                <div className="mt-3 text-xs text-orange-200">
                                    Personal best: {streakData.longestStreak} days
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="bg-white/80 border-t border-blue-200/50 mt-12">
                <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600 text-sm">
                    <p>© 2024 PatternPrep. Empowering JEE/CET aspirants with AI-powered learning.</p>
                </div>
            </div>
        </div>
    );
}