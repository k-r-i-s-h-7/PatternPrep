"use client";
import { useEffect, useState } from "react";
import {
    Trophy, BookOpen, BarChart3, Rocket, Sparkles, ArrowRight,
    Clock, Target, Zap, PieChart, TrendingUp, Calendar,
    Hash, Layers, Flame, CheckCircle2, XCircle
} from "lucide-react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { calculateStreak, getNextStreakMilestone } from "@/lib/streakUtils";
import Navbar from "@/components/Navbar";

// Assuming types are consistent with your project
import { DashboardData } from "@/types/Dashboard";

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState<DashboardData>({
        profile: null,
        recentAttempts: [],
        wrongQuestions: [],
        recommendedTopics: [],
        pastQuestions: [],
        subjectBreakdown: [],
        streakData: { currentStreak: 0, longestStreak: 0, lastActivityDate: null, todayActive: false },
    });

    useEffect(() => {
        let mounted = true;

        async function loadDashboardData() {
            setLoading(true);
            const { data: { user } } = await supabase.auth.getUser();
            if (!user || !mounted) return;

            // Load profile
            const { data: profileData } = await supabase
                .from("profiles")
                .select("id, username, avatar_url, total_questions_solved, total_correct, total_wrong")
                .eq("id", user.id)
                .single();

            // Load recent attempts
            const { data: attempts } = await supabase
                .from("question_attempts")
                .select(`
                    id, question_id, pyq_id, is_correct, solved_at,
                    questions:question_id (id, question_text, options, subject, chapter, topic, subtopic),
                    PYQS:pyq_id (id, question_text, subject, chapter, topic, exam_name, exam_year)
                `)
                .eq("user_id", user.id)
                .order("solved_at", { ascending: false })
                .limit(10);

            // Load wrong questions
            const { data: wrong } = await supabase
                .from("question_attempts")
                .select(`
                    id, is_correct, solved_at, selected_option, question_id, pyq_id,
                    questions:question_id (id, question_text, subject, chapter, topic, difficulty),
                    PYQS:pyq_id (id, subject, chapter, topic, exam_name)
                `)
                .eq("user_id", user.id)
                .eq("is_correct", false)
                .limit(50);

            // Load all attempts for analytics
            const { data: allAttempts } = await supabase
                .from("question_attempts")
                .select(`
                    id, is_correct, solved_at, question_id, pyq_id,
                    questions (id, subject, chapter, topic),
                    PYQS (id, subject, chapter, topic)
                `)
                .eq("user_id", user.id)
                .limit(500);

            // Process analytics data
            const subjectData: Record<string, { attempts: number; correct: number }> = {};
            const topicData: Record<string, any> = {};

            (allAttempts || []).forEach((a: any) => {
                const q = a.questions || a.PYQS;
                if (!q) return;

                // Subject breakdown
                const subject = q.subject || "Unknown";
                subjectData[subject] = subjectData[subject] || { attempts: 0, correct: 0 };
                subjectData[subject].attempts += 1;
                if (a.is_correct) subjectData[subject].correct += 1;

                // Topic breakdown
                const key = `${q.subject || "Unknown"}||${q.chapter || ""}||${q.topic || ""}`;
                topicData[key] = topicData[key] || { subject: q.subject, chapter: q.chapter, topic: q.topic, attempts: 0, correct: 0 };
                topicData[key].attempts += 1;
                if (a.is_correct) topicData[key].correct += 1;
            });

            const subjectBreakdownArray = Object.entries(subjectData).map(([subject, data]) => ({
                subject,
                attempts: data.attempts,
                correct: data.correct,
                accuracy: data.attempts ? Math.round((data.correct / data.attempts) * 100) : 0,
            }));

            const computedTopics = Object.entries(topicData)
                .map(([k, v]) => {
                    const progress = v.attempts ? Math.round((v.correct / v.attempts) * 100) : 0;
                    return {
                        name: `${v.subject}${v.chapter ? " → " + v.chapter : ""}${v.topic ? " → " + v.topic : ""}`,
                        subject: v.subject, chapter: v.chapter, topic: v.topic,
                        progress, questions: v.attempts,
                        priority: progress < 50 ? "High" : progress < 75 ? "Medium" : "Low",
                    };
                })
                .sort((a, b) => a.progress - b.progress)
                .slice(0, 12);

            // Load past questions
            const { data: recentForHistory } = await supabase
                .from("question_attempts")
                .select(`
                    id, is_correct, solved_at, question_id, pyq_id,
                    questions (id, question_text, subject, chapter, topic),
                    PYQS (id, question_text, subject, chapter, topic, exam_name, exam_year)
                `)
                .eq("user_id", user.id)
                .order("solved_at", { ascending: false })
                .limit(200);

            const seen = new Set<string>();
            const history: any[] = [];
            (recentForHistory || []).forEach((a: any) => {
                const item = a.questions || a.PYQS;
                const idKey = a.question_id ? `q:${item.id}` : `pyq:${item.id}`;
                if (!seen.has(idKey) && history.length < 30) {
                    seen.add(idKey);
                    history.push({
                        id: item.id, pyq: !!a.pyq_id,
                        subject: item.subject, chapter: item.chapter, topic: item.topic,
                        exam_name: item.exam_name, exam_year: item.exam_year,
                        last_attempted: a.solved_at, is_correct: a.is_correct,
                    });
                }
            });

            // Calculate streak
            const streak = await calculateStreak(user.id);

            if (mounted) {
                setData({
                    profile: profileData,
                    recentAttempts: attempts || [],
                    wrongQuestions: wrong || [],
                    recommendedTopics: computedTopics,
                    pastQuestions: history,
                    subjectBreakdown: subjectBreakdownArray,
                    streakData: streak,
                });
                setLoading(false);
            }
        }

        loadDashboardData();
        return () => { mounted = false; };
    }, []);

    const accuracy = data.profile?.total_questions_solved 
        ? Math.round((data.profile.total_correct / data.profile.total_questions_solved) * 10000) / 100 
        : 0;

    const stats = [
        { label: "Questions Solved", value: data.profile?.total_questions_solved ?? 0, icon: Hash, color: "text-blue-600", bg: "bg-blue-50" },
        { label: "Correct Answers", value: data.profile?.total_correct ?? 0, icon: Trophy, color: "text-emerald-600", bg: "bg-emerald-50" },
        { label: "Wrong Answers", value: data.profile?.total_wrong ?? 0, icon: Target, color: "text-rose-600", bg: "bg-rose-50" },
        { label: "Accuracy Rate", value: `${accuracy}%`, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-50" },
    ];

    const getSubjectColor = (subject: string) => ({
        "Physics": "bg-blue-500",
        "Chemistry": "bg-purple-500",
        "Mathematics": "bg-pink-500",
        "Math": "bg-pink-500",
    }[subject] || "bg-slate-500");

    const quickActions = [
        { href: "/chatbot", label: "Practice Questions", desc: "AI-powered mode", icon: Sparkles, color: "blue" },
        { href: "/search", label: "Search Questions", desc: "Browse database", icon: BookOpen, color: "emerald" },
        { href: "/analytics", label: "Analytics", desc: "Deep insights", icon: BarChart3, color: "purple" },
        { href: "/patterns", label: "Learn Patterns", desc: "Chapter trends", icon: Layers, color: "amber" },
    ];

    return (
        <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900">
            <Navbar isTransparentCentered={false}/>

            {/* Background Texture (Same as Landing Page) */}
            <div className="fixed inset-0 z-0 pointer-events-none">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
                <div className="absolute left-0 top-0 -z-10 h-[500px] w-[500px] rounded-full bg-blue-400 opacity-10 blur-[120px]"></div>
                <div className="absolute right-0 bottom-0 -z-10 h-[500px] w-[500px] rounded-full bg-purple-400 opacity-10 blur-[120px]"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 relative z-10">
                
                {/* Header Section */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-slate-900 mb-2">
                            Dashboard
                        </h1>
                        <p className="text-slate-500">
                            Welcome back, <span className="font-semibold text-slate-900">{data.profile?.username ?? "Student"}</span>. 
                            You've been consistent this week.
                        </p>
                    </div>
                    
                    {/* Accuracy Ring */}
                    <div className="flex items-center gap-4 bg-white p-3 pr-6 rounded-2xl border border-slate-200 shadow-sm">
                        <div className="relative w-16 h-16">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#F1F5F9" strokeWidth="3" />
                                <path d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" className="text-blue-600" strokeWidth="3" strokeDasharray={`${accuracy}, 100`} strokeLinecap="round" />
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-slate-700">
                                {Math.round(accuracy)}%
                            </div>
                        </div>
                        <div>
                            <div className="text-sm font-semibold text-slate-900">Global Accuracy</div>
                            <div className="text-xs text-slate-500">Across all subjects</div>
                        </div>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                    {stats.map((s, i) => {
                        const Icon = s.icon;
                        return (
                            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-4">
                                    <div className={`p-3 rounded-lg ${s.bg}`}>
                                        <Icon className={`w-5 h-5 ${s.color}`} />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{s.label}</p>
                                        <h3 className="text-2xl font-bold text-slate-900">{s.value}</h3>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    
                    {/* Main Content Column (Left) */}
                    <div className="lg:col-span-2 space-y-8">
                        
                        {/* Subject Performance */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                                    <PieChart className="w-5 h-5 text-slate-400" /> Subject Breakdown
                                </h2>
                            </div>
                            <div className="p-6 grid gap-6">
                                {data.subjectBreakdown.map((subject, idx) => (
                                    <div key={idx} className="group">
                                        <div className="flex justify-between items-center mb-2">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-2 h-2 rounded-full ${getSubjectColor(subject.subject)}`}></div>
                                                <span className="font-semibold text-slate-700">{subject.subject}</span>
                                            </div>
                                            <div className="text-sm text-slate-500">
                                                <span className="font-medium text-slate-900">{subject.accuracy}%</span> accuracy
                                            </div>
                                        </div>
                                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                                            <div 
                                                className={`h-full rounded-full ${getSubjectColor(subject.subject)} opacity-80`} 
                                                style={{ width: `${subject.accuracy}%` }} 
                                            />
                                        </div>
                                        <div className="mt-2 text-xs text-slate-400 flex gap-3">
                                            <span>{subject.attempts} Questions attempted</span>
                                            <span>•</span>
                                            <span>{subject.correct} Correct</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recommended Topics (Bento Grid Style) */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                                    <Target className="w-5 h-5 text-slate-400" /> 
                                    Focus Areas
                                    <span className="text-xs font-normal text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">Prioritized by AI</span>
                                </h2>
                                <Link href="/analytics" className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                                    Analytics <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                            
                            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                                {data.recommendedTopics.slice(0, 6).map((t, idx) => (
                                    <div key={idx} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-white hover:border-blue-200 hover:shadow-md transition-all group">
                                        <div className="flex justify-between items-start mb-3">
                                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${
                                                t.priority === "High" ? "bg-red-100 text-red-700" : 
                                                t.priority === "Medium" ? "bg-amber-100 text-amber-700" : 
                                                "bg-emerald-100 text-emerald-700"
                                            }`}>{t.priority} Priority</span>
                                            <span className="text-xs text-slate-500 font-mono">{t.progress}% Acc</span>
                                        </div>
                                        
                                        <h3 className="font-semibold text-slate-800 text-sm line-clamp-1 mb-1" title={t.name}>
                                            {t.topic || t.chapter}
                                        </h3>
                                        <p className="text-xs text-slate-500 mb-4">{t.subject}</p>
                                        
                                        <Link 
                                            href={`/practice?focus=${encodeURIComponent(t.name)}`} 
                                            className="flex items-center justify-center w-full py-2 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-colors"
                                        >
                                            Start Practice
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100">
                                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-slate-400" /> Recent Activity
                                </h2>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {data.recentAttempts.length === 0 ? (
                                    <div className="p-8 text-center text-slate-500">No attempts yet. Start solving!</div>
                                ) : (
                                    data.recentAttempts.map((a: any) => {
                                        const question = a.questions || a.PYQS;
                                        const isPyq = !!a.pyq_id;
                                        const qId = isPyq ? a.PYQS?.id : a.questions?.id;
                                        
                                        return (
                                            <div key={a.id} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center border ${
                                                        a.is_correct ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-rose-50 border-rose-100 text-rose-600'
                                                    }`}>
                                                        {a.is_correct ? <CheckCircle2 className="w-4 h-4"/> : <XCircle className="w-4 h-4"/>}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-semibold text-slate-900">
                                                            {question?.topic || question?.chapter || "General Question"}
                                                        </div>
                                                        <div className="text-xs text-slate-500">
                                                            {question?.subject} • {isPyq ? 'PYQ' : 'Practice'}
                                                        </div>
                                                    </div>
                                                </div>
                                                <Link 
                                                    href={`/review/question?id=${qId}&pyq=${isPyq}`} 
                                                    className="opacity-0 group-hover:opacity-100 text-xs font-medium text-blue-600 hover:text-blue-700 transition-opacity"
                                                >
                                                    Review &rarr;
                                                </Link>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column (Sidebar) */}
                    <div className="space-y-6">
                        
                        {/* Streak Card - Special Design */}
                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-orange-200">
                            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-20 blur-2xl rounded-full"></div>
                            <div className="p-6 relative z-10">
                                <div className="flex items-center gap-2 mb-4 text-orange-100 text-sm font-medium">
                                    <Flame className="w-5 h-5" fill="currentColor" /> Study Streak
                                </div>
                                <div className="flex items-baseline gap-2 mb-2">
                                    <span className="text-5xl font-bold tracking-tight">{data.streakData.currentStreak}</span>
                                    <span className="text-lg opacity-80">days</span>
                                </div>
                                <p className="text-sm text-orange-100 leading-relaxed mb-4">
                                    {data.streakData.currentStreak === 0 
                                        ? "Solve 1 question to ignite your streak!" 
                                        : "Consistency is the key to cracking JEE."}
                                </p>
                                
                                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/10">
                                    <div className="text-xs font-medium text-white/90">
                                        {(() => {
                                            const nextMilestone = getNextStreakMilestone(data.streakData.currentStreak);
                                            const daysLeft = nextMilestone.days - data.streakData.currentStreak;
                                            return daysLeft > 0 
                                                ? `Next Milestone: ${nextMilestone.badge} (${daysLeft} days left)`
                                                : `Milestone Reached: ${nextMilestone.badge}!`;
                                        })()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4">Quick Actions</h3>
                            <div className="space-y-2">
                                {quickActions.map((action, i) => {
                                    const Icon = action.icon;
                                    return (
                                        <Link key={i} href={action.href} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all group">
                                            <div className={`p-2 rounded-md bg-${action.color}-50 text-${action.color}-600 group-hover:scale-110 transition-transform`}>
                                                <Icon className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <div className="text-sm font-semibold text-slate-700">{action.label}</div>
                                                <div className="text-[11px] text-slate-400">{action.desc}</div>
                                            </div>
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Topic History */}
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">History</h3>
                                <Link href="/past-questions" className="text-xs text-blue-600 hover:underline">View All</Link>
                            </div>
                            <div className="space-y-3">
                                {data.pastQuestions.length === 0 ? (
                                    <div className="text-xs text-slate-400 text-center py-4">No history yet.</div>
                                ) : (
                                    data.pastQuestions.slice(0, 5).map((q: any, index: number) => (
                                        <div key={index} className="flex items-start justify-between text-sm">
                                            <div className="max-w-[80%]">
                                                <div className="text-slate-700 font-medium truncate">{q.topic || q.chapter}</div>
                                                <div className="text-xs text-slate-400">{q.subject}</div>
                                            </div>
                                            <div className={`w-2 h-2 rounded-full mt-1.5 ${q.is_correct ? "bg-emerald-400" : "bg-rose-400"}`}></div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}