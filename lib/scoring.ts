import type { 
  Question, 
  NumericBonusQuestion, 
  QuestionAnswer,
  ScoringConfig,
  DEFAULT_SCORING_CONFIG 
} from "./types";

/**
 * SCORING SYSTEM
 * 
 * Key design decisions (per user feedback):
 * 1. Accuracy is the primary score - knowing answers beats guessing fast
 * 2. Bonus numeric uses "closest wins" tiered scoring
 * 3. Speed is ONLY used as a tiebreaker, not added to score
 * 4. This keeps competition fair while still rewarding quick play
 */

// ============================================
// MULTIPLE CHOICE SCORING
// ============================================

export function scoreMultipleChoice(
  selectedIndex: number,
  correctIndex: number,
  points: number = 2
): { isCorrect: boolean; pointsEarned: number } {
  const isCorrect = selectedIndex === correctIndex;
  return {
    isCorrect,
    pointsEarned: isCorrect ? points : 0,
  };
}

// ============================================
// NUMERIC BONUS SCORING ("Closest Wins")
// ============================================

export function scoreNumericBonus(
  userAnswer: number,
  question: NumericBonusQuestion
): { isCorrect: boolean; pointsEarned: number; proximity: string } {
  const { 
    correctAnswer, 
    exactTolerance, 
    veryCloseTolerance, 
    moderateCloseTolerance 
  } = question;
  
  const difference = Math.abs(userAnswer - correctAnswer);
  
  // Exact or within tiny tolerance = 4 points
  if (difference <= exactTolerance) {
    return { isCorrect: true, pointsEarned: 4, proximity: "exact" };
  }
  
  // Very close = 3 points
  if (difference <= veryCloseTolerance) {
    return { isCorrect: false, pointsEarned: 3, proximity: "veryClose" };
  }
  
  // Moderately close = 2 points
  if (difference <= moderateCloseTolerance) {
    return { isCorrect: false, pointsEarned: 2, proximity: "moderate" };
  }
  
  // Beyond tolerance = 0 points
  return { isCorrect: false, pointsEarned: 0, proximity: "far" };
}

// ============================================
// CALCULATE TOTAL QUIZ SCORE
// ============================================

export function calculateQuizScore(answers: QuestionAnswer[]): {
  totalScore: number;
  correctCount: number;
  totalResponseTimeMs: number;
  bonusPointsEarned: number;
} {
  let totalScore = 0;
  let correctCount = 0;
  let totalResponseTimeMs = 0;
  let bonusPointsEarned = 0;
  
  for (const answer of answers) {
    totalScore += answer.pointsEarned;
    if (answer.isCorrect) correctCount++;
    totalResponseTimeMs += answer.responseTimeMs;
  }
  
  // Last question is always the bonus
  if (answers.length === 6) {
    bonusPointsEarned = answers[5].pointsEarned;
  }
  
  return {
    totalScore,
    correctCount,
    totalResponseTimeMs,
    bonusPointsEarned,
  };
}

// ============================================
// TIEBREAKER COMPARISON
// ============================================

/**
 * Compare two players for ranking purposes
 * Primary: Higher score wins
 * Tiebreaker: Faster total response time wins
 */
export function compareForRanking(
  a: { score: number; totalResponseTimeMs: number },
  b: { score: number; totalResponseTimeMs: number }
): number {
  // Higher score wins (negative = a wins)
  if (a.score !== b.score) {
    return b.score - a.score;
  }
  
  // Same score: faster time wins (negative = a wins)
  return a.totalResponseTimeMs - b.totalResponseTimeMs;
}

// ============================================
// STREAK CALCULATIONS
// ============================================

export function calculateNewStreak(
  currentStreak: number,
  lastPlayedDate: string | null,
  todayDate: string
): { newStreak: number; streakBroken: boolean; streakExtended: boolean } {
  if (!lastPlayedDate) {
    return { newStreak: 1, streakBroken: false, streakExtended: true };
  }
  
  const lastDate = new Date(lastPlayedDate);
  const today = new Date(todayDate);
  const diffTime = today.getTime() - lastDate.getTime();
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) {
    // Already played today
    return { newStreak: currentStreak, streakBroken: false, streakExtended: false };
  }
  
  if (diffDays === 1) {
    // Consecutive day - extend streak
    return { newStreak: currentStreak + 1, streakBroken: false, streakExtended: true };
  }
  
  // Missed a day - streak broken
  return { newStreak: 1, streakBroken: true, streakExtended: true };
}

// ============================================
// FORMAT HELPERS
// ============================================

export function formatTime(ms: number): string {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  
  if (minutes > 0) {
    return `${minutes}m ${remainingSeconds}s`;
  }
  return `${seconds}s`;
}

export function formatTimeShort(ms: number): string {
  const seconds = (ms / 1000).toFixed(1);
  return `${seconds}s`;
}

export function getAccuracyPercentage(correct: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((correct / total) * 100);
}

// ============================================
// SCORING CONFIG HELPERS
// ============================================

export function getMaxPossibleScore(): number {
  // 5 multiple choice x 2 points + 1 bonus x 4 points = 14 points max
  return 14;
}

export function getScorePercentage(score: number): number {
  return Math.round((score / getMaxPossibleScore()) * 100);
}
