"use client";

import { useAuth } from "@/contexts/auth-context";
import { useFeatureGate } from "@/hooks/use-feature-gate";
import { MainLayout } from "@/components/layout/main-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Users,
  Calendar,
  BarChart3,
  TrendingUp,
  Activity,
  Crown,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { db } from "@/lib/database";
import { NoOrganizationBanner } from "@/components/organization/no-organization-state";
import { PageHeaderSkeleton, StatsCardSkeleton, CardSkeleton, GridSkeleton } from "@/components/ui/skeleton-loaders";

export default function DashboardPage() {
  const { user, userProfile } = useAuth();
  const { getTierLimits, userTier } = useFeatureGate();
  const limits = getTierLimits();
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrganizations = async () => {
      if (!user) return;
      
      try {
        const userOrganizations = await db.getOrganizations(user.id);
        setOrganizations(userOrganizations);
      } catch (error) {
        console.error("Error loading organizations:", error);
      } finally {
        setLoading(false);
      }
    };

    loadOrganizations();
  }, [user]);

  const handleOrganizationCreated = (newOrganization: any) => {
    setOrganizations([...organizations, newOrganization]);
  };

  // Mock data - in real app, this would come from API
  const stats = {
    leagues: 1,
    teams: 6,
    players: 84,
    games: 12,
    upcomingGames: 3,
    recentActivity: [
      {
        type: "game",
        description: "Lakers vs Warriors completed",
        time: "2 hours ago",
      },
      {
        type: "player",
        description: "New player added to Bulls",
        time: "4 hours ago",
      },
      {
        type: "stat",
        description: "Game stats updated for Celtics",
        time: "6 hours ago",
      },
    ],
  };

  const getUsagePercentage = (current: number, limit: number) => {
    if (limit === -1) return 0; // Unlimited
    return Math.min((current / limit) * 100, 100);
  };

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return "text-red-600";
    if (percentage >= 70) return "text-yellow-600";
    return "text-green-600";
  };

  const quickActions = [
    {
      title: "Create League",
      description: "Start a new sports league",
      icon: Trophy,
      href: "/leagues/new",
      color: "bg-blue-500",
    },
    {
      title: "Add Team",
      description: "Add a new team to your league",
      icon: Users,
      href: "/teams/new",
      color: "bg-green-500",
    },
    {
      title: "Schedule Game",
      description: "Schedule a new game",
      icon: Calendar,
      href: "/games/new",
      color: "bg-purple-500",
    },
    {
      title: "View Analytics",
      description: "Check your league statistics",
      icon: BarChart3,
      href: "/analytics",
      color: "bg-orange-500",
    },
  ];

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <PageHeaderSkeleton />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
            <StatsCardSkeleton />
          </div>
          <GridSkeleton items={4} columns={2} />
          <CardSkeleton />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* No Organization Banner */}
        {organizations.length === 0 && (
          <NoOrganizationBanner onOrganizationCreated={handleOrganizationCreated} />
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Welcome back, {userProfile?.full_name || "User"}!
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Here&apos;s what&apos;s happening with your leagues today.
            </p>
          </div>
          <div className="mt-4 sm:mt-0 flex items-center space-x-2">
            <Badge
              variant="secondary"
              className={cn(
                "flex items-center gap-1",
                userTier === "basic" && "bg-gray-100 text-gray-800",
                userTier === "pro" && "bg-blue-100 text-blue-800",
                userTier === "enterprise" && "bg-purple-100 text-purple-800"
              )}
            >
              {(userTier === "pro" || userTier === "enterprise") && (
                <Crown className="h-3 w-3" />
              )}
              {userTier.toUpperCase()} PLAN
            </Badge>
            <Button asChild>
              <Link href="/billing">
                <Crown className="mr-2 h-4 w-4" />
                Upgrade
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Leagues
              </CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.leagues}</div>
              {limits?.leagues && (
                <p className="text-xs text-muted-foreground">
                  {limits.leagues === -1
                    ? "Unlimited"
                    : `${limits.leagues} max`}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Teams</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.teams}</div>
              <p className="text-xs text-muted-foreground">
                {limits?.teams_per_league === -1
                  ? "Unlimited"
                  : `${limits?.teams_per_league || 0} per league`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Players
              </CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.players}</div>
              <p className="text-xs text-muted-foreground">
                {limits?.players_per_team === -1
                  ? "Unlimited"
                  : `${limits?.players_per_team || 0} per team`}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Games Played
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.games}</div>
              <p className="text-xs text-muted-foreground">
                +{stats.upcomingGames} upcoming
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Usage Limits */}
        <Card>
          <CardHeader>
            <CardTitle>Plan Usage</CardTitle>
            <CardDescription>
              Track your current usage against your plan limits
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Leagues</span>
                <span
                  className={getUsageColor(
                    getUsagePercentage(stats.leagues, limits?.leagues || 0)
                  )}
                >
                  {stats.leagues} /{" "}
                  {limits?.leagues === -1 ? "∞" : limits?.leagues || 0}
                </span>
              </div>
              <Progress
                value={getUsagePercentage(stats.leagues, limits?.leagues || 0)}
                className="h-2"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Games this season</span>
                <span
                  className={getUsageColor(
                    getUsagePercentage(stats.games, limits?.games_per_season || 0)
                  )}
                >
                  {stats.games} /{" "}
                  {limits?.games_per_season === -1
                    ? "∞"
                    : limits?.games_per_season || 0}
                </span>
              </div>
              <Progress
                value={getUsagePercentage(stats.games, limits?.games_per_season || 0)}
                className="h-2"
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Get started with common tasks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {quickActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <Button
                      key={action.title}
                      variant="outline"
                      className="h-auto p-4 flex flex-col items-center space-y-2"
                      asChild
                    >
                      <Link href={action.href}>
                        <div className={cn("p-2 rounded-lg", action.color)}>
                          <Icon className="h-4 w-4 text-white" />
                        </div>
                        <div className="text-center">
                          <div className="font-medium text-sm">
                            {action.title}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {action.description}
                          </div>
                        </div>
                      </Link>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Latest updates from your leagues
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {stats.recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-start space-x-3">
                    <div className="flex-shrink-0">
                      <div className="h-2 w-2 bg-blue-500 rounded-full mt-2" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900">
                        {activity.description}
                      </p>
                      <p className="text-xs text-gray-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <Button variant="outline" size="sm" className="w-full">
                  <TrendingUp className="mr-2 h-4 w-4" />
                  View All Activity
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
