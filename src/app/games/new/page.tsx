"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { useFeatureGate } from "@/hooks/use-feature-gate";
import { db } from "@/lib/database";
import { toast } from "sonner";
import { MainLayout } from "@/components/layout/main-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";

interface League {
  id: string;
  name: string;
  organization_id: string;
}

interface Team {
  id: string;
  name: string;
  league_id?: string;
}

interface NewGame {
  league_id: string;
  home_team_id: string;
  away_team_id: string;
  scheduled_date: string;
  scheduled_time: string;
  location: string;
  notes: string;
}

export default function NewGamePage() {
  const router = useRouter();
  const { user } = useAuth();
  const { isAllowed } = useFeatureGate();
  const canCreateNewGame = isAllowed('games_per_season');
  const [loading, setLoading] = useState(false);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [newGame, setNewGame] = useState<NewGame>({
    league_id: "",
    home_team_id: "",
    away_team_id: "",
    scheduled_date: "",
    scheduled_time: "",
    location: "",
    notes: "",
  });

  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      
      try {
        // Get user's organizations first
        const userOrgs = await db.getOrganizations(user.id);
        if (userOrgs.length === 0) return;
        
        const orgId = userOrgs[0].id;
        
        // Load leagues
        const leaguesData = await db.getLeagues(orgId);
        setLeagues(leaguesData);
        
        // Load teams
        const teamsData = await db.getTeams(orgId);
        setTeams(teamsData);
      } catch (error) {
        console.error("Error loading data:", error);
        toast.error("Failed to load leagues and teams");
      }
    };

    loadData();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error("You must be logged in to schedule a game");
      return;
    }

    if (!canCreateNewGame) {
      toast.error("You don't have permission to schedule games");
      return;
    }

    if (!newGame.league_id || !newGame.home_team_id || !newGame.away_team_id || !newGame.scheduled_date || !newGame.scheduled_time) {
      toast.error("Please fill in all required fields");
      return;
    }

    if (newGame.home_team_id === newGame.away_team_id) {
      toast.error("Home and away teams must be different");
      return;
    }

    setLoading(true);
    try {
      // Combine date and time into scheduled_at
      const scheduledAt = `${newGame.scheduled_date}T${newGame.scheduled_time}:00`;
      
      await db.createGame({
        league_id: newGame.league_id,
        home_team_id: newGame.home_team_id,
        away_team_id: newGame.away_team_id,
        scheduled_at: scheduledAt,
        location: newGame.location || null,
        notes: newGame.notes || null,
        status: "scheduled" as const,
        home_score: 0,
        away_score: 0,
      });
      
      toast.success("Game scheduled successfully!");
      router.push("/games");
    } catch (error) {
      console.error("Error creating game:", error);
      toast.error("Failed to schedule game. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getTeamsForLeague = (leagueId: string) => {
    return teams.filter(team => {
      // For now, we'll show all teams since we don't have league_teams relationship loaded
      // In a real implementation, you'd filter by teams that are in the selected league
      return true;
    });
  };

  if (!canCreateNewGame) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/games">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Games
              </Button>
            </Link>
          </div>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Calendar className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Access Restricted</h3>
                <p className="text-muted-foreground">
                  You don&apos;t have permission to schedule new games.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/games">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Games
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Schedule New Game</h1>
            <p className="text-muted-foreground">
              Create a new game between two teams in your league
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>Game Details</CardTitle>
            <CardDescription>
              Enter the details for the new game
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="league">League *</Label>
                <Select
                  value={newGame.league_id}
                  onValueChange={(value) => {
                    setNewGame({ 
                      ...newGame, 
                      league_id: value,
                      home_team_id: "",
                      away_team_id: ""
                    });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select league" />
                  </SelectTrigger>
                  <SelectContent>
                    {leagues.map((league) => (
                      <SelectItem key={league.id} value={league.id}>
                        {league.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              {newGame.league_id && (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="home-team">Home Team *</Label>
                      <Select
                        value={newGame.home_team_id}
                        onValueChange={(value) =>
                          setNewGame({ ...newGame, home_team_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select home team" />
                        </SelectTrigger>
                        <SelectContent>
                          {getTeamsForLeague(newGame.league_id).map((team) => (
                            <SelectItem 
                              key={team.id} 
                              value={team.id}
                              disabled={team.id === newGame.away_team_id}
                            >
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="away-team">Away Team *</Label>
                      <Select
                        value={newGame.away_team_id}
                        onValueChange={(value) =>
                          setNewGame({ ...newGame, away_team_id: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select away team" />
                        </SelectTrigger>
                        <SelectContent>
                          {getTeamsForLeague(newGame.league_id).map((team) => (
                            <SelectItem 
                              key={team.id} 
                              value={team.id}
                              disabled={team.id === newGame.home_team_id}
                            >
                              {team.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="date">Date *</Label>
                      <Input
                        id="date"
                        type="date"
                        value={newGame.scheduled_date}
                        onChange={(e) =>
                          setNewGame({ ...newGame, scheduled_date: e.target.value })
                        }
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time">Time *</Label>
                      <Input
                        id="time"
                        type="time"
                        value={newGame.scheduled_time}
                        onChange={(e) =>
                          setNewGame({ ...newGame, scheduled_time: e.target.value })
                        }
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      value={newGame.location}
                      onChange={(e) =>
                        setNewGame({ ...newGame, location: e.target.value })
                      }
                      placeholder="Enter game location (optional)"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Input
                      id="notes"
                      value={newGame.notes}
                      onChange={(e) =>
                        setNewGame({ ...newGame, notes: e.target.value })
                      }
                      placeholder="Enter any additional notes (optional)"
                    />
                  </div>
                </>
              )}
              
              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={loading || !newGame.league_id}>
                  {loading ? "Scheduling..." : "Schedule Game"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/games")}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}