"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useFeatureGate } from "@/hooks/use-feature-gate";
import { db } from "@/lib/database";
import { toast } from "sonner";
import { Database } from "@/types/database";

type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Clock,
  MapPin,
  Plus,
  Settings,
  MoreHorizontal,
  Edit,
  Trash2,
  Play,
  Trophy,
  Users,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface GameWithTeams {
  id: string;
  home_team_id: string;
  away_team_id: string;
  home_team_name: string;
  away_team_name: string;
  league_id: string;
  league_name: string;
  scheduled_date: string;
  scheduled_time: string;
  venue?: string;
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  home_score?: number;
  away_score?: number;
  created_at: string;
}

export default function GamesPage() {
  const { user } = useAuth();
  const { canCreateMore, getTierLimits } = useFeatureGate();
  const limits = getTierLimits();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("upcoming");
  const [games, setGames] = useState<GameWithTeams[]>([]);
  const [teams, setTeams] = useState<Tables<'teams'>[]>([]);
  const [leagues, setLeagues] = useState<Tables<'leagues'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newGame, setNewGame] = useState({
    home_team_id: "",
    away_team_id: "",
    league_id: "",
    scheduled_date: "",
    scheduled_time: "",
    venue: "",
  });

  // Load data from database
  useEffect(() => {
    const loadData = async () => {
      if (!user?.id) return;
      
      try {
        setLoading(true);
        
        // Get user's organization
        const organizations = await db.getOrganizations(user.id);
        if (organizations.length === 0) {
          setLoading(false);
          return;
        }
        
        const orgId = organizations[0].id;
        
        // Load leagues, teams, and games
        const [leaguesData, teamsData, gamesData] = await Promise.all([
          db.getLeagues(orgId),
          db.getTeams(orgId),
          db.getGames(orgId)
        ]);
        
        // Enhance games with team and league names
        const gamesWithTeams = gamesData.map((game: Tables<'games'>) => {
          const homeTeam = teamsData.find((t: Tables<'teams'>) => t.id === game.home_team_id);
          const awayTeam = teamsData.find((t: Tables<'teams'>) => t.id === game.away_team_id);
          const league = leaguesData.find((l: Tables<'leagues'>) => l.id === game.league_id);
          
          return {
            ...game,
            home_team_name: homeTeam?.name || 'Unknown Team',
            away_team_name: awayTeam?.name || 'Unknown Team',
            league_name: league?.name || 'Unknown League',
            scheduled_date: game.scheduled_at?.split('T')[0] || '',
            scheduled_time: game.scheduled_at?.split('T')[1]?.split('.')[0] || '',
          };
        });
        
        setLeagues(leaguesData);
        setTeams(teamsData);
        setGames(gamesWithTeams);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load games data');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [user?.id]);

  const canCreateNewGame = canCreateMore("games_per_season", games.length);

  const handleCreateGame = async () => {
    if (!user?.id || !newGame.home_team_id || !newGame.away_team_id || !newGame.league_id || !newGame.scheduled_date || !newGame.scheduled_time) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    try {
      setCreating(true);
      
      const scheduledAt = `${newGame.scheduled_date}T${newGame.scheduled_time}:00`;
       
       const gameData = {
         home_team_id: newGame.home_team_id,
         away_team_id: newGame.away_team_id,
         scheduled_at: scheduledAt,
         league_id: newGame.league_id,
         location: newGame.venue || undefined,
       };
      
      const createdGame = await db.createGame(gameData);
      
      // Add to local state with team and league info
      const homeTeam = teams.find(t => t.id === newGame.home_team_id);
      const awayTeam = teams.find(t => t.id === newGame.away_team_id);
      const league = leagues.find(l => l.id === newGame.league_id);
      
      const gameWithTeams: GameWithTeams = {
        ...createdGame,
        home_team_name: homeTeam?.name || 'Unknown Team',
        away_team_name: awayTeam?.name || 'Unknown Team',
        league_name: league?.name || 'Unknown League',
        scheduled_date: createdGame.scheduled_date?.split('T')[0] || '',
        scheduled_time: createdGame.scheduled_time || '',
      };
      
      setGames(prev => [...prev, gameWithTeams]);
      
      toast.success('Game scheduled successfully!');
      setIsCreateDialogOpen(false);
      setNewGame({
        home_team_id: "",
        away_team_id: "",
        league_id: "",
        scheduled_date: "",
        scheduled_time: "",
        venue: "",
      });
    } catch (error) {
      console.error('Error creating game:', error);
      toast.error('Failed to schedule game');
    } finally {
      setCreating(false);
    }
  };

  const getStatusColor = (status: GameWithTeams["status"]) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timeString: string) => {
    const [hours, minutes] = timeString.split(":");
    const date = new Date();
    date.setHours(parseInt(hours), parseInt(minutes));
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const filteredGames = games.filter((game) => {
    switch (activeTab) {
      case "upcoming":
        return game.status === "scheduled" || game.status === "in_progress";
      case "completed":
        return game.status === "completed";
      case "all":
        return true;
      default:
        return game.league_id === activeTab;
    }
  });

  const getTeamsForLeague = (leagueId: string) => {
    // TODO: Filter teams by league using league_teams relationship
    return teams;
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Games</h1>
            <p className="text-muted-foreground">
              Schedule and manage games across your leagues
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canCreateNewGame}>
                <Plus className="mr-2 h-4 w-4" />
                Schedule Game
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Schedule New Game</DialogTitle>
                <DialogDescription>
                  Create a new game between two teams in your league.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="league">League</Label>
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
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="home-team">Home Team</Label>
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
                            {teams.map((team) => (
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
                      <div className="grid gap-2">
                        <Label htmlFor="away-team">Away Team</Label>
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
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="date">Date</Label>
                        <Input
                          id="date"
                          type="date"
                          value={newGame.scheduled_date}
                          onChange={(e) =>
                            setNewGame({ ...newGame, scheduled_date: e.target.value })
                          }
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="time">Time</Label>
                        <Input
                          id="time"
                          type="time"
                          value={newGame.scheduled_time}
                          onChange={(e) =>
                            setNewGame({ ...newGame, scheduled_time: e.target.value })
                          }
                        />
                      </div>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor="venue">Venue (Optional)</Label>
                      <Input
                        id="venue"
                        value={newGame.venue}
                        onChange={(e) =>
                          setNewGame({ ...newGame, venue: e.target.value })
                        }
                        placeholder="Enter venue name"
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsCreateDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateGame}
                  disabled={
                    !newGame.league_id ||
                    !newGame.home_team_id ||
                    !newGame.away_team_id ||
                    !newGame.scheduled_date ||
                    !newGame.scheduled_time
                  }
                >
                  Schedule Game
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Usage Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Game Usage</CardTitle>
            <CardDescription>
              Track your game usage across all leagues
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Games Scheduled</span>
              <span className="text-sm text-muted-foreground">
                {games.length} total games
              </span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm font-medium">Per Season Limit</span>
              <span className="text-sm text-muted-foreground">
                {limits?.games_per_season === -1 ? "∞" : limits?.games_per_season || 0} games per season
              </span>
            </div>
            {!canCreateNewGame && (
              <p className="mt-2 text-sm text-amber-600">
                You&apos;ve reached your game limit for this season. Upgrade your plan to schedule more games.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Games Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="upcoming">
              Upcoming ({games.filter(g => g.status === "scheduled" || g.status === "in_progress").length})
            </TabsTrigger>
            <TabsTrigger value="completed">
              Completed ({games.filter(g => g.status === "completed").length})
            </TabsTrigger>
            <TabsTrigger value="all">All Games ({games.length})</TabsTrigger>
            {leagues.map((league) => {
              const leagueGames = games.filter(g => g.league_id === league.id);
              return (
                <TabsTrigger key={league.id} value={league.id}>
                  {league.name} ({leagueGames.length})
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredGames.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {activeTab === "upcoming" ? "No upcoming games" : 
                     activeTab === "completed" ? "No completed games" :
                     activeTab === "all" ? "No games scheduled" : "No games in this league"}
                  </h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {activeTab === "all" || activeTab === "upcoming"
                      ? "Schedule your first game to get started."
                      : activeTab === "completed"
                      ? "Completed games will appear here."
                      : "Schedule games for this league to get started."
                    }
                  </p>
                  {(activeTab === "all" || activeTab === "upcoming" || leagues.some(l => l.id === activeTab)) && (
                    <Button
                      onClick={() => setIsCreateDialogOpen(true)}
                      disabled={!canCreateNewGame}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Schedule Game
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredGames.map((game) => (
                  <Card key={game.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4">
                            {/* Teams */}
                            <div className="flex items-center space-x-3">
                              <div className="text-right">
                                <div className="font-semibold">{game.home_team_name}</div>
                                <div className="text-sm text-muted-foreground">Home</div>
                              </div>
                              
                              {game.status === "completed" ? (
                                <div className="flex items-center space-x-2 px-3 py-1 bg-gray-100 rounded">
                                  <span className="font-bold text-lg">{game.home_score}</span>
                                  <span className="text-muted-foreground">-</span>
                                  <span className="font-bold text-lg">{game.away_score}</span>
                                </div>
                              ) : (
                                <div className="px-3 py-1 bg-gray-100 rounded text-muted-foreground">
                                  vs
                                </div>
                              )}
                              
                              <div className="text-left">
                                <div className="font-semibold">{game.away_team_name}</div>
                                <div className="text-sm text-muted-foreground">Away</div>
                              </div>
                            </div>
                            
                            {/* Game Info */}
                            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                              <div className="flex items-center space-x-1">
                                <Calendar className="h-4 w-4" />
                                <span>{formatDate(game.scheduled_date)}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Clock className="h-4 w-4" />
                                <span>{formatTime(game.scheduled_time)}</span>
                              </div>
                              {game.venue && (
                                <div className="flex items-center space-x-1">
                                  <MapPin className="h-4 w-4" />
                                  <span>{game.venue}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="mt-2 flex items-center space-x-2">
                            <Badge className={cn("text-xs", getStatusColor(game.status))}>
                              {game.status.charAt(0).toUpperCase() + game.status.slice(1).replace("_", " ")}
                            </Badge>
                            <span className="text-sm text-muted-foreground">{game.league_name}</span>
                          </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center space-x-2">
                          {game.status === "scheduled" && (
                            <Button size="sm" variant="outline">
                              <Play className="mr-1 h-3 w-3" />
                              Start Game
                            </Button>
                          )}
                          {game.status === "completed" && (
                            <Button asChild size="sm" variant="outline">
                              <Link href={`/games/${game.id}/stats`}>
                                <Trophy className="mr-1 h-3 w-3" />
                                View Stats
                              </Link>
                            </Button>
                          )}
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit Game
                              </DropdownMenuItem>
                              {game.status === "scheduled" && (
                                <DropdownMenuItem>
                                  <Users className="mr-2 h-4 w-4" />
                                  Manage Lineups
                                </DropdownMenuItem>
                              )}
                              <DropdownMenuItem>
                                <Settings className="mr-2 h-4 w-4" />
                                Settings
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Cancel Game
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}