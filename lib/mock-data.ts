import type {
  User,
  DailyQuiz,
  QuizResult,
  LeaderboardEntry,
  FriendRequest,
  Friendship,
  Category,
} from "./types";

// ============================================
// MOCK USERS
// ============================================

export const mockUsers: User[] = [
  {
    id: "user-1",
    username: "triviamaster",
    displayName: "Alex Chen",
    avatarUrl: undefined,
    createdAt: new Date("2024-01-15"),
    lifetimePoints: 4250,
    currentStreak: 12,
    longestStreak: 45,
    quizzesCompleted: 312,
    totalCorrectAnswers: 1456,
    totalQuestionsAnswered: 1872,
    totalResponseTimeMs: 1250000,
  },
  {
    id: "user-2",
    username: "quizwhiz",
    displayName: "Jordan Smith",
    avatarUrl: undefined,
    createdAt: new Date("2024-02-20"),
    lifetimePoints: 3890,
    currentStreak: 8,
    longestStreak: 32,
    quizzesCompleted: 285,
    totalCorrectAnswers: 1320,
    totalQuestionsAnswered: 1710,
    totalResponseTimeMs: 1180000,
  },
  {
    id: "user-3",
    username: "brainiac",
    displayName: "Sam Williams",
    avatarUrl: undefined,
    createdAt: new Date("2024-03-10"),
    lifetimePoints: 3650,
    currentStreak: 0,
    longestStreak: 28,
    quizzesCompleted: 268,
    totalCorrectAnswers: 1210,
    totalQuestionsAnswered: 1608,
    totalResponseTimeMs: 1420000,
  },
  {
    id: "user-4",
    username: "factfinder",
    displayName: "Taylor Brown",
    avatarUrl: undefined,
    createdAt: new Date("2024-01-05"),
    lifetimePoints: 5120,
    currentStreak: 23,
    longestStreak: 67,
    quizzesCompleted: 378,
    totalCorrectAnswers: 1789,
    totalQuestionsAnswered: 2268,
    totalResponseTimeMs: 1560000,
  },
  {
    id: "user-5",
    username: "knowitall",
    displayName: "Casey Davis",
    avatarUrl: undefined,
    createdAt: new Date("2024-04-01"),
    lifetimePoints: 2980,
    currentStreak: 5,
    longestStreak: 19,
    quizzesCompleted: 215,
    totalCorrectAnswers: 1020,
    totalQuestionsAnswered: 1290,
    totalResponseTimeMs: 980000,
  },
  {
    id: "current-user",
    username: "player1",
    displayName: "You",
    avatarUrl: undefined,
    createdAt: new Date("2024-05-15"),
    lifetimePoints: 1850,
    currentStreak: 3,
    longestStreak: 14,
    quizzesCompleted: 135,
    totalCorrectAnswers: 648,
    totalQuestionsAnswered: 810,
    totalResponseTimeMs: 620000,
  },
];

// ============================================
// TODAY'S QUIZ
// ============================================

const today = new Date().toISOString().split("T")[0];

export const todaysQuiz: DailyQuiz = {
  id: `quiz-${today}`,
  date: today,
  bonusCategory: "History",
  questions: [
    {
      id: "q1",
      type: "multiple-choice",
      category: "Geography",
      questionText: "What is the capital city of Australia?",
      options: ["Sydney", "Melbourne", "Canberra", "Perth"],
      correctAnswerIndex: 2,
      points: 2,
    },
    {
      id: "q2",
      type: "multiple-choice",
      category: "Science",
      questionText: "What is the chemical symbol for gold?",
      options: ["Go", "Gd", "Au", "Ag"],
      correctAnswerIndex: 2,
      points: 2,
    },
    {
      id: "q3",
      type: "multiple-choice",
      category: "Movies/TV",
      questionText: "Which film won the Academy Award for Best Picture in 2020?",
      options: ["1917", "Joker", "Parasite", "Once Upon a Time in Hollywood"],
      correctAnswerIndex: 2,
      points: 2,
    },
    {
      id: "q4",
      type: "multiple-choice",
      category: "Music",
      questionText: "Which artist released the album 'Thriller' in 1982?",
      options: ["Prince", "Michael Jackson", "Madonna", "Whitney Houston"],
      correctAnswerIndex: 1,
      points: 2,
    },
    {
      id: "q5",
      type: "multiple-choice",
      category: "Sports",
      questionText: "In which sport would you perform a 'slam dunk'?",
      options: ["Volleyball", "Tennis", "Basketball", "Baseball"],
      correctAnswerIndex: 2,
      points: 2,
    },
    {
      id: "q6",
      type: "numeric",
      category: "History",
      questionText: "In what year did World War II end?",
      correctAnswer: 1945,
      exactTolerance: 0,        // Exact = 4 points
      veryCloseTolerance: 1,    // Within 1 year = 3 points
      moderateCloseTolerance: 3, // Within 3 years = 2 points
      points: 4,
    },
  ],
};

// ============================================
// SAMPLE QUIZ QUESTIONS FOR ADMIN
// ============================================

export const sampleQuestions: DailyQuiz["questions"] = [
  // Geography
  {
    id: "geo-1",
    type: "multiple-choice",
    category: "Geography",
    questionText: "Which river flows through Paris?",
    options: ["Thames", "Danube", "Seine", "Rhine"],
    correctAnswerIndex: 2,
    points: 2,
  },
  {
    id: "geo-2",
    type: "numeric",
    category: "Geography",
    questionText: "How many countries are there in Africa?",
    correctAnswer: 54,
    exactTolerance: 0,
    veryCloseTolerance: 2,
    moderateCloseTolerance: 5,
    points: 4,
  },
  // Science
  {
    id: "sci-1",
    type: "multiple-choice",
    category: "Science",
    questionText: "What is the largest planet in our solar system?",
    options: ["Saturn", "Neptune", "Jupiter", "Uranus"],
    correctAnswerIndex: 2,
    points: 2,
  },
  {
    id: "sci-2",
    type: "numeric",
    category: "Science",
    questionText: "At what temperature (in Celsius) does water boil at sea level?",
    correctAnswer: 100,
    exactTolerance: 0,
    veryCloseTolerance: 1,
    moderateCloseTolerance: 5,
    points: 4,
  },
  // Movies/TV
  {
    id: "mov-1",
    type: "multiple-choice",
    category: "Movies/TV",
    questionText: "Who directed the movie 'Inception'?",
    options: ["Steven Spielberg", "Christopher Nolan", "James Cameron", "Martin Scorsese"],
    correctAnswerIndex: 1,
    points: 2,
  },
  // Music
  {
    id: "mus-1",
    type: "multiple-choice",
    category: "Music",
    questionText: "Which band performed 'Bohemian Rhapsody'?",
    options: ["The Beatles", "Led Zeppelin", "Queen", "Pink Floyd"],
    correctAnswerIndex: 2,
    points: 2,
  },
  // Sports
  {
    id: "spo-1",
    type: "numeric",
    category: "Sports",
    questionText: "How many players are on a standard soccer team on the field?",
    correctAnswer: 11,
    exactTolerance: 0,
    veryCloseTolerance: 0,
    moderateCloseTolerance: 1,
    points: 4,
  },
  // History
  {
    id: "his-1",
    type: "multiple-choice",
    category: "History",
    questionText: "Who was the first President of the United States?",
    options: ["Thomas Jefferson", "John Adams", "George Washington", "Benjamin Franklin"],
    correctAnswerIndex: 2,
    points: 2,
  },
];

// ============================================
// MOCK LEADERBOARD DATA
// ============================================

export const mockTodayLeaderboard: LeaderboardEntry[] = [
  { rank: 1, oduzerId: "user-4", username: "factfinder", displayName: "Taylor Brown", score: 14, totalResponseTimeMs: 32500, streak: 23, movement: "same" },
  { rank: 2, oduzerId: "user-1", username: "triviamaster", displayName: "Alex Chen", score: 12, totalResponseTimeMs: 28900, streak: 12, movement: "up" },
  { rank: 3, oduzerId: "user-2", username: "quizwhiz", displayName: "Jordan Smith", score: 12, totalResponseTimeMs: 31200, streak: 8, movement: "down" },
  { rank: 4, oduzerId: "user-5", username: "knowitall", displayName: "Casey Davis", score: 10, totalResponseTimeMs: 35600, streak: 5, movement: "up" },
  { rank: 5, oduzerId: "current-user", username: "player1", displayName: "You", score: 8, totalResponseTimeMs: 42100, streak: 3, movement: "new" },
  { rank: 6, oduzerId: "user-3", username: "brainiac", displayName: "Sam Williams", score: 6, totalResponseTimeMs: 48200, streak: 0, movement: "down" },
].map(entry => ({ ...entry, oduzerId: entry.oduzerId, userId: entry.oduzerId }));

export const mockWeekLeaderboard: LeaderboardEntry[] = [
  { rank: 1, userId: "user-4", username: "factfinder", displayName: "Taylor Brown", score: 92, totalResponseTimeMs: 245000, streak: 23, movement: "same" },
  { rank: 2, userId: "user-1", username: "triviamaster", displayName: "Alex Chen", score: 88, totalResponseTimeMs: 198000, streak: 12, movement: "up" },
  { rank: 3, userId: "user-2", username: "quizwhiz", displayName: "Jordan Smith", score: 84, totalResponseTimeMs: 212000, streak: 8, movement: "same" },
  { rank: 4, userId: "current-user", username: "player1", displayName: "You", score: 76, totalResponseTimeMs: 289000, streak: 3, movement: "up" },
  { rank: 5, userId: "user-5", username: "knowitall", displayName: "Casey Davis", score: 72, totalResponseTimeMs: 301000, streak: 5, movement: "down" },
  { rank: 6, userId: "user-3", username: "brainiac", displayName: "Sam Williams", score: 64, totalResponseTimeMs: 356000, streak: 0, movement: "down" },
];

export const mockAllTimeLeaderboard: LeaderboardEntry[] = [
  { rank: 1, userId: "user-4", username: "factfinder", displayName: "Taylor Brown", score: 5120, totalResponseTimeMs: 1560000, streak: 23, movement: "same" },
  { rank: 2, userId: "user-1", username: "triviamaster", displayName: "Alex Chen", score: 4250, totalResponseTimeMs: 1250000, streak: 12, movement: "same" },
  { rank: 3, userId: "user-2", username: "quizwhiz", displayName: "Jordan Smith", score: 3890, totalResponseTimeMs: 1180000, streak: 8, movement: "same" },
  { rank: 4, userId: "user-3", username: "brainiac", displayName: "Sam Williams", score: 3650, totalResponseTimeMs: 1420000, streak: 0, movement: "same" },
  { rank: 5, userId: "user-5", username: "knowitall", displayName: "Casey Davis", score: 2980, totalResponseTimeMs: 980000, streak: 5, movement: "up" },
  { rank: 6, userId: "current-user", username: "player1", displayName: "You", score: 1850, totalResponseTimeMs: 620000, streak: 3, movement: "up" },
];

// ============================================
// MOCK FRIENDS DATA
// ============================================

export const mockFriendships: Friendship[] = [
  { id: "f1", user1Id: "current-user", user2Id: "user-1", createdAt: new Date("2024-06-01") },
  { id: "f2", user1Id: "current-user", user2Id: "user-2", createdAt: new Date("2024-06-15") },
  { id: "f3", user1Id: "current-user", user2Id: "user-5", createdAt: new Date("2024-07-01") },
];

export const mockFriendRequests: FriendRequest[] = [
  { id: "fr1", fromUserId: "user-3", toUserId: "current-user", status: "pending", createdAt: new Date("2024-07-20") },
  { id: "fr2", fromUserId: "user-4", toUserId: "current-user", status: "pending", createdAt: new Date("2024-07-22") },
];

// ============================================
// HELPER FUNCTIONS
// ============================================

export function getUserById(id: string): User | undefined {
  return mockUsers.find((u) => u.id === id);
}

export function getCurrentUser(): User {
  return mockUsers.find((u) => u.id === "current-user")!;
}

export function getFriends(userId: string): User[] {
  const friendIds = mockFriendships
    .filter((f) => f.user1Id === userId || f.user2Id === userId)
    .map((f) => (f.user1Id === userId ? f.user2Id : f.user1Id));
  
  return mockUsers.filter((u) => friendIds.includes(u.id));
}

export function getPendingFriendRequests(userId: string): (FriendRequest & { fromUser: User })[] {
  return mockFriendRequests
    .filter((fr) => fr.toUserId === userId && fr.status === "pending")
    .map((fr) => ({
      ...fr,
      fromUser: getUserById(fr.fromUserId)!,
    }));
}

export function getFriendsLeaderboard(userId: string, period: string): LeaderboardEntry[] {
  const friends = getFriends(userId);
  const friendIds = [...friends.map((f) => f.id), userId];
  
  const baseLeaderboard = period === "today" 
    ? mockTodayLeaderboard 
    : period === "week" 
    ? mockWeekLeaderboard 
    : mockAllTimeLeaderboard;
  
  return baseLeaderboard
    .filter((e) => friendIds.includes(e.userId))
    .map((e, i) => ({ ...e, rank: i + 1 }));
}
