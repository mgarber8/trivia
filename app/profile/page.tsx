"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Flame,
  Users,
  Target,
  Clock,
  Calendar,
  Zap,
  User,
  Settings,
  LogOut,
  ChevronRight,
  Award,
  TrendingUp,
  BarChart3,
} from "lucide-react";
import { STREAK_BADGES } from "@/lib/types";
import { getAccuracyPercentage, formatTime } from "@/lib/scoring";
import { cn } from "@/lib/utils";
import { getFriends } from "@/lib/mock-data";

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, logout } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
    }
  }, [isAuthenticated, router]);

  if (!user) return null;

  const accuracy = getAccuracyPercentage(user.totalCorrectAnswers, user.totalQuestionsAnswered);
  const avgResponseTime =
    user.quizzesCompleted > 0
      ? Math.round(user.totalResponseTimeMs / (user.quizzesCompleted * 6))
      : 0;
  const friends = getFriends(user.id);

  // Calculate earned badges
  const earnedBadges = STREAK_BADGES.filter((b) => user.longestStreak >= b.minStreak);
  const nextBadge = STREAK_BADGES.find((b) => user.currentStreak < b.minStreak);
  const progressToNextBadge = nextBadge
    ? Math.min(100, (user.currentStreak / nextBadge.minStreak) * 100)
    : 100;

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const memberSince = new Date(user.createdAt).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <span className="font-semibold">Profile</span>
          </div>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Profile Card */}
        <Card className="border-border/50 overflow-hidden">
          <div className="h-24 bg-gradient-to-br from-primary/20 to-primary/5" />
          <CardContent className="pt-0 -mt-12">
            <div className="flex flex-col items-center text-center">
              <Avatar className="w-24 h-24 border-4 border-background">
                <AvatarFallback className="bg-primary text-primary-foreground text-3xl">
                  {user.displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <h1 className="text-xl font-bold mt-3">{user.displayName}</h1>
              <p className="text-muted-foreground">@{user.username}</p>
              <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {memberSince}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {friends.length} friends
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Streak & Badge Progress */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                  <Flame className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{user.currentStreak} days</p>
                  <p className="text-sm text-muted-foreground">Current Streak</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-lg font-semibold">{user.longestStreak}</p>
                <p className="text-xs text-muted-foreground">Best Streak</p>
              </div>
            </div>
            {nextBadge && (
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">
                    Progress to {nextBadge.name}
                  </span>
                  <span>
                    {user.currentStreak}/{nextBadge.minStreak} days
                  </span>
                </div>
                <Progress value={progressToNextBadge} className="h-2" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="border-border/50">
            <CardContent className="p-4">
              <Trophy className="w-5 h-5 text-primary mb-2" />
              <p className="text-2xl font-bold">
                {user.lifetimePoints.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Lifetime Points</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4">
              <BarChart3 className="w-5 h-5 text-primary mb-2" />
              <p className="text-2xl font-bold">{user.quizzesCompleted}</p>
              <p className="text-xs text-muted-foreground">Quizzes Played</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4">
              <Target className="w-5 h-5 text-primary mb-2" />
              <p className="text-2xl font-bold">{accuracy}%</p>
              <p className="text-xs text-muted-foreground">Accuracy</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4">
              <Clock className="w-5 h-5 text-primary mb-2" />
              <p className="text-2xl font-bold">{formatTime(avgResponseTime)}</p>
              <p className="text-xs text-muted-foreground">Avg Response</p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Stats */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Performance Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total Questions Answered
                </span>
                <span className="font-medium">
                  {user.totalQuestionsAnswered.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Correct Answers
                </span>
                <span className="font-medium">
                  {user.totalCorrectAnswers.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Points per Quiz (Avg)
                </span>
                <span className="font-medium">
                  {user.quizzesCompleted > 0
                    ? (user.lifetimePoints / user.quizzesCompleted).toFixed(1)
                    : "0"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Total Play Time
                </span>
                <span className="font-medium">
                  {formatTime(user.totalResponseTimeMs)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Badges */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="w-4 h-4" />
              Badges ({earnedBadges.length}/{STREAK_BADGES.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-5 gap-3">
              {STREAK_BADGES.map((badge) => {
                const earned = user.longestStreak >= badge.minStreak;
                return (
                  <div
                    key={badge.id}
                    className={cn(
                      "flex flex-col items-center gap-1 p-2 rounded-lg transition-colors",
                      earned ? "bg-primary/10" : "bg-secondary opacity-40"
                    )}
                    title={`${badge.name}: ${badge.description}`}
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center",
                        earned ? "bg-primary/20" : "bg-secondary"
                      )}
                    >
                      {badge.icon === "flame" && (
                        <Flame
                          className={cn(
                            "w-5 h-5",
                            earned ? "text-primary" : "text-muted-foreground"
                          )}
                        />
                      )}
                      {badge.icon === "fire" && (
                        <Flame
                          className={cn(
                            "w-5 h-5",
                            earned ? "text-orange-400" : "text-muted-foreground"
                          )}
                        />
                      )}
                      {badge.icon === "zap" && (
                        <Zap
                          className={cn(
                            "w-5 h-5",
                            earned ? "text-yellow-400" : "text-muted-foreground"
                          )}
                        />
                      )}
                      {badge.icon === "trophy" && (
                        <Trophy
                          className={cn(
                            "w-5 h-5",
                            earned ? "text-amber-400" : "text-muted-foreground"
                          )}
                        />
                      )}
                      {badge.icon === "crown" && (
                        <Award
                          className={cn(
                            "w-5 h-5",
                            earned ? "text-purple-400" : "text-muted-foreground"
                          )}
                        />
                      )}
                    </div>
                    <p className="text-[10px] text-center truncate w-full">
                      {badge.minStreak}d
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="space-y-2">
          <Link href="/admin">
            <Card className="border-border/50 hover:border-primary/50 transition-colors cursor-pointer">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center">
                    <Settings className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">Admin Panel</p>
                    <p className="text-sm text-muted-foreground">
                      Manage daily questions
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </CardContent>
            </Card>
          </Link>
          <Button
            variant="outline"
            className="w-full h-12 text-destructive hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur border-t border-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-around">
          <Link
            href="/dashboard"
            className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Zap className="w-5 h-5" />
            <span className="text-xs">Home</span>
          </Link>
          <Link
            href="/leaderboard"
            className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Trophy className="w-5 h-5" />
            <span className="text-xs">Ranks</span>
          </Link>
          <Link
            href="/friends"
            className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Users className="w-5 h-5" />
            <span className="text-xs">Friends</span>
          </Link>
          <Link href="/profile" className="flex flex-col items-center gap-1 text-primary">
            <User className="w-5 h-5" />
            <span className="text-xs">Profile</span>
          </Link>
        </div>
      </nav>
    </main>
  );
}
