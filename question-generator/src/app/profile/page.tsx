"use client";
import { useEffect, useState } from "react";
import {
    Brain,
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
} from "lucide-react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

/**
 * Purposeful Dashboard
 * - Shows profile stats
 * - Recent attempts (last 10)
 * - Recommended Topics (computed from user_topic_stats if present,
 *   otherwise computed from user's attempt history)
 * - Past Questions (distinct, recent attempts grouped from questions + PYQS)
 *
 * Notes:
 * - Retry links go to /review/question?id=<id>&pyq=<true|false>
 *   Adjust route to your app's question/practice route.
 */

export default function Dashboard() {
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState<any>(null);

    const [recentAttempts, setRecentAttempts] = useState<any[]>([]);
    const [wrongQuestions, setWrongQuestions] = useState<any[]>([]);
    const [recommendedTopics, setRecommendedTopics] = useState<any[]>([]);
    const [pastQuestions, setPastQuestions] = useState<any[]>([]);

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
            // Join both questions and PYQS for display
            const { data: attempts, error: attemptsError } = await supabase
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
    )
  `)
                .eq("user_id", user.id)
                .order("solved_at", { ascending: false })
                .limit(10);
            console.log(attemptsError)



            if (!mounted) return;
            setRecentAttempts(attempts || []);

            // 3) Load wrong attempts (all recent wrongs)
            const { data: wrong, error: wrongError } = await supabase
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
    )
  `)
                .eq("user_id", user.id)
                .eq("is_correct", false)
                .order("solved_at", { ascending: false })
                .limit(50);

            console.log(wrongError)

            if (!mounted) return;
            setWrongQuestions(wrong || []);

            // 4) Try to get user_topic_stats (if exists)
            const { data: topicStats, error: topicStatsError } = await supabase
                .from("user_topic_stats")
                .select("subject, chapter, topic, total_attempts, correct_attempts")
                .eq("user_id", user.id)
                .order("correct_attempts", { ascending: true })
                .limit(12);
            console.log(topicStatsError)

            if (!mounted) return;

            if (topicStats && topicStats.length > 0) {
                // convert to recommendedTopics format
                const rec = topicStats.map((t: any) => {
                    const progress = t.total_attempts
                        ? Math.round((t.correct_attempts / t.total_attempts) * 100)
                        : 0;
                    const priority = progress < 50 ? "High" : progress < 75 ? "Medium" : "Low";
                    return {
                        name: `${t.subject}${t.chapter ? " → " + t.chapter : ""}${t.topic ? " → " + t.topic : ""}`,
                        progress,
                        questions: t.total_attempts,
                        priority,
                    };
                });
                setRecommendedTopics(rec);
            } else {
                // 4b) Fallback: compute weak areas from user's attempts aggregation
                // fetch recent attempts (bigger window) for aggregation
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
                    .order("solved_at", { ascending: false })
                    .limit(500); // reasonable cap for client-side aggregation

                if (!mounted) return;

                const bucket: Record<string, { subject?: string; chapter?: string; topic?: string; attempts: number; correct: number; }> = {};

                (allAttempts || []).forEach((a: any) => {
                    const q = a.questions || a.PYQS;
                    if (!q) return;
                    const key = `${q.subject || "Unknown"}||${q.chapter || ""}||${q.topic || ""}`;
                    if (!bucket[key]) {
                        bucket[key] = { subject: q.subject, chapter: q.chapter, topic: q.topic, attempts: 0, correct: 0 };
                    }
                    bucket[key].attempts += 1;
                    if (a.is_correct) bucket[key].correct += 1;
                });

                const computed = Object.entries(bucket)
                    .map(([k, v]) => {
                        const progress = v.attempts ? Math.round((v.correct / v.attempts) * 100) : 0;
                        const priority = progress < 50 ? "High" : progress < 75 ? "Medium" : "Low";
                        return {
                            name: `${v.subject}${v.chapter ? " → " + v.chapter : ""}${v.topic ? " → " + v.topic : ""}`,
                            progress,
                            questions: v.attempts,
                            priority,
                        };
                    })
                    .sort((a, b) => a.progress - b.progress) // weakest first
                    .slice(0, 12);

                setRecommendedTopics(computed);
            }

            // 5) Past Questions — create a deduplicated recent list from attempts combining questions + PYQS
            // We'll fetch a larger set of recent attempts to create a distinct list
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
                            question_text: a.questions.question_text,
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
                            question_text: a.PYQS.question_text,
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
                // stop if we have enough items
                if (history.length >= 30) return;
            });

            // If user has no attempts at all, we can show some sample PYQS (popular past questions)
            if (history.length === 0) {
                const { data: samplePyqs } = await supabase
                    .from("PYQS")
                    .select("id, question_text, subject, chapter, topic, exam_name, exam_year")
                    .order("exam_year", { ascending: false })
                    .limit(12);

                if (!mounted) return;
                const sample = (samplePyqs || []).map((p: any) => ({
                    id: p.id,
                    pyq: true,
                    question_text: p.question_text,
                    subject: p.subject,
                    chapter: p.chapter,
                    topic: p.topic,
                    exam_name: p.exam_name,
                    exam_year: p.exam_year,
                    last_attempted: null,
                    is_correct: null,
                }));
                setPastQuestions(sample);
            } else {
                setPastQuestions(history);
            }

            setLoading(false);
        }

        load();

        return () => {
            mounted = false;
        };
    }, []);

    // Derived values
    const accuracy =
        profile && profile.total_questions_solved
            ? Math.round((profile.total_correct / profile.total_questions_solved) * 10000) / 100
            : 0;

    const stats = [
        { label: "Questions Solved", value: profile?.total_questions_solved ?? 0 },
        { label: "Correct Answers", value: profile?.total_correct ?? 0 },
        { label: "Wrong Answers", value: profile?.total_wrong ?? 0 },
        { label: "Accuracy Rate", value: `${accuracy}%` },
    ];

    return (
        <div className="min-h-screen bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50">
            {/* Header */}
            <div className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                            <Brain className="w-7 h-7 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold bg-linear-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                Quantum Quiz
                            </h1>
                            <p className="text-xs text-gray-500 flex items-center gap-1">
                                <Trophy className="w-3 h-3" />
                                JEE/CET Preparation Platform
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-4">
                        <nav className="flex gap-1 bg-blue-50 rounded-xl p-1 border border-blue-200">
                            <Link href="/" className="px-4 py-2 rounded-lg bg-blue-500 text-white font-medium text-sm">
                                Dashboard
                            </Link>
                            <Link href="/generate" className="px-4 py-2 rounded-lg text-gray-600 hover:text-gray-800 font-medium text-sm transition-colors">
                                Generate Questions
                            </Link>
                            <Link href="/search" className="px-4 py-2 rounded-lg text-gray-600 hover:text-gray-800 font-medium text-sm transition-colors">
                                Search Database
                            </Link>
                        </nav>

                        <Link href="/chatbot" className="bg-linear-to-br from-green-500 to-emerald-600 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2">
                            <Rocket className="w-4 h-4" />
                            Try It Out Now
                        </Link>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                {/* Welcome */}
                <div className="mb-8">
                    <div className="bg-linear-to-br from-white to-blue-50 rounded-2xl shadow-xl border border-blue-100/50 p-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                                    Welcome back, <span className="bg-linear-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">{profile?.username ?? "Student"}</span> 👋
                                </h1>
                                <p className="text-gray-600 text-lg">Here are your recent results and recommended topics to focus on.</p>
                            </div>

                            <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-xl px-4 py-3">
                                <Award className="w-6 h-6 text-yellow-600" />
                                <div>
                                    <div className="font-bold text-yellow-800">Accuracy {accuracy}%</div>
                                    <div className="text-xs text-yellow-600">Based on {profile?.total_questions_solved ?? 0} attempts</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    {stats.map((s, i) => (
                        <div key={i} className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <BarChart3 className="w-6 h-6 text-blue-600" />
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-1">{s.value}</h3>
                            <p className="text-gray-600 text-sm">{s.label}</p>
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Column */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Recommended Topics */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                                    <BookOpen className="w-5 h-5 text-blue-600" />
                                    Recommended Topics (Weakest First)
                                </h2>
                                <Link href="/analytics" className="text-blue-600 font-medium text-sm flex items-center gap-1">View analytics <ArrowRight className="w-4 h-4" /></Link>
                            </div>

                            <div className="space-y-4">
                                {recommendedTopics.length === 0 ? (
                                    <div className="text-gray-500">No recommendations yet — solve more questions to get personalized suggestions.</div>
                                ) : (
                                    recommendedTopics.map((t, idx) => (
                                        <div key={idx} className="p-4 bg-blue-50 rounded-xl border border-blue-200 flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <h3 className="font-semibold text-gray-800">{t.name}</h3>
                                                    <span className={`text-xs font-medium px-2 py-1 rounded-full ${t.priority === "High" ? "bg-red-100 text-red-800" : t.priority === "Medium" ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"}`}>{t.priority} Priority</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div className="bg-linear-to-r from-blue-500 to-indigo-600 h-2 rounded-full" style={{ width: `${t.progress}%` }} />
                                                </div>
                                                <div className="flex justify-between text-xs text-gray-500 mt-1">
                                                    <span>{t.progress}% accuracy</span>
                                                    <span>{t.questions} attempts</span>
                                                </div>
                                            </div>

                                            <div className="ml-4">
                                                <Link href={`/practice?focus=${encodeURIComponent(t.name)}`} className="px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">Practice</Link>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Recent Attempts */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><Clock className="w-5 h-5 text-blue-600" /> Recent Attempts</h2>
                                <Link href="/history" className="text-blue-600 font-medium text-sm">Full history</Link>
                            </div>
                                
                            <div className="space-y-4">
                                {recentAttempts.length === 0 ? (
                                    <div className="text-gray-500">No recent attempts — start a practice session to populate this list.</div>
                                ) : (
                                    recentAttempts.map((a: any) => {
                                        const qText = a.questions?.question_text || a.PYQS?.question_text || "Question";
                                        const isPyq = !!a.pyq_id;
                                        const qId = isPyq ? a.PYQS?.id : a.questions?.id;
                                        return (
                                            <div key={a.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-200">
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-800 line-clamp-1">{qText}</p>
                                                    <div className="text-xs text-gray-500 mt-1">{new Date(a.solved_at).toLocaleString()}</div>
                                                </div>

                                                <div className="flex flex-col items-end gap-2">
                                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${a.is_correct ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                                        {a.is_correct ? "Correct" : "Wrong"}
                                                    </span>
                                                    <Link href={`/review/question?id=${qId}&pyq=${isPyq}`} className="text-sm text-blue-600 font-medium">Review</Link>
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
                            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-6"><Zap className="w-5 h-5 text-blue-600" /> Quick Actions</h2>

                            <div className="space-y-3">
                                <Link href="/generate" className="flex items-center gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200">
                                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center"><Sparkles className="w-5 h-5 text-white" /></div>
                                    <div>
                                        <div className="font-semibold text-gray-800">Generate Questions</div>
                                        <div className="text-sm text-gray-600">AI-powered question creation</div>
                                    </div>
                                </Link>

                                <Link href="/practice" className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
                                    <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center"><BookOpen className="w-5 h-5 text-white" /></div>
                                    <div>
                                        <div className="font-semibold text-gray-800">Practice Session</div>
                                        <div className="text-sm text-gray-600">Timed test mode</div>
                                    </div>
                                </Link>

                                <Link href="/analytics" className="flex items-center gap-3 p-4 bg-purple-50 rounded-xl border border-purple-200">
                                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center"><BarChart3 className="w-5 h-5 text-white" /></div>
                                    <div>
                                        <div className="font-semibold text-gray-800">Performance Analytics</div>
                                        <div className="text-sm text-gray-600">Deep insights & charts</div>
                                    </div>
                                </Link>
                            </div>
                        </div>

                        {/* Past Questions */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2"><BookOpen className="w-5 h-5 text-blue-600" /> Past Questions</h2>
                                <Link href="/past-questions" className="text-blue-600 text-sm font-medium">See all</Link>
                            </div>

                            <div className="space-y-3">
                                {pastQuestions.length === 0 ? (
                                    <div className="text-gray-500">You don't have any past questions yet — attempt some questions to build your history.</div>
                                ) : (
                                    pastQuestions.slice(0, 12).map((q: any) => (
                                        <div key={`${q.pyq ? "pyq" : "q"}:${q.id}`} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 border border-gray-200">
                                            <div className="flex-1">
                                                <div className="font-medium text-gray-800 line-clamp-1">{q.question_text}</div>
                                                <div className="text-xs text-gray-500">
                                                    {q.subject || "—"}{q.chapter ? ` • ${q.chapter}` : ""}{q.topic ? ` • ${q.topic}` : ""} {q.exam_name ? ` • ${q.exam_name} ${q.exam_year || ""}` : ""}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                {q.is_correct != null && (
                                                    <span className={`text-xs font-bold px-2 py-1 rounded-full ${q.is_correct ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                                        {q.is_correct ? "Correct" : "Wrong"}
                                                    </span>
                                                )}
                                                <Link href={`/review/question?id=${q.id}&pyq=${q.pyq}`} className="text-sm text-blue-600 font-medium">Retry</Link>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>

                        {/* Study Streak */}
                        <div className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-6 text-center">
                            <h3 className="text-lg font-bold mb-2">Study Streak</h3>
                            <div className="text-4xl font-bold text-gray-800 mb-1">{/* You can compute or fetch streak later */}15</div>
                            <div className="text-gray-600">days in a row 🔥</div>
                            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-xl p-3 text-sm text-yellow-800">Keep going — 5 more days for the next badge.</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <div className="bg-white/80 border-t border-blue-200/50 mt-12">
                <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600 text-sm">
                    <p>© 2024 Quantum Quiz. Empowering JEE/CET aspirants with AI-powered learning.</p>
                </div>
            </div>
        </div>
    );
}
