// ============================================
// DAILY TRIVIA - TYPE DEFINITIONS
// ============================================

export type Category = 
  | "Geography"
  | "Science"
  | "Movies/TV"
  | "Music"
  | "Sports"
  | "History";

export const CATEGORIES: Category[] = [
  "Geography",
  "Science",
  "Movies/TV",
  "Music",
  "Sports",
  "History",
];

// ============================================
// USER TYPES
// ============================================

export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  createdAt: Date;
  lifetimePoints: number;
  currentStreak: number;
  longestStreak: number;
  quizzesCompleted: number;
  totalCorrectAnswers: number;
  totalQuestionsAnswered: number;
  totalResponseTimeMs: number; // For tiebreaker calculations
}

export interface FriendRequest {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: "pending" | "accepted" | "declined";
  createdAt: Date;
}

export interface Friendship {
  id: string;
  user1Id: string;
  user2Id: string;
  createdAt: Date;
}

// ============================================
// QUESTION TYPES
// ============================================

export interface MultipleChoiceQuestion {
  id: string;
  type: "multiple-choice";
  category: Category;
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  points: 2;
}

export interface NumericBonusQuestion {
  id: string;
  type: "numeric";
  category: Category;
  questionText: string;
  correctAnswer: number;
  // Tolerance thresholds for "closest wins" scoring
  exactTolerance: number;      // Within this = 4 points (exact)
  veryCloseTolerance: number;  // Within this = 3 points
  moderateCloseTolerance: number; // Within this = 2 points
  // Beyond moderateCloseTolerance = 0 points
  points: 4;
}

export type Question = MultipleChoiceQuestion | NumericBonusQuestion;

export interface DailyQuiz {
  id: string;
  date: string; // ISO date string (YYYY-MM-DD)
  questions: Question[];
  bonusCategory: Category;
}

// ============================================
// ANSWER & RESULT TYPES
// ============================================

export interface QuestionAnswer {
  questionId: string;
  answer: number | string; // Index for MC, numeric value for bonus
  responseTimeMs: number;
  isCorrect: boolean;
  pointsEarned: number;
}

export interface QuizResult {
  id: string;
  oduzerId: string;
  oduzId: string;
  quizDate: string;
  answers: QuestionAnswer[];
  totalScore: number;
  correctCount: number;
  totalResponseTimeMs: number; // For tiebreaker
  completedAt: Date;
}

// ============================================
// LEADERBOARD TYPES
// ============================================

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  score: number;
  totalResponseTimeMs: number; // Tiebreaker
  streak?: number;
  movement?: "up" | "down" | "same" | "new";
}

export type LeaderboardPeriod = "today" | "week" | "month" | "year" | "allTime";

// ============================================
// SCORING SYSTEM
// ============================================

/**
 * SCORING MODEL (User's improved suggestions):
 * 
 * PRIMARY: Accuracy-based scoring
 * - Multiple choice: 2 points per correct answer (5 questions = 10 points max)
 * - Bonus numeric: 4 points max using "closest wins" tiered scoring:
 *   - Exact (within exactTolerance): 4 points
 *   - Very close (within veryCloseTolerance): 3 points
 *   - Moderately close (within moderateCloseTolerance): 2 points
 *   - Beyond tolerance: 0 points
 * 
 * TIEBREAKER: Total response time
 * - When two players have the same score, faster total time wins
 * - This keeps accuracy primary while rewarding quick play
 * 
 * TOTAL POSSIBLE: 14 points
 * (No speed bonus in base score - speed only breaks ties)
 */

export interface ScoringConfig {
  multipleChoicePoints: number;
  bonusMaxPoints: number;
  bonusVeryClosePoints: number;
  bonusModeratePoints: number;
  bonusNoPoints: number;
  timePerQuestion: number; // seconds
}

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  multipleChoicePoints: 2,
  bonusMaxPoints: 4,
  bonusVeryClosePoints: 3,
  bonusModeratePoints: 2,
  bonusNoPoints: 0,
  timePerQuestion: 10,
};

// ============================================
// STREAK SYSTEM
// ============================================

export interface StreakBadge {
  id: string;
  name: string;
  description: string;
  minStreak: number;
  icon: string; // Icon name or emoji
}

export const STREAK_BADGES: StreakBadge[] = [
  { id: "starter", name: "Getting Started", description: "Play 3 days in a row", minStreak: 3, icon: "flame" },
  { id: "week-warrior", name: "Week Warrior", description: "Play 7 days in a row", minStreak: 7, icon: "fire" },
  { id: "two-week", name: "Fortnight Champion", description: "Play 14 days in a row", minStreak: 14, icon: "zap" },
  { id: "month-master", name: "Month Master", description: "Play 30 days in a row", minStreak: 30, icon: "trophy" },
  { id: "legendary", name: "Legendary", description: "Play 100 days in a row", minStreak: 100, icon: "crown" },
];

// ============================================
// APP STATE
// ============================================

export interface GameState {
  currentQuestionIndex: number;
  answers: QuestionAnswer[];
  isComplete: boolean;
  startTime: Date;
}

// ============================================
// FUTURE IDEAS (Product Expansion)
// ============================================
/*
 * - Streak bonuses: Multipliers for long streaks
 * - Daily category themes: Special themed days
 * - Private trivia groups: Create groups with friends
 * - Invite links: Share unique invite codes
 * - Head-to-head mode: Real-time 1v1 battles
 * - Badges/achievements: Beyond streaks
 * - Push notifications: Daily reminders
 * - Sponsored trivia packs: Brand partnerships
 * - Premium mode: Ad-free, exclusive questions
 * - Anti-cheat protections: Device fingerprinting, rate limiting
 */
