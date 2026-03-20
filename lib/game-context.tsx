"use client";

import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { Question, QuestionAnswer, NumericBonusQuestion } from "./types";
import { todaysQuiz } from "./mock-data";
import { scoreMultipleChoice, scoreNumericBonus, calculateQuizScore } from "./scoring";

interface GameContextType {
  // Quiz state
  quiz: typeof todaysQuiz;
  currentQuestionIndex: number;
  answers: QuestionAnswer[];
  isQuizComplete: boolean;
  hasPlayedToday: boolean;
  
  // Timer state
  timeRemaining: number;
  isTimerRunning: boolean;
  
  // Actions
  startQuiz: () => void;
  submitAnswer: (answer: number | string, responseTimeMs: number) => void;
  skipQuestion: () => void;
  nextQuestion: () => void;
  resetQuiz: () => void;
  setTimeRemaining: (time: number) => void;
  setIsTimerRunning: (running: boolean) => void;
  
  // Results
  getResults: () => {
    totalScore: number;
    correctCount: number;
    totalResponseTimeMs: number;
    bonusPointsEarned: number;
  };
  
  // Current question helpers
  getCurrentQuestion: () => Question | undefined;
  isLastQuestion: () => boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const TIME_PER_QUESTION = 10; // seconds

export function GameProvider({ children }: { children: ReactNode }) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(-1); // -1 = not started
  const [answers, setAnswers] = useState<QuestionAnswer[]>([]);
  const [isQuizComplete, setIsQuizComplete] = useState(false);
  const [hasPlayedToday, setHasPlayedToday] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(TIME_PER_QUESTION);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const getCurrentQuestion = useCallback((): Question | undefined => {
    if (currentQuestionIndex < 0 || currentQuestionIndex >= todaysQuiz.questions.length) {
      return undefined;
    }
    return todaysQuiz.questions[currentQuestionIndex];
  }, [currentQuestionIndex]);

  const isLastQuestion = useCallback((): boolean => {
    return currentQuestionIndex === todaysQuiz.questions.length - 1;
  }, [currentQuestionIndex]);

  const startQuiz = useCallback(() => {
    setCurrentQuestionIndex(0);
    setAnswers([]);
    setIsQuizComplete(false);
    setTimeRemaining(TIME_PER_QUESTION);
    setIsTimerRunning(true);
  }, []);

  const submitAnswer = useCallback((answer: number | string, responseTimeMs: number) => {
    const question = todaysQuiz.questions[currentQuestionIndex];
    if (!question) return;

    let isCorrect = false;
    let pointsEarned = 0;

    if (question.type === "multiple-choice") {
      const result = scoreMultipleChoice(
        answer as number,
        question.correctAnswerIndex,
        question.points
      );
      isCorrect = result.isCorrect;
      pointsEarned = result.pointsEarned;
    } else {
      const result = scoreNumericBonus(answer as number, question as NumericBonusQuestion);
      isCorrect = result.isCorrect;
      pointsEarned = result.pointsEarned;
    }

    const questionAnswer: QuestionAnswer = {
      questionId: question.id,
      answer,
      responseTimeMs,
      isCorrect,
      pointsEarned,
    };

    setAnswers((prev) => [...prev, questionAnswer]);
    setIsTimerRunning(false);
  }, [currentQuestionIndex]);

  const skipQuestion = useCallback(() => {
    const question = todaysQuiz.questions[currentQuestionIndex];
    if (!question) return;

    const questionAnswer: QuestionAnswer = {
      questionId: question.id,
      answer: -1,
      responseTimeMs: TIME_PER_QUESTION * 1000,
      isCorrect: false,
      pointsEarned: 0,
    };

    setAnswers((prev) => [...prev, questionAnswer]);
    setIsTimerRunning(false);
  }, [currentQuestionIndex]);

  const nextQuestion = useCallback(() => {
    if (currentQuestionIndex >= todaysQuiz.questions.length - 1) {
      setIsQuizComplete(true);
      setHasPlayedToday(true);
      setIsTimerRunning(false);
    } else {
      setCurrentQuestionIndex((prev) => prev + 1);
      setTimeRemaining(TIME_PER_QUESTION);
      setIsTimerRunning(true);
    }
  }, [currentQuestionIndex]);

  const resetQuiz = useCallback(() => {
    setCurrentQuestionIndex(-1);
    setAnswers([]);
    setIsQuizComplete(false);
    setTimeRemaining(TIME_PER_QUESTION);
    setIsTimerRunning(false);
    // Note: In production, hasPlayedToday would be checked against the server
  }, []);

  const getResults = useCallback(() => {
    return calculateQuizScore(answers);
  }, [answers]);

  return (
    <GameContext.Provider
      value={{
        quiz: todaysQuiz,
        currentQuestionIndex,
        answers,
        isQuizComplete,
        hasPlayedToday,
        timeRemaining,
        isTimerRunning,
        startQuiz,
        submitAnswer,
        skipQuestion,
        nextQuestion,
        resetQuiz,
        setTimeRemaining,
        setIsTimerRunning,
        getResults,
        getCurrentQuestion,
        isLastQuestion,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error("useGame must be used within a GameProvider");
  }
  return context;
}
