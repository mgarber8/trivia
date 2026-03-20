"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useGame } from "@/lib/game-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Flame,
  Clock,
  Target,
  Share2,
  Users,
  BarChart3,
  Check,
  X,
  Zap,
  ChevronRight,
  Home,
} from "lucide-react";
import { formatTime, getScorePercentage, getMaxPossibleScore } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export default function ResultsPage() {
  const router = useRouter();
  const { user, isAuthenticated, updateUser } = useAuth();
  const { quiz, answers, isQuizComplete, getResults, resetQuiz } = useGame();
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }
  }, [isAuthenticated, router]);

  const results = getResults();
  const scorePercentage = getScorePercentage(results.totalScore);
  const maxScore = getMaxPossibleScore();

  // Determine performance tier
  const getTier = () => {
    if (scorePercentage >= 90) return { label: "Perfect!", color: "text-yellow-400", bg: "bg-yellow-400/10" };
    if (scorePercentage >= 70) return { label: "Great!", color: "text-green-400", bg: "bg-green-400/10" };
    if (scorePercentage >= 50) return { label: "Good", color: "text-primary", bg: "bg-primary/10" };
    return { label: "Keep Practicing", color: "text-muted-foreground", bg: "bg-muted" };
  };
  const tier = getTier();

  // Show confetti for perfect score
  useEffect(() => {
    if (scorePercentage >= 90) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [scorePercentage]);

  const handleShare = async () => {
    const today = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const shareText = `Daily Trivia ${today}
Score: ${results.totalScore}/${maxScore}
${results.correctCount}/6 correct
Time: ${formatTime(results.totalResponseTimeMs)}

Play at dailytrivia.app`;

    if (navigator.share) {
      try {
        await navigator.share({ text: shareText });
      } catch {
        // User cancelled or error
      }
    } else {
      await navigator.clipboard.writeText(shareText);
      toast.success("Results copied to clipboard!");
    }
  };

  if (!user || !isQuizComplete) {
    // Show a summary even if they navigate directly (with mock data)
    if (!user) return null;
    
    return (
      <main className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">No Results Yet</h1>
          <p className="text-muted-foreground">Complete today's quiz to see your results.</p>
          <Link href="/play">
            <Button>Play Now</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* Confetti Effect */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {[...Array(50)].map((_, i) => (
            <div
              key={i}
              className="absolute w-3 h-3 animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                backgroundColor: ["#10b981", "#f59e0b", "#3b82f6", "#ef4444"][
                  Math.floor(Math.random() * 4)
                ],
              }}
            />
          ))}
        </div>
      )}

      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/80 backdrop-blur border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <span className="font-semibold">Daily Trivia</span>
          </Link>
          <Link href="/dashboard">
            <Button variant="ghost" size="icon">
              <Home className="w-5 h-5" />
            </Button>
          </Link>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Score Card */}
        <Card className={cn("border-2", tier.bg, tier.color.replace("text-", "border-"))}>
          <CardContent className="p-6 text-center space-y-4">
            <Badge className={cn(tier.bg, tier.color, "border-0 text-sm")}>
              {tier.label}
            </Badge>
            
            <div className="space-y-2">
              <p className="text-6xl font-bold tracking-tight">
                {results.totalScore}
                <span className="text-2xl text-muted-foreground font-normal">/{maxScore}</span>
              </p>
              <p className="text-muted-foreground">points earned</p>
            </div>

            <Progress value={scorePercentage} className="h-3" />

            <div className="grid grid-cols-3 gap-4 pt-2">
              <div>
                <p className="text-2xl font-bold">{results.correctCount}/6</p>
                <p className="text-xs text-muted-foreground">Correct</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{results.bonusPointsEarned}/4</p>
                <p className="text-xs text-muted-foreground">Bonus</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{formatTime(results.totalResponseTimeMs)}</p>
                <p className="text-xs text-muted-foreground">Total Time</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Streak Update */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Flame className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">
                    {user.currentStreak + 1} day streak!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Keep playing daily to build your streak
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Question Breakdown */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Question Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-2">
              {quiz.questions.map((question, index) => {
                const answer = answers[index];
                const isCorrect = answer?.isCorrect;
                const points = answer?.pointsEarned || 0;
                const isBonus = question.type === "numeric";

                return (
                  <div
                    key={question.id}
                    className={cn(
                      "flex items-center gap-3 p-3 rounded-lg",
                      isCorrect ? "bg-green-500/10" : points > 0 ? "bg-yellow-500/10" : "bg-destructive/10"
                    )}
                  >
                    <div
                      className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                        isCorrect
                          ? "bg-green-500 text-green-950"
                          : points > 0
                          ? "bg-yellow-500 text-yellow-950"
                          : "bg-destructive text-destructive-foreground"
                      )}
                    >
                      {isCorrect ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {isBonus && (
                          <Badge variant="secondary" className="mr-2 text-xs">
                            Bonus
                          </Badge>
                        )}
                        {question.category}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {question.questionText}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-semibold">+{points}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatTime(answer?.responseTimeMs || 0)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="h-12"
            onClick={handleShare}
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share
          </Button>
          <Link href="/leaderboard" className="block">
            <Button className="w-full h-12">
              <Trophy className="w-4 h-4 mr-2" />
              Leaderboard
            </Button>
          </Link>
        </div>

        {/* Quick Links */}
        <div className="space-y-2">
          <Link href="/friends">
            <Card className="border-border/50 hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">Challenge Friends</p>
                    <p className="text-sm text-muted-foreground">See how they did today</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
          <Link href="/profile">
            <Card className="border-border/50 hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">View Stats</p>
                    <p className="text-sm text-muted-foreground">Track your progress</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur border-t border-border p-4">
        <div className="max-w-lg mx-auto">
          <Link href="/dashboard">
            <Button variant="outline" className="w-full h-12">
              <Home className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>

      <style jsx>{`
        @keyframes confetti {
          0% {
            transform: translateY(-10vh) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
        .animate-confetti {
          animation: confetti 3s ease-out forwards;
        }
      `}</style>
    </main>
  );
}
