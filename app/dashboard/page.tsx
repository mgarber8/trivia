"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useGame } from "@/lib/game-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Flame, 
  Trophy, 
  Users, 
  Play, 
  ChevronRight,
  Clock,
  Target,
  Zap,
  LogOut,
  User
} from "lucide-react";
import { STREAK_BADGES } from "@/lib/types";
import { mockTodayLeaderboard, getFriends, getPendingFriendRequests } from "@/lib/mock-data";
import { getAccuracyPercentage, formatTime } from "@/lib/scoring";

export default function DashboardPage() {
  const { user, isAuthenticated, logout } = useAuth();
  const { hasPlayedToday } = useGame();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
    }
  }, [isAuthenticated, router]);

  if (!user) {
    return null;
  }

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  const accuracy = getAccuracyPercentage(user.totalCorrectAnswers, user.totalQuestionsAnswered);
  const avgResponseTime = user.quizzesCompleted > 0 
    ? Math.round(user.totalResponseTimeMs / (user.quizzesCompleted * 6)) 
    : 0;
  
  const currentStreakBadge = STREAK_BADGES.filter(b => user.currentStreak >= b.minStreak).pop();
  const friends = getFriends(user.id);
  const pendingRequests = getPendingFriendRequests(user.id);
  const topLeaderboard = mockTodayLeaderboard.slice(0, 3);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <span className="font-semibold">Daily Trivia</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/profile">
              <Button variant="ghost" size="icon" className="rounded-full">
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-secondary text-sm">
                    {user.displayName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Welcome Section */}
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{today}</p>
          <h1 className="text-2xl font-bold">Hey, {user.displayName.split(" ")[0]}!</h1>
        </div>

        {/* Streak Card */}
        {user.currentStreak > 0 && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Flame className="w-7 h-7 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{user.currentStreak} day streak</p>
                    <p className="text-sm text-muted-foreground">
                      {currentStreakBadge ? currentStreakBadge.name : "Keep it going!"}
                    </p>
                  </div>
                </div>
                {currentStreakBadge && (
                  <Badge variant="secondary" className="bg-primary/20 text-primary border-0">
                    {currentStreakBadge.name}
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Streak Broken Warning */}
        {user.currentStreak === 0 && user.longestStreak > 0 && (
          <Card className="border-destructive/30 bg-destructive/5">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-destructive/20 flex items-center justify-center">
                  <Flame className="w-7 h-7 text-destructive" />
                </div>
                <div>
                  <p className="font-semibold text-destructive">Streak broken!</p>
                  <p className="text-sm text-muted-foreground">
                    Play today to start a new streak
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Play Button */}
        <Link href="/play">
          <Card className="group cursor-pointer hover:border-primary/50 transition-colors overflow-hidden">
            <CardContent className="p-0">
              <div className="flex items-center justify-between p-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Play className="w-7 h-7 text-primary-foreground ml-0.5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold">
                      {hasPlayedToday ? "Already Played" : "Today's Quiz"}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      {hasPlayedToday
                        ? "Come back tomorrow!"
                        : "6 questions • 10 sec each"}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-6 h-6 text-muted-foreground group-hover:text-foreground transition-colors" />
              </div>
              {!hasPlayedToday && (
                <div className="h-1 bg-primary/20">
                  <div className="h-full bg-primary w-0 group-hover:w-full transition-all duration-500" />
                </div>
              )}
            </CardContent>
          </Card>
        </Link>

        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-3">
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <Trophy className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-xl font-bold">{user.lifetimePoints.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Total Points</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <Target className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-xl font-bold">{accuracy}%</p>
              <p className="text-xs text-muted-foreground">Accuracy</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <Clock className="w-5 h-5 text-primary mx-auto mb-2" />
              <p className="text-xl font-bold">{formatTime(avgResponseTime)}</p>
              <p className="text-xs text-muted-foreground">Avg Time</p>
            </CardContent>
          </Card>
        </div>

        {/* Leaderboard Preview */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Today's Leaders</CardTitle>
              <Link href="/leaderboard">
                <Button variant="ghost" size="sm" className="text-primary -mr-2">
                  View All
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {topLeaderboard.map((entry, index) => (
                <div
                  key={entry.userId}
                  className={`flex items-center gap-3 p-2 rounded-lg ${
                    entry.userId === user.id ? "bg-primary/10" : ""
                  }`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? "bg-yellow-500/20 text-yellow-500" :
                    index === 1 ? "bg-gray-400/20 text-gray-400" :
                    "bg-amber-600/20 text-amber-600"
                  }`}>
                    {entry.rank}
                  </div>
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-secondary text-xs">
                      {entry.displayName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{entry.displayName}</p>
                    <p className="text-xs text-muted-foreground">@{entry.username}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">{entry.score}</p>
                    <p className="text-xs text-muted-foreground">pts</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Friends Section */}
        <Card className="border-border/50">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-base">Friends</CardTitle>
                {pendingRequests.length > 0 && (
                  <Badge variant="destructive" className="h-5 px-1.5">
                    {pendingRequests.length}
                  </Badge>
                )}
              </div>
              <Link href="/friends">
                <Button variant="ghost" size="sm" className="text-primary -mr-2">
                  Manage
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
            <CardDescription>
              {friends.length} friends • {pendingRequests.length} pending
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-0">
            {friends.length > 0 ? (
              <div className="flex -space-x-2">
                {friends.slice(0, 5).map((friend) => (
                  <Avatar key={friend.id} className="w-10 h-10 border-2 border-background">
                    <AvatarFallback className="bg-secondary text-sm">
                      {friend.displayName.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                ))}
                {friends.length > 5 && (
                  <div className="w-10 h-10 rounded-full bg-secondary border-2 border-background flex items-center justify-center">
                    <span className="text-xs font-medium">+{friends.length - 5}</span>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/friends">
                <Button variant="outline" className="w-full">
                  <Users className="w-4 h-4 mr-2" />
                  Find Friends
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur border-t border-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-around">
          <Link href="/dashboard" className="flex flex-col items-center gap-1 text-primary">
            <Zap className="w-5 h-5" />
            <span className="text-xs">Home</span>
          </Link>
          <Link href="/leaderboard" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
            <Trophy className="w-5 h-5" />
            <span className="text-xs">Ranks</span>
          </Link>
          <Link href="/friends" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors relative">
            <Users className="w-5 h-5" />
            <span className="text-xs">Friends</span>
            {pendingRequests.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-destructive rounded-full text-[10px] flex items-center justify-center text-destructive-foreground">
                {pendingRequests.length}
              </span>
            )}
          </Link>
          <Link href="/profile" className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors">
            <User className="w-5 h-5" />
            <span className="text-xs">Profile</span>
          </Link>
        </div>
      </nav>
    </main>
  );
}
