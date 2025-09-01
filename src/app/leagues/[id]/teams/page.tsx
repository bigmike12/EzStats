"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { db } from "@/lib/database";
import { toast } from "sonner";
import { Database } from "@/types/database";

type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Trophy,
  Users,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  ArrowLeft,
  Crown,
} from "lucide-react";
import Link from "next/link";
import { PageHeaderSkeleton, CardSkeleton, GridSkeleton } from "@/components/ui/skeleton-loaders";

interface TeamWithStats {
  id: string;
  name: string;
  coach_id: string;
  league_id: string;
  description?: string;
  logo_url?: string;
  created_at: string;
  wins: number;
  losses: number;
  draws: number;
  players_count: number;
  coach?: {
    id: string;
    full_name: string;
    email: string;
  };
}

interface LeagueWithStats {
  id: string;
  name: string;
  sport: string;
  season: string;
  description?: string;
  is_active: boolean;
  teams_count: number;
  games_count: number;
}

export default function LeagueTeamsPage() {
  const params = useParams();
  const leagueId = params.id as string;
  const { user } = useAuth();
  const { canCreateMore } = useFeatureGate();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newTeam, setNewTeam] = useState({
    name: "",
    coach: "",
    description: "",
  });
  const [league, setLeague] = useState<LeagueWithStats | null>(null);
  const [teams, setTeams] = useState<TeamWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);
  const [teamToRemove, setTeamToRemove] = useState<TeamWithStats | null>(null);

  // Load data from database
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        
        // Check if user is available
        if (!user) {
          setLoading(false);
          return;
        }
        
        // Get organizations and leagues
         const organizations = await db.getOrganizations(user.id);
         const leagues = await db.getLeagues();
         
         if (organizations.length === 0) {
           toast.error('No organization found');
           return;
         }
        const allTeams = await db.getTeams();
        const games = await db.getGames();
        
        // Find the specific league
        const currentLeague = leagues.find((l: Tables<'leagues'>) => l.id === leagueId);
        if (!currentLeague) {
          toast.error('League not found');
          return;
        }
        
        // Get teams for this league
        // TODO: Use league_teams relationship to filter teams properly
        // For now, showing all teams since we don't have league_teams loaded
        const leagueTeams = allTeams;
        
        // Calculate stats for each team
        const teamsWithStats = await Promise.all(
          leagueTeams.map(async (team: Tables<'teams'>) => {
            const teamGames = games.filter((game: Tables<'games'>) => 
              game.home_team_id === team.id || game.away_team_id === team.id
            );
            
            let wins = 0;
            let losses = 0;
            let draws = 0;
            
            teamGames.forEach((game: Tables<'games'>) => {
              if (game.status === 'completed' && game.home_score !== null && game.away_score !== null) {
                const isHome = game.home_team_id === team.id;
                const teamScore = isHome ? game.home_score : game.away_score;
                const opponentScore = isHome ? game.away_score : game.home_score;
                
                if (teamScore > opponentScore) wins++;
                else if (teamScore < opponentScore) losses++;
                else draws++;
              }
            });
            
            // Get actual player count for this team
            const players = await db.getPlayers(team.id);
            
            return {
              ...team,
              wins,
              losses,
              draws,
              players_count: players.length,
            };
          })
        );
        
        // Calculate league stats
        const leagueWithStats: LeagueWithStats = {
          ...currentLeague,
          teams_count: teamsWithStats.length,
          games_count: games.filter((game: Tables<'games'>) => 
            teamsWithStats.some((team: Tables<'teams'>) => team.id === game.home_team_id || team.id === game.away_team_id)
          ).length,
        };
        
        setLeague(leagueWithStats);
        setTeams(teamsWithStats);
      } catch (error) {
        console.error('Error loading league data:', error);
        toast.error('Failed to load league data');
      } finally {
        setLoading(false);
      }
    };
    
    if (leagueId && user) {
      loadData();
    }
  }, [leagueId, user]);

  const filteredTeams = teams.filter((team) =>
    team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (team.coach_id && team.coach_id.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const canCreateNewTeam = canCreateMore("teams_per_league", teams.length);

  const handleCreateTeam = async () => {
    if (!newTeam.name || !league || !user) return;
    
    try {
      setCreating(true);
      
      const organizations = await db.getOrganizations(user.id);
       if (organizations.length === 0) {
         toast.error('No organization found');
         return;
       }
      
      const teamData = {
        name: newTeam.name,
        league_id: leagueId, // Required for RLS policy
        organization_id: organizations[0].id,
        coach_id: null, // Set to null for now, can be assigned later
        description: newTeam.description || undefined,
      };
      
      const createdTeam = await db.createTeam(teamData);
      
      // Add to local state
      const newTeamWithStats: TeamWithStats = {
        ...createdTeam,
        coach_id: newTeam.coach || 'No coach assigned', // Store coach name for display
        wins: 0,
        losses: 0,
        draws: 0,
        players_count: 0,
      };
      
      setTeams(prev => [...prev, newTeamWithStats]);
      setLeague(prev => prev ? { ...prev, teams_count: prev.teams_count + 1 } : null);
      
      toast.success('Team created successfully!');
      setIsCreateDialogOpen(false);
      setNewTeam({ name: "", coach: "", description: "" });
    } catch (error) {
      console.error('Error creating team:', error);
      toast.error('Failed to create team');
    } finally {
      setCreating(false);
    }
  };

  const getWinPercentage = (team: TeamWithStats) => {
    const totalGames = team.wins + team.losses + team.draws;
    if (totalGames === 0) return 0;
    return ((team.wins + team.draws * 0.5) / totalGames * 100).toFixed(1);
  };

  const handleRemoveTeamFromLeague = async () => {
    if (!teamToRemove || !leagueId) return;
    
    try {
      setRemoving(teamToRemove.id);
      
      // Remove team from league using the database function
      await db.removeTeamFromLeague(leagueId, teamToRemove.id);
      
      // Update local state - remove team from the list
      setTeams(prev => prev.filter(team => team.id !== teamToRemove.id));
      setLeague(prev => prev ? { ...prev, teams_count: prev.teams_count - 1 } : null);
      
      toast.success('Team removed from league successfully');
      setRemoveConfirmOpen(false);
      setTeamToRemove(null);
    } catch (error) {
      console.error('Error removing team from league:', error);
      toast.error('Failed to remove team from league');
    } finally {
      setRemoving(null);
    }
  };

  const openRemoveConfirm = (team: TeamWithStats) => {
    setTeamToRemove(team);
    setRemoveConfirmOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/leagues">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Leagues
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">{league?.name || 'Loading...'}</h1>
              <p className="text-muted-foreground">
                {league?.sport} • {league?.season}
              </p>
            </div>
          </div>
          {league && (
            <Badge className={getStatusColor(league.is_active ? 'active' : 'inactive')}>
              {league.is_active ? 'ACTIVE' : 'INACTIVE'}
            </Badge>
          )}
        </div>

        {/* League Info Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  League Overview
                </CardTitle>
                <CardDescription>{league?.description}</CardDescription>
              </div>
              <div className="flex space-x-6 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{league?.teams_count || 0}</div>
                  <div className="text-xs text-muted-foreground">Teams</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{league?.games_count || 0}</div>
                  <div className="text-xs text-muted-foreground">Games</div>
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Teams Section */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Teams ({teams.length})
                </CardTitle>
                <CardDescription>
                  Manage teams participating in this league
                </CardDescription>
              </div>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button disabled={!canCreateNewTeam}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Team
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[500px]">
                  <DialogHeader>
                    <DialogTitle>Add New Team</DialogTitle>
                    <DialogDescription>
                      Create a new team for {league?.name || 'this league'}.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Team Name</Label>
                      <Input
                        id="name"
                        value={newTeam.name}
                        onChange={(e) => setNewTeam({ ...newTeam, name: e.target.value })}
                        placeholder="Enter team name"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="coach">Coach (Optional)</Label>
                      <Input
                        id="coach"
                        value={newTeam.coach}
                        onChange={(e) => setNewTeam({ ...newTeam, coach: e.target.value })}
                        placeholder="Enter coach name (optional)"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="description">Description (Optional)</Label>
                      <Input
                        id="description"
                        value={newTeam.description}
                        onChange={(e) => setNewTeam({ ...newTeam, description: e.target.value })}
                        placeholder="Enter team description"
                      />
                    </div>
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="outline"
                      onClick={() => setIsCreateDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      onClick={handleCreateTeam}
                      disabled={!newTeam.name || creating}
                    >
                      {creating ? 'Creating...' : 'Create Team'}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {/* Search */}
            <div className="flex items-center space-x-2 mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search teams or coaches..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {/* Teams Grid */}
            {loading ? (
              <GridSkeleton items={6} columns={3} />
            ) : filteredTeams.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {searchQuery ? "No teams found" : "No teams yet"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery
                    ? "Try adjusting your search terms."
                    : "Get started by adding your first team to this league."}
                </p>
                {!searchQuery && (
                  <Button onClick={() => setIsCreateDialogOpen(true)} disabled={!canCreateNewTeam}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add First Team
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTeams.map((team) => (
                  <Card key={team.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={team.logo_url} alt={team.name} />
                            <AvatarFallback className="bg-blue-100 text-blue-600">
                              {team.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <CardTitle className="text-lg">{team.name}</CardTitle>
                            <CardDescription>Coach: {team.coach?.full_name || 'Not assigned'}</CardDescription>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/teams/${team.id}`}>
                                View Team
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Team
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => openRemoveConfirm(team)}
                              disabled={removing === team.id}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              {removing === team.id ? 'Removing...' : 'Remove from League'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {team.description && (
                        <p className="text-sm text-muted-foreground mb-4">
                          {team.description}
                        </p>
                      )}
                      
                      <div className="grid grid-cols-3 gap-4 mb-4">
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-600">{team.wins}</div>
                          <div className="text-xs text-muted-foreground">Wins</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-red-600">{team.losses}</div>
                          <div className="text-xs text-muted-foreground">Losses</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold">{getWinPercentage(team)}%</div>
                          <div className="text-xs text-muted-foreground">Win Rate</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <Badge variant="secondary" className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          {team.players_count} Players
                        </Badge>
                        <Button asChild size="sm">
                          <Link href={`/teams/${team.id}`}>
                            View Details
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Remove Team Confirmation Dialog */}
        <Dialog open={removeConfirmOpen} onOpenChange={setRemoveConfirmOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Remove Team from League</DialogTitle>
              <DialogDescription>
                Are you sure you want to remove this team from the league? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                Team: <span className="font-semibold">{teamToRemove?.name}</span>
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                This will remove the team from {league?.name} but will not delete the team entirely.
              </p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setRemoveConfirmOpen(false)}
                disabled={removing !== null}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleRemoveTeamFromLeague}
                disabled={removing !== null}
              >
                {removing ? 'Removing...' : 'Remove Team'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}