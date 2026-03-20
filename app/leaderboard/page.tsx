"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trophy,
  Flame,
  Users,
  Globe,
  ChevronUp,
  ChevronDown,
  Minus,
  Sparkles,
  Zap,
  User,
  Clock,
} from "lucide-react";
import {
  mockTodayLeaderboard,
  mockWeekLeaderboard,
  mockAllTimeLeaderboard,
  getFriendsLeaderboard,
} from "@/lib/mock-data";
import { formatTime } from "@/lib/scoring";
import type { LeaderboardEntry, LeaderboardPeriod } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function LeaderboardPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [scope, setScope] = useState<"global" | "friends">("global");
  const [period, setPeriod] = useState<LeaderboardPeriod>("today");

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
    }
  }, [isAuthenticated, router]);

  if (!user) return null;

  const getLeaderboard = (): LeaderboardEntry[] => {
    if (scope === "friends") {
      return getFriendsLeaderboard(user.id, period);
    }

    switch (period) {
      case "today":
        return mockTodayLeaderboard;
      case "week":
        return mockWeekLeaderboard;
      case "allTime":
        return mockAllTimeLeaderboard;
      default:
        return mockTodayLeaderboard;
    }
  };

  const leaderboard = getLeaderboard();
  const userEntry = leaderboard.find((e) => e.userId === user.id);
  const userRank = userEntry?.rank;

  const getMovementIcon = (movement?: LeaderboardEntry["movement"]) => {
    switch (movement) {
      case "up":
        return <ChevronUp className="w-4 h-4 text-green-400" />;
      case "down":
        return <ChevronDown className="w-4 h-4 text-destructive" />;
      case "new":
        return <Sparkles className="w-4 h-4 text-primary" />;
      default:
        return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getRankStyle = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-yellow-500/20 text-yellow-500 border-yellow-500/30";
      case 2:
        return "bg-gray-400/20 text-gray-400 border-gray-400/30";
      case 3:
        return "bg-amber-600/20 text-amber-600 border-amber-600/30";
      default:
        return "bg-secondary text-muted-foreground border-border";
    }
  };

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-primary" />
            </div>
            <span className="font-semibold">Leaderboard</span>
          </div>
          {userRank && (
            <Badge variant="secondary" className="gap-1">
              Your Rank: #{userRank}
            </Badge>
          )}
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Scope Toggle */}
        <div className="flex gap-2 p-1 bg-secondary rounded-lg">
          <Button
            variant={scope === "global" ? "default" : "ghost"}
            size="sm"
            className="flex-1 gap-2"
            onClick={() => setScope("global")}
          >
            <Globe className="w-4 h-4" />
            Global
          </Button>
          <Button
            variant={scope === "friends" ? "default" : "ghost"}
            size="sm"
            className="flex-1 gap-2"
            onClick={() => setScope("friends")}
          >
            <Users className="w-4 h-4" />
            Friends
          </Button>
        </div>

        {/* Period Tabs */}
        <Tabs value={period} onValueChange={(v) => setPeriod(v as LeaderboardPeriod)}>
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="today">Today</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
            <TabsTrigger value="allTime">All Time</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Top 3 Podium */}
        {leaderboard.length >= 3 && (
          <div className="flex items-end justify-center gap-2 py-4">
            {/* 2nd Place */}
            <div className="flex flex-col items-center">
              <Avatar className="w-14 h-14 border-2 border-gray-400">
                <AvatarFallback className="bg-gray-400/20 text-gray-400">
                  {leaderboard[1]?.displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="w-16 h-20 mt-2 rounded-t-lg bg-gray-400/20 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-400">2</span>
              </div>
              <p className="text-xs font-medium mt-1 truncate max-w-[70px]">
                {leaderboard[1]?.displayName}
              </p>
              <p className="text-xs text-muted-foreground">
                {leaderboard[1]?.score} pts
              </p>
            </div>

            {/* 1st Place */}
            <div className="flex flex-col items-center -mt-4">
              <div className="relative">
                <Avatar className="w-16 h-16 border-2 border-yellow-500">
                  <AvatarFallback className="bg-yellow-500/20 text-yellow-500">
                    {leaderboard[0]?.displayName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Trophy className="w-6 h-6 text-yellow-500" />
                </div>
              </div>
              <div className="w-20 h-28 mt-2 rounded-t-lg bg-yellow-500/20 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-yellow-500">1</span>
              </div>
              <p className="text-sm font-medium mt-1 truncate max-w-[80px]">
                {leaderboard[0]?.displayName}
              </p>
              <p className="text-xs text-muted-foreground">
                {leaderboard[0]?.score} pts
              </p>
            </div>

            {/* 3rd Place */}
            <div className="flex flex-col items-center">
              <Avatar className="w-14 h-14 border-2 border-amber-600">
                <AvatarFallback className="bg-amber-600/20 text-amber-600">
                  {leaderboard[2]?.displayName.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="w-16 h-16 mt-2 rounded-t-lg bg-amber-600/20 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-amber-600">3</span>
              </div>
              <p className="text-xs font-medium mt-1 truncate max-w-[70px]">
                {leaderboard[2]?.displayName}
              </p>
              <p className="text-xs text-muted-foreground">
                {leaderboard[2]?.score} pts
              </p>
            </div>
          </div>
        )}

        {/* Full Leaderboard */}
        <Card className="border-border/50">
          <CardContent className="p-0">
            <div className="divide-y divide-border">
              {leaderboard.map((entry) => {
                const isCurrentUser = entry.userId === user.id;

                return (
                  <div
                    key={entry.userId}
                    className={cn(
                      "flex items-center gap-3 p-4",
                      isCurrentUser && "bg-primary/5"
                    )}
                  >
                    {/* Rank */}
                    <div
                      className={cn(
                        "w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold border",
                        getRankStyle(entry.rank)
                      )}
                    >
                      {entry.rank}
                    </div>

                    {/* Movement */}
                    <div className="w-5">{getMovementIcon(entry.movement)}</div>

                    {/* Avatar */}
                    <Avatar className="w-10 h-10">
                      <AvatarFallback
                        className={cn(
                          "bg-secondary",
                          isCurrentUser && "bg-primary/20 text-primary"
                        )}
                      >
                        {entry.displayName.charAt(0)}
                      </AvatarFallback>
                    </Avatar>

                    {/* Name */}
                    <div className="flex-1 min-w-0">
                      <p
                        className={cn(
                          "text-sm font-medium truncate",
                          isCurrentUser && "text-primary"
                        )}
                      >
                        {entry.displayName}
                        {isCurrentUser && " (You)"}
                      </p>
                      <p className="text-xs text-muted-foreground">@{entry.username}</p>
                    </div>

                    {/* Streak Badge */}
                    {entry.streak && entry.streak > 0 && (
                      <Badge variant="secondary" className="gap-1 shrink-0">
                        <Flame className="w-3 h-3 text-orange-400" />
                        {entry.streak}
                      </Badge>
                    )}

                    {/* Score & Time */}
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold">{entry.score}</p>
                      <p className="text-xs text-muted-foreground flex items-center gap-1 justify-end">
                        <Clock className="w-3 h-3" />
                        {formatTime(entry.totalResponseTimeMs)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Empty State for Friends */}
        {scope === "friends" && leaderboard.length === 0 && (
          <Card className="border-border/50">
            <CardContent className="p-8 text-center">
              <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">No friends yet</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Add friends to see how you compare!
              </p>
              <Link href="/friends">
                <Button>Find Friends</Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Scoring Info */}
        <Card className="border-border/50 bg-secondary/30">
          <CardContent className="p-4">
            <h3 className="text-sm font-semibold mb-2">How Scoring Works</h3>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>- Accuracy is the primary score (up to 14 points)</li>
              <li>- 5 multiple choice questions (2 pts each)</li>
              <li>- 1 bonus numeric question (0-4 pts based on closeness)</li>
              <li>- Ties are broken by total response time</li>
            </ul>
          </CardContent>
        </Card>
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
          <Link href="/leaderboard" className="flex flex-col items-center gap-1 text-primary">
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
          <Link
            href="/profile"
            className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <User className="w-5 h-5" />
            <span className="text-xs">Profile</span>
          </Link>
        </div>
      </nav>
    </main>
  );
}
