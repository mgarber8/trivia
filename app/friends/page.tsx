"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Trophy,
  Flame,
  Users,
  Search,
  UserPlus,
  UserCheck,
  UserX,
  Check,
  X,
  Zap,
  User,
  Clock,
} from "lucide-react";
import { getFriends, getPendingFriendRequests, mockUsers, getUserById } from "@/lib/mock-data";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { User as UserType } from "@/lib/types";

export default function FriendsPage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserType[]>([]);
  const [friends, setFriends] = useState<UserType[]>([]);
  const [pendingRequests, setPendingRequests] = useState<
    ReturnType<typeof getPendingFriendRequests>
  >([]);
  const [sentRequests, setSentRequests] = useState<string[]>([]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }

    if (user) {
      setFriends(getFriends(user.id));
      setPendingRequests(getPendingFriendRequests(user.id));
    }
  }, [isAuthenticated, router, user]);

  if (!user) return null;

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    const results = mockUsers.filter(
      (u) =>
        u.id !== user.id &&
        !friends.some((f) => f.id === u.id) &&
        (u.username.toLowerCase().includes(query.toLowerCase()) ||
          u.displayName.toLowerCase().includes(query.toLowerCase()))
    );
    setSearchResults(results);
  };

  const handleSendRequest = (toUserId: string) => {
    setSentRequests((prev) => [...prev, toUserId]);
    toast.success("Friend request sent!");
  };

  const handleAcceptRequest = (requestId: string, fromUserId: string) => {
    const fromUser = getUserById(fromUserId);
    if (fromUser) {
      setFriends((prev) => [...prev, fromUser]);
    }
    setPendingRequests((prev) => prev.filter((r) => r.id !== requestId));
    toast.success("Friend request accepted!");
  };

  const handleDeclineRequest = (requestId: string) => {
    setPendingRequests((prev) => prev.filter((r) => r.id !== requestId));
    toast("Request declined");
  };

  const handleRemoveFriend = (friendId: string) => {
    setFriends((prev) => prev.filter((f) => f.id !== friendId));
    toast("Friend removed");
  };

  return (
    <main className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur border-b border-border">
        <div className="max-w-lg mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <span className="font-semibold">Friends</span>
          </div>
          {pendingRequests.length > 0 && (
            <Badge variant="destructive">{pendingRequests.length} pending</Badge>
          )}
        </div>
      </header>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by username or name..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10 bg-input"
          />
        </div>

        {/* Search Results */}
        {searchResults.length > 0 && (
          <Card className="border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Search Results</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="divide-y divide-border">
                {searchResults.map((result) => {
                  const requestSent = sentRequests.includes(result.id);
                  const isPending = pendingRequests.some(
                    (r) => r.fromUserId === result.id
                  );

                  return (
                    <div
                      key={result.id}
                      className="flex items-center gap-3 py-3"
                    >
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-secondary">
                          {result.displayName.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {result.displayName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          @{result.username}
                        </p>
                      </div>
                      {requestSent ? (
                        <Badge variant="secondary">
                          <Clock className="w-3 h-3 mr-1" />
                          Sent
                        </Badge>
                      ) : isPending ? (
                        <Badge variant="secondary">Pending</Badge>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => handleSendRequest(result.id)}
                        >
                          <UserPlus className="w-4 h-4 mr-1" />
                          Add
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tabs */}
        <Tabs defaultValue="friends" className="w-full">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="friends" className="gap-2">
              <UserCheck className="w-4 h-4" />
              Friends ({friends.length})
            </TabsTrigger>
            <TabsTrigger value="requests" className="gap-2">
              <UserPlus className="w-4 h-4" />
              Requests
              {pendingRequests.length > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 px-1.5">
                  {pendingRequests.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* Friends Tab */}
          <TabsContent value="friends" className="mt-4">
            {friends.length > 0 ? (
              <Card className="border-border/50">
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {friends.map((friend) => (
                      <div
                        key={friend.id}
                        className="flex items-center gap-3 p-4"
                      >
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="bg-secondary">
                            {friend.displayName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {friend.displayName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            @{friend.username}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          {friend.currentStreak > 0 && (
                            <Badge variant="secondary" className="gap-1">
                              <Flame className="w-3 h-3 text-orange-400" />
                              {friend.currentStreak}
                            </Badge>
                          )}
                          <div className="text-right">
                            <p className="text-sm font-semibold">
                              {friend.lifetimePoints.toLocaleString()}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              points
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border/50">
                <CardContent className="p-8 text-center">
                  <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No friends yet</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Search for users above to add friends
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Requests Tab */}
          <TabsContent value="requests" className="mt-4">
            {pendingRequests.length > 0 ? (
              <Card className="border-border/50">
                <CardContent className="p-0">
                  <div className="divide-y divide-border">
                    {pendingRequests.map((request) => (
                      <div
                        key={request.id}
                        className="flex items-center gap-3 p-4"
                      >
                        <Avatar className="w-12 h-12">
                          <AvatarFallback className="bg-secondary">
                            {request.fromUser.displayName.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {request.fromUser.displayName}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            @{request.fromUser.username}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-9 w-9 p-0"
                            onClick={() => handleDeclineRequest(request.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            className="h-9 w-9 p-0"
                            onClick={() =>
                              handleAcceptRequest(request.id, request.fromUserId)
                            }
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-border/50">
                <CardContent className="p-8 text-center">
                  <UserPlus className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-semibold mb-2">No pending requests</h3>
                  <p className="text-sm text-muted-foreground">
                    Friend requests will appear here
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Quick Stats */}
        <Card className="border-border/50 bg-secondary/30">
          <CardContent className="p-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">{friends.length}</p>
                <p className="text-xs text-muted-foreground">Friends</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{pendingRequests.length}</p>
                <p className="text-xs text-muted-foreground">Pending</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{sentRequests.length}</p>
                <p className="text-xs text-muted-foreground">Sent</p>
              </div>
            </div>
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
          <Link
            href="/leaderboard"
            className="flex flex-col items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Trophy className="w-5 h-5" />
            <span className="text-xs">Ranks</span>
          </Link>
          <Link
            href="/friends"
            className="flex flex-col items-center gap-1 text-primary"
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
