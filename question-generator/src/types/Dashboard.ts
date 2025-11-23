
export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string | null;
  todayActive: boolean;
}
export interface DashboardData {
    profile: any;
    recentAttempts: any[];
    wrongQuestions: any[];
    recommendedTopics: any[];
    pastQuestions: any[];
    subjectBreakdown: any[];
    streakData: StreakData;
}