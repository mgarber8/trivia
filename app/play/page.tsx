"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useGame } from "@/lib/game-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CountdownTimer } from "@/components/quiz/countdown-timer";
import { QuestionCard } from "@/components/quiz/question-card";
import { Play, Zap, ArrowRight, Clock, Target, Trophy, X } from "lucide-react";
import Link from "next/link";

const TIME_PER_QUESTION = 10;

export default function PlayPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const {
    quiz,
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
    setTimeRemaining,
    setIsTimerRunning,
    getCurrentQuestion,
    getResults,
  } = useGame();

  const [questionStartTime, setQuestionStartTime] = useState<number>(Date.now());
  const [showFeedback, setShowFeedback] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
    }
  }, [isAuthenticated, router]);

  const currentQuestion = getCurrentQuestion();
  const currentAnswer = answers[currentQuestionIndex];
  const isAnswered = !!currentAnswer;

  // Reset state when moving to a new question
  useEffect(() => {
    setShowFeedback(false);
    setSelectedAnswer(null);
    setQuestionStartTime(Date.now());
  }, [currentQuestionIndex]);

  const handleAnswerSubmit = useCallback(
    (answer: number | string) => {
      if (isAnswered) return;
      
      const responseTimeMs = Date.now() - questionStartTime;
      setSelectedAnswer(answer);
      submitAnswer(answer, responseTimeMs);
      setShowFeedback(true);
    },
    [isAnswered, questionStartTime, submitAnswer]
  );

  const handleTimeUp = useCallback(() => {
    if (!isAnswered) {
      skipQuestion();
      setShowFeedback(true);
    }
  }, [isAnswered, skipQuestion]);

  const handleNext = useCallback(() => {
    if (isQuizComplete) {
      router.push("/results");
    } else {
      nextQuestion();
    }
  }, [isQuizComplete, nextQuestion, router]);

  const handleTimerTick = useCallback((newTime: number) => {
    setTimeRemaining(newTime);
  }, [setTimeRemaining]);

  // Redirect to results if quiz is complete
  useEffect(() => {
    if (isQuizComplete) {
      router.push("/results");
    }
  }, [isQuizComplete, router]);

  if (!user) {
    return null;
  }

  // Pre-quiz screen
  if (currentQuestionIndex === -1) {
    return (
      <main className="min-h-screen bg-background flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border">
          <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <Zap className="w-5 h-5 text-primary" />
              </div>
              <span className="font-semibold">Daily Trivia</span>
            </Link>
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <X className="w-5 h-5" />
              </Button>
            </Link>
          </div>
        </header>

        <div className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="max-w-sm w-full space-y-8 text-center">
            {hasPlayedToday ? (
              <>
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                  <Trophy className="w-10 h-10 text-primary" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold">Already Played!</h1>
                  <p className="text-muted-foreground">
                    You've completed today's quiz. Come back tomorrow for a new challenge!
                  </p>
                </div>
                <div className="space-y-3">
                  <Link href="/results" className="block">
                    <Button className="w-full h-12">View Today's Results</Button>
                  </Link>
                  <Link href="/leaderboard" className="block">
                    <Button variant="outline" className="w-full h-12">
                      Check Leaderboard
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                  <Play className="w-10 h-10 text-primary ml-1" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-2xl font-bold">Ready to Play?</h1>
                  <p className="text-muted-foreground">
                    {new Date().toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>

                {/* Quiz Info Cards */}
                <div className="grid grid-cols-3 gap-3">
                  <Card className="border-border/50">
                    <CardContent className="p-3 text-center">
                      <Target className="w-5 h-5 text-primary mx-auto mb-1" />
                      <p className="text-lg font-bold">6</p>
                      <p className="text-xs text-muted-foreground">Questions</p>
                    </CardContent>
                  </Card>
                  <Card className="border-border/50">
                    <CardContent className="p-3 text-center">
                      <Clock className="w-5 h-5 text-primary mx-auto mb-1" />
                      <p className="text-lg font-bold">10s</p>
                      <p className="text-xs text-muted-foreground">Per Question</p>
                    </CardContent>
                  </Card>
                  <Card className="border-border/50">
                    <CardContent className="p-3 text-center">
                      <Trophy className="w-5 h-5 text-primary mx-auto mb-1" />
                      <p className="text-lg font-bold">14</p>
                      <p className="text-xs text-muted-foreground">Max Points</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                  <p>5 multiple choice questions (2 pts each)</p>
                  <p>1 bonus numeric question (up to 4 pts)</p>
                  <p className="text-primary">Ties broken by total response time</p>
                </div>

                <Button
                  size="lg"
                  className="w-full h-14 text-lg"
                  onClick={startQuiz}
                >
                  Start Quiz
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </>
            )}
          </div>
        </div>
      </main>
    );
  }

  // Quiz in progress
  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Header with Timer */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-sm font-medium">Question {currentQuestionIndex + 1}/6</p>
              <p className="text-xs text-muted-foreground">
                {currentQuestion?.category}
              </p>
            </div>
          </div>
          <CountdownTimer
            timeRemaining={timeRemaining}
            maxTime={TIME_PER_QUESTION}
            isRunning={isTimerRunning && !isAnswered}
            onTick={handleTimerTick}
            onComplete={handleTimeUp}
          />
        </div>
      </header>

      {/* Question Content */}
      <div className="flex-1 max-w-lg mx-auto w-full px-4 py-6">
        {currentQuestion && (
          <QuestionCard
            question={currentQuestion}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={6}
            isAnswered={isAnswered}
            selectedAnswer={selectedAnswer}
            onSubmit={handleAnswerSubmit}
            showFeedback={showFeedback}
          />
        )}
      </div>

      {/* Next Button (shown after answering) */}
      {showFeedback && (
        <div className="sticky bottom-0 bg-background/80 backdrop-blur border-t border-border p-4">
          <div className="max-w-lg mx-auto">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {currentAnswer?.isCorrect ? (
                  <span className="text-green-400 font-medium">Correct!</span>
                ) : currentAnswer?.pointsEarned && currentAnswer.pointsEarned > 0 ? (
                  <span className="text-yellow-400 font-medium">
                    Close! +{currentAnswer.pointsEarned} pts
                  </span>
                ) : (
                  <span className="text-destructive font-medium">
                    {currentAnswer?.answer === -1 ? "Time's up!" : "Incorrect"}
                  </span>
                )}
              </div>
              <span className="text-sm text-muted-foreground">
                +{currentAnswer?.pointsEarned || 0} points
              </span>
            </div>
            <Button className="w-full h-12" onClick={handleNext}>
              {currentQuestionIndex >= 5 ? "See Results" : "Next Question"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
