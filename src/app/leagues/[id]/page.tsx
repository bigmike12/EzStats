"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { toast } from "sonner";
import { Database } from "@/types/database";

type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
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
import {
  Trophy,
  Users,
  Calendar,
  ArrowLeft,
  Settings,
  Plus,
  GamepadIcon,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { PageHeaderSkeleton, CardSkeleton, GridSkeleton } from "@/components/ui/skeleton-loaders";

interface LeagueDetails {
  id: string;
  name: string;
  description: string | null;
  season: string | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
  organization_id: string;
  sport_type: string;
  logo_url: string | null;
  organizations?: {
    id: string;
    name: string;
    sport_type: string;
  };
  league_teams?: Array<{
    id: string;
    team_id: string;
    teams: {
      id: string;
      name: string;
      logo_url: string | null;
      description: string | null;
      coach_id: string | null;
      is_active: boolean;
    };
  }>;
}

export default function LeagueDetailPage() {
  const params = useParams();
  const router = useRouter();
  const leagueId = params.id as string;
  const { user } = useAuth();
  const [league, setLeague] = useState<LeagueDetails | null>(null);
  const [loading, setLoading] = useState(true);

  // Load league data
  useEffect(() => {
    const loadLeague = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/leagues/${leagueId}`);

        if (!response.ok) {
          if (response.status === 404) {
            toast.error("League not found");
            router.push("/leagues");
            return;
          }
          throw new Error("Failed to load league");
        }

        const data = await response.json();
        setLeague(data);
      } catch (error) {
        console.error("Error loading league:", error);
        toast.error("Failed to load league details");
      } finally {
        setLoading(false);
      }
    };

    if (leagueId) {
      loadLeague();
    }
  }, [leagueId, router]);

  const getStatusBadge = (
    isActive: boolean,
    startDate: string | null,
    endDate: string | null
  ) => {
    if (!isActive) {
      return <Badge variant="secondary">Inactive</Badge>;
    }

    const now = new Date();
    const start = startDate ? new Date(startDate) : null;
    const end = endDate ? new Date(endDate) : null;

    if (start && now < start) {
      return <Badge variant="outline">Upcoming</Badge>;
    }

    if (end && now > end) {
      return <Badge variant="secondary">Completed</Badge>;
    }

    return <Badge variant="default">Active</Badge>;
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <PageHeaderSkeleton />
          <CardSkeleton />
          <GridSkeleton items={6} columns={3} />
        </div>
      </MainLayout>
    );
  }

  if (!league) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">League not found</h2>
          <p className="text-muted-foreground mb-4">
            The league you're looking for doesn't exist or you don't have access
            to it.
          </p>
          <Link href="/leagues">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Leagues
            </Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  const teamsCount = league.league_teams?.length || 0;
  const activeTeamsCount =
    league.league_teams?.filter((lt) => lt.teams.is_active).length || 0;

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/leagues">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            {league.logo_url && (
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                <img
                  src={league.logo_url}
                  alt={`${league.name} logo`}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                {league.name}
              </h1>
              <p className="text-muted-foreground">
                {league.sport_type || "Unknown Sport"} •{" "}
                {league.season || "No season set"}
              </p>
            </div>
          </div>
          {getStatusBadge(league.is_active, league.start_date, league.end_date)}
        </div>

        {/* League Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  League Information
                </CardTitle>
                <CardDescription>
                  Overview of league details and statistics
                </CardDescription>
              </div>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => router.push(`/leagues/${league.id}/settings`)}
              >
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Organization
                </p>
                <p className="text-lg">
                  {league.organizations?.name || "Unknown"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Sport
                </p>
                <p className="text-lg">
                  {league.sport_type || "Unknown"}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Season
                </p>
                <p className="text-lg">{league.season || "Not set"}</p>
              </div>
              {league.start_date && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    Start Date
                  </p>
                  <p className="text-lg">
                    {new Date(league.start_date).toLocaleDateString()}
                  </p>
                </div>
              )}
              {league.end_date && (
                <div className="space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">
                    End Date
                  </p>
                  <p className="text-lg">
                    {new Date(league.end_date).toLocaleDateString()}
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  Teams
                </p>
                <p className="text-lg">{activeTeamsCount} active</p>
              </div>
            </div>
            {league.description && (
              <div className="mt-6 pt-6 border-t">
                <p className="text-sm font-medium text-muted-foreground mb-2">
                  Description
                </p>
                <p className="text-sm">{league.description}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link href={`/leagues/${league.id}/teams`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Manage Teams</h3>
                    <p className="text-sm text-muted-foreground">
                      {activeTeamsCount} teams registered
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={`/games?leagueId=${league.id}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <GamepadIcon className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">View Games</h3>
                    <p className="text-sm text-muted-foreground">
                      Schedule and results
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href={`/stats?leagueId=${league.id}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Trophy className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Statistics</h3>
                    <p className="text-sm text-muted-foreground">
                      Player and team stats
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Teams Preview */}
        {league.league_teams && league.league_teams.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Teams</CardTitle>
                  <CardDescription>
                    {activeTeamsCount} active teams in this league
                  </CardDescription>
                </div>
                <Link href={`/leagues/${league.id}/teams`}>
                  <Button variant="outline" size="sm">
                    View All
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {league.league_teams
                  .filter((lt) => lt.teams.is_active)
                  .slice(0, 6)
                  .map((leagueTeam) => (
                    <div
                      key={leagueTeam.id}
                      className="flex items-center gap-3 p-3 border rounded-lg"
                    >
                      <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                        {leagueTeam.teams.logo_url ? (
                          <img
                            src={leagueTeam.teams.logo_url}
                            alt={leagueTeam.teams.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        ) : (
                          <Users className="h-5 w-5 text-gray-500" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {leagueTeam.teams.name}
                        </p>
                        {leagueTeam.teams.description && (
                          <p className="text-sm text-muted-foreground truncate">
                            {leagueTeam.teams.description}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
              {league.league_teams.filter((lt) => lt.teams.is_active).length >
                6 && (
                <div className="mt-4 text-center">
                  <Link href={`/leagues/${league.id}/teams`}>
                    <Button variant="ghost" size="sm">
                      View{" "}
                      {league.league_teams.filter((lt) => lt.teams.is_active)
                        .length - 6}{" "}
                      more teams
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  );
}
