/**
 * Utility functions for calculating and managing user study streaks
 */

import { supabase } from '../app/lib/supabase';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string | null;
  todayActive: boolean;
}

/**
 * Calculate the current streak based on question attempts
 * A streak continues if the user solved at least one question each day
 */
export async function calculateStreak(userId: string): Promise<StreakData> {
  try {
    // Get all question attempts ordered by date
    const { data: attempts, error } = await supabase
      .from('question_attempts')
      .select('solved_at')
      .eq('user_id', userId)
      .order('solved_at', { ascending: false });

    if (error) {
      console.error('Error fetching attempts:', error);
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: null,
        todayActive: false,
      };
    }

    if (!attempts || attempts.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: null,
        todayActive: false,
      };
    }

    // Group attempts by date (ignoring time)
    const dateSet = new Set<string>();
    attempts.forEach((attempt) => {
      const date = new Date(attempt.solved_at);
      const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
      dateSet.add(dateStr);
    });

    // Convert to sorted array (most recent first)
    const uniqueDates = Array.from(dateSet).sort().reverse();

    if (uniqueDates.length === 0) {
      return {
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: null,
        todayActive: false,
      };
    }

    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    const lastActivityDate = uniqueDates[0];
    const todayActive = lastActivityDate === todayStr;

    // Calculate current streak
    let currentStreak = 0;
    let currentDate = todayActive ? new Date(todayStr) : new Date(yesterdayStr);

    for (const dateStr of uniqueDates) {
      const checkDate = currentDate.toISOString().split('T')[0];
      
      if (dateStr === checkDate) {
        currentStreak++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        // Check if we've moved past this date without finding a match
        const dateObj = new Date(dateStr);
        if (dateObj < currentDate) {
          break; // Streak is broken
        }
      }
    }

    // Calculate longest streak
    let longestStreak = 0;
    let tempStreak = 1;
    
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const currentDate = new Date(uniqueDates[i]);
      const nextDate = new Date(uniqueDates[i + 1]);
      const dayDiff = Math.floor((currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24));

      if (dayDiff === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    return {
      currentStreak,
      longestStreak: Math.max(longestStreak, currentStreak),
      lastActivityDate,
      todayActive,
    };
  } catch (error) {
    console.error('Error calculating streak:', error);
    return {
      currentStreak: 0,
      longestStreak: 0,
      lastActivityDate: null,
      todayActive: false,
    };
  }
}

/**
 * Update the streak data in the profiles table
 */
export async function updateStreakInProfile(userId: string): Promise<void> {
  const streakData = await calculateStreak(userId);

  const { error } = await supabase
    .from('profiles')
    .update({
      current_streak: streakData.currentStreak,
      longest_streak: streakData.longestStreak,
      last_activity_date: streakData.lastActivityDate,
    })
    .eq('id', userId);

  if (error) {
    console.error('Error updating streak in profile:', error);
  }
}

/**
 * Get the next milestone for streak badges
 */
export function getNextStreakMilestone(currentStreak: number): { days: number; badge: string } {
  const milestones = [
    { days: 7, badge: 'Week Warrior' },
    { days: 14, badge: 'Fortnight Fighter' },
    { days: 30, badge: 'Month Master' },
    { days: 60, badge: 'Two Month Legend' },
    { days: 90, badge: 'Quarter Champion' },
    { days: 180, badge: 'Half Year Hero' },
    { days: 365, badge: 'Year Conqueror' },
  ];

  for (const milestone of milestones) {
    if (currentStreak < milestone.days) {
      return milestone;
    }
  }

  return { days: 365, badge: 'Year Conqueror' };
}
