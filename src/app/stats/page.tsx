"use client";

import { useState } from "react";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  BarChart3,
  TrendingUp,
  Trophy,
  Target,
  Plus,
  Download,
  Filter,
  Search,
  Medal,
  Users,
  Calendar,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface PlayerStats {
  id: string;
  player_id: string;
  player_name: string;
  team_id: string;
  team_name: string;
  league_id: string;
  league_name: string;
  game_id?: string;
  game_date?: string;
  // Basketball stats
  points?: number;
  rebounds?: number;
  assists?: number;
  steals?: number;
  blocks?: number;
  turnovers?: number;
  field_goals_made?: number;
  field_goals_attempted?: number;
  three_pointers_made?: number;
  three_pointers_attempted?: number;
  free_throws_made?: number;
  free_throws_attempted?: number;
  // Soccer stats
  goals?: number;
  assists_soccer?: number;
  shots?: number;
  shots_on_target?: number;
  passes?: number;
  passes_completed?: number;
  tackles?: number;
  fouls?: number;
  yellow_cards?: number;
  red_cards?: number;
  minutes_played?: number;
  // Generic stats
  games_played: number;
  created_at: string;
}

interface TeamStats {
  id: string;
  team_id: string;
  team_name: string;
  league_id: string;
  league_name: string;
  games_played: number;
  wins: number;
  losses: number;
  draws?: number;
  points_for: number;
  points_against: number;
  point_differential: number;
  win_percentage: number;
  created_at: string;
}

export default function StatsPage() {
  const { } = useAuth();
  const { getTierLimits } = useFeatureGate();
  const { } = getTierLimits();
  const [activeTab, setActiveTab] = useState("players");
  const [selectedLeague, setSelectedLeague] = useState("all");
  const [selectedTeam, setSelectedTeam] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAddStatsDialogOpen, setIsAddStatsDialogOpen] = useState(false);

  // Mock data - in real app, this would come from API
  const playerStats: PlayerStats[] = [
    {
      id: "1",
      player_id: "1",
      player_name: "LeBron James",
      team_id: "1",
      team_name: "Lakers",
      league_id: "1",
      league_name: "Summer Basketball League",
      points: 28,
      rebounds: 8,
      assists: 7,
      steals: 2,
      blocks: 1,
      turnovers: 3,
      field_goals_made: 10,
      field_goals_attempted: 18,
      three_pointers_made: 3,
      three_pointers_attempted: 8,
      free_throws_made: 5,
      free_throws_attempted: 6,
      games_played: 15,
      minutes_played: 35,
      created_at: "2024-02-01",
    },
    {
      id: "2",
      player_id: "2",
      player_name: "Stephen Curry",
      team_id: "2",
      team_name: "Warriors",
      league_id: "1",
      league_name: "Summer Basketball League",
      points: 32,
      rebounds: 5,
      assists: 6,
      steals: 2,
      blocks: 0,
      turnovers: 4,
      field_goals_made: 11,
      field_goals_attempted: 20,
      three_pointers_made: 6,
      three_pointers_attempted: 12,
      free_throws_made: 4,
      free_throws_attempted: 4,
      games_played: 14,
      minutes_played: 33,
      created_at: "2024-02-01",
    },
    {
      id: "3",
      player_id: "3",
      player_name: "Lionel Messi",
      team_id: "3",
      team_name: "FC United",
      league_id: "2",
      league_name: "Fall Soccer Championship",
      goals: 12,
      assists_soccer: 8,
      shots: 45,
      shots_on_target: 28,
      passes: 520,
      passes_completed: 468,
      tackles: 15,
      fouls: 8,
      yellow_cards: 2,
      red_cards: 0,
      games_played: 10,
      minutes_played: 850,
      created_at: "2024-02-01",
    },
  ];

  const teamStats: TeamStats[] = [
    {
      id: "1",
      team_id: "1",
      team_name: "Lakers",
      league_id: "1",
      league_name: "Summer Basketball League",
      games_played: 15,
      wins: 12,
      losses: 3,
      points_for: 1680,
      points_against: 1520,
      point_differential: 160,
      win_percentage: 0.8,
      created_at: "2024-02-01",
    },
    {
      id: "2",
      team_id: "2",
      team_name: "Warriors",
      league_id: "1",
      league_name: "Summer Basketball League",
      games_played: 14,
      wins: 10,
      losses: 4,
      points_for: 1596,
      points_against: 1484,
      point_differential: 112,
      win_percentage: 0.714,
      created_at: "2024-02-01",
    },
    {
      id: "3",
      team_id: "3",
      team_name: "FC United",
      league_id: "2",
      league_name: "Fall Soccer Championship",
      games_played: 10,
      wins: 7,
      losses: 2,
      draws: 1,
      points_for: 24,
      points_against: 12,
      point_differential: 12,
      win_percentage: 0.7,
      created_at: "2024-02-01",
    },
  ];

  const leagues = [
    { 
      id: "1", 
      name: "Summer Basketball League", 
      organizations: { sport_type: "Basketball" }
    },
    { 
      id: "2", 
      name: "Fall Soccer Championship", 
      organizations: { sport_type: "Soccer" }
    },
  ];

  const teams = [
    { id: "1", name: "Lakers", league_id: "1" },
    { id: "2", name: "Warriors", league_id: "1" },
    { id: "3", name: "FC United", league_id: "2" },
  ];

  const filteredPlayerStats = playerStats.filter((stat) => {
    const matchesLeague = selectedLeague === "all" || stat.league_id === selectedLeague;
    const matchesTeam = selectedTeam === "all" || stat.team_id === selectedTeam;
    const matchesSearch = searchQuery === "" || 
      stat.player_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      stat.team_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLeague && matchesTeam && matchesSearch;
  });

  const filteredTeamStats = teamStats.filter((stat) => {
    const matchesLeague = selectedLeague === "all" || stat.league_id === selectedLeague;
    const matchesSearch = searchQuery === "" || 
      stat.team_name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLeague && matchesSearch;
  });

  const getAvailableTeams = () => {
    if (selectedLeague === "all") return teams;
    return teams.filter(team => team.league_id === selectedLeague);
  };

  const getLeagueSport = (leagueId: string) => {
    const league = leagues.find(l => l.id === leagueId);
    return league?.organizations?.sport_type?.toLowerCase() || "basketball";
  };

  const calculateFieldGoalPercentage = (made?: number, attempted?: number) => {
    if (!made || !attempted || attempted === 0) return "0.0%";
    return ((made / attempted) * 100).toFixed(1) + "%";
  };

  const calculatePassAccuracy = (completed?: number, total?: number) => {
    if (!completed || !total || total === 0) return "0.0%";
    return ((completed / total) * 100).toFixed(1) + "%";
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Statistics</h1>
            <p className="text-muted-foreground">
              Track player and team performance across all leagues
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Stats
            </Button>
            <Dialog open={isAddStatsDialogOpen} onOpenChange={setIsAddStatsDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Stats
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Player Statistics</DialogTitle>
                  <DialogDescription>
                    Record statistics for a player from a recent game.
                  </DialogDescription>
                </DialogHeader>
                <div className="text-center py-8 text-muted-foreground">
                  Stats entry form would go here...
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Filter className="mr-2 h-5 w-5" />
              Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <Label htmlFor="search">Search</Label>
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="search"
                    placeholder="Search players or teams..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </div>
              <div className="min-w-[150px]">
                <Label htmlFor="league">League</Label>
                <Select value={selectedLeague} onValueChange={setSelectedLeague}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Leagues</SelectItem>
                    {leagues.map((league) => (
                      <SelectItem key={league.id} value={league.id}>
                        {league.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[150px]">
                <Label htmlFor="team">Team</Label>
                <Select value={selectedTeam} onValueChange={setSelectedTeam}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Teams</SelectItem>
                    {getAvailableTeams().map((team) => (
                      <SelectItem key={team.id} value={team.id}>
                        {team.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Players</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredPlayerStats.length}</div>
              <p className="text-xs text-muted-foreground">
                Across {leagues.length} leagues
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Teams</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredTeamStats.length}</div>
              <p className="text-xs text-muted-foreground">
                Active teams
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Games Played</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {filteredTeamStats.reduce((sum, team) => sum + team.games_played, 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Total games
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Performance</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {filteredTeamStats.length > 0 
                  ? (filteredTeamStats.reduce((sum, team) => sum + team.win_percentage, 0) / filteredTeamStats.length * 100).toFixed(1)
                  : "0.0"
                }%
              </div>
              <p className="text-xs text-muted-foreground">
                Win percentage
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Stats Tables */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="players">
              Player Stats ({filteredPlayerStats.length})
            </TabsTrigger>
            <TabsTrigger value="teams">
              Team Stats ({filteredTeamStats.length})
            </TabsTrigger>
            <TabsTrigger value="leaderboards">
              Leaderboards
            </TabsTrigger>
          </TabsList>

          <TabsContent value="players" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Player Statistics</CardTitle>
                <CardDescription>
                  Individual player performance across all games
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredPlayerStats.length === 0 ? (
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No player stats found</h3>
                    <p className="text-muted-foreground">
                      {searchQuery || selectedLeague !== "all" || selectedTeam !== "all"
                        ? "Try adjusting your filters to see more results."
                        : "Start recording player statistics to see them here."
                      }
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Player</TableHead>
                          <TableHead>Team</TableHead>
                          <TableHead>League</TableHead>
                          <TableHead>GP</TableHead>
                          {/* Basketball stats */}
                          {filteredPlayerStats.some(p => p.points !== undefined) && (
                            <>
                              <TableHead>PTS</TableHead>
                              <TableHead>REB</TableHead>
                              <TableHead>AST</TableHead>
                              <TableHead>FG%</TableHead>
                              <TableHead>3P%</TableHead>
                            </>
                          )}
                          {/* Soccer stats */}
                          {filteredPlayerStats.some(p => p.goals !== undefined) && (
                            <>
                              <TableHead>Goals</TableHead>
                              <TableHead>Assists</TableHead>
                              <TableHead>Shots</TableHead>
                              <TableHead>Pass%</TableHead>
                              <TableHead>Cards</TableHead>
                            </>
                          )}
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredPlayerStats.map((stat) => {
                          const sport = getLeagueSport(stat.league_id);
                          return (
                            <TableRow key={stat.id}>
                              <TableCell className="font-medium">
                                <Link 
                                  href={`/players/${stat.player_id}`}
                                  className="hover:underline"
                                >
                                  {stat.player_name}
                                </Link>
                              </TableCell>
                              <TableCell>{stat.team_name}</TableCell>
                              <TableCell>
                                <Badge variant="outline">{stat.league_name}</Badge>
                              </TableCell>
                              <TableCell>{stat.games_played}</TableCell>
                              
                              {sport === "basketball" && (
                                <>
                                  <TableCell>{stat.points || 0}</TableCell>
                                  <TableCell>{stat.rebounds || 0}</TableCell>
                                  <TableCell>{stat.assists || 0}</TableCell>
                                  <TableCell>
                                    {calculateFieldGoalPercentage(stat.field_goals_made, stat.field_goals_attempted)}
                                  </TableCell>
                                  <TableCell>
                                    {calculateFieldGoalPercentage(stat.three_pointers_made, stat.three_pointers_attempted)}
                                  </TableCell>
                                </>
                              )}
                              
                              {sport === "soccer" && (
                                <>
                                  <TableCell>{stat.goals || 0}</TableCell>
                                  <TableCell>{stat.assists_soccer || 0}</TableCell>
                                  <TableCell>{stat.shots || 0}</TableCell>
                                  <TableCell>
                                    {calculatePassAccuracy(stat.passes_completed, stat.passes)}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex space-x-1">
                                      {(stat.yellow_cards || 0) > 0 && (
                                        <Badge variant="outline" className="bg-yellow-100 text-yellow-800">
                                          {stat.yellow_cards}Y
                                        </Badge>
                                      )}
                                      {(stat.red_cards || 0) > 0 && (
                                        <Badge variant="outline" className="bg-red-100 text-red-800">
                                          {stat.red_cards}R
                                        </Badge>
                                      )}
                                    </div>
                                  </TableCell>
                                </>
                              )}
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="teams" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Team Statistics</CardTitle>
                <CardDescription>
                  Team performance and standings
                </CardDescription>
              </CardHeader>
              <CardContent>
                {filteredTeamStats.length === 0 ? (
                  <div className="text-center py-8">
                    <Trophy className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">No team stats found</h3>
                    <p className="text-muted-foreground">
                      {searchQuery || selectedLeague !== "all"
                        ? "Try adjusting your filters to see more results."
                        : "Team statistics will appear here as games are played."
                      }
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Rank</TableHead>
                          <TableHead>Team</TableHead>
                          <TableHead>League</TableHead>
                          <TableHead>GP</TableHead>
                          <TableHead>W</TableHead>
                          <TableHead>L</TableHead>
                          {filteredTeamStats.some(t => t.draws !== undefined) && (
                            <TableHead>D</TableHead>
                          )}
                          <TableHead>Win%</TableHead>
                          <TableHead>PF</TableHead>
                          <TableHead>PA</TableHead>
                          <TableHead>Diff</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredTeamStats
                          .sort((a, b) => b.win_percentage - a.win_percentage)
                          .map((stat, index) => (
                            <TableRow key={stat.id}>
                              <TableCell>
                                <div className="flex items-center">
                                  {index < 3 && (
                                    <Medal className={cn(
                                      "h-4 w-4 mr-1",
                                      index === 0 ? "text-yellow-500" :
                                      index === 1 ? "text-gray-400" :
                                      "text-amber-600"
                                    )} />
                                  )}
                                  {index + 1}
                                </div>
                              </TableCell>
                              <TableCell className="font-medium">
                                <Link 
                                  href={`/teams/${stat.team_id}`}
                                  className="hover:underline"
                                >
                                  {stat.team_name}
                                </Link>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline">{stat.league_name}</Badge>
                              </TableCell>
                              <TableCell>{stat.games_played}</TableCell>
                              <TableCell>{stat.wins}</TableCell>
                              <TableCell>{stat.losses}</TableCell>
                              {stat.draws !== undefined && (
                                <TableCell>{stat.draws}</TableCell>
                              )}
                              <TableCell>{(stat.win_percentage * 100).toFixed(1)}%</TableCell>
                              <TableCell>{stat.points_for}</TableCell>
                              <TableCell>{stat.points_against}</TableCell>
                              <TableCell className={cn(
                                stat.point_differential > 0 ? "text-green-600" :
                                stat.point_differential < 0 ? "text-red-600" :
                                "text-gray-600"
                              )}>
                                {stat.point_differential > 0 ? "+" : ""}{stat.point_differential}
                              </TableCell>
                            </TableRow>
                          ))
                        }
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leaderboards" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Basketball Leaderboards */}
              {playerStats.some(p => p.points !== undefined) && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Target className="mr-2 h-5 w-5" />
                        Scoring Leaders
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {playerStats
                          .filter(p => p.points !== undefined)
                          .sort((a, b) => (b.points || 0) - (a.points || 0))
                          .slice(0, 5)
                          .map((stat, index) => (
                            <div key={stat.id} className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium w-4">{index + 1}.</span>
                                <span className="text-sm">{stat.player_name}</span>
                                <Badge variant="outline" className="text-xs">{stat.team_name}</Badge>
                              </div>
                              <span className="font-semibold">{stat.points} PPG</span>
                            </div>
                          ))
                        }
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Users className="mr-2 h-5 w-5" />
                        Assist Leaders
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {playerStats
                          .filter(p => p.assists !== undefined)
                          .sort((a, b) => (b.assists || 0) - (a.assists || 0))
                          .slice(0, 5)
                          .map((stat, index) => (
                            <div key={stat.id} className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium w-4">{index + 1}.</span>
                                <span className="text-sm">{stat.player_name}</span>
                                <Badge variant="outline" className="text-xs">{stat.team_name}</Badge>
                              </div>
                              <span className="font-semibold">{stat.assists} APG</span>
                            </div>
                          ))
                        }
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}

              {/* Soccer Leaderboards */}
              {playerStats.some(p => p.goals !== undefined) && (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Trophy className="mr-2 h-5 w-5" />
                        Goal Scorers
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {playerStats
                          .filter(p => p.goals !== undefined)
                          .sort((a, b) => (b.goals || 0) - (a.goals || 0))
                          .slice(0, 5)
                          .map((stat, index) => (
                            <div key={stat.id} className="flex items-center justify-between">
                              <div className="flex items-center space-x-2">
                                <span className="text-sm font-medium w-4">{index + 1}.</span>
                                <span className="text-sm">{stat.player_name}</span>
                                <Badge variant="outline" className="text-xs">{stat.team_name}</Badge>
                              </div>
                              <span className="font-semibold">{stat.goals} Goals</span>
                            </div>
                          ))
                        }
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center">
                        <Target className="mr-2 h-5 w-5" />
                        Shot Accuracy
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {playerStats
                          .filter(p => p.shots !== undefined && p.shots_on_target !== undefined && (p.shots || 0) > 0)
                          .sort((a, b) => {
                            const aAccuracy = ((a.shots_on_target || 0) / (a.shots || 1)) * 100;
                            const bAccuracy = ((b.shots_on_target || 0) / (b.shots || 1)) * 100;
                            return bAccuracy - aAccuracy;
                          })
                          .slice(0, 5)
                          .map((stat, index) => {
                            const accuracy = ((stat.shots_on_target || 0) / (stat.shots || 1)) * 100;
                            return (
                              <div key={stat.id} className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <span className="text-sm font-medium w-4">{index + 1}.</span>
                                  <span className="text-sm">{stat.player_name}</span>
                                  <Badge variant="outline" className="text-xs">{stat.team_name}</Badge>
                                </div>
                                <span className="font-semibold">{accuracy.toFixed(1)}%</span>
                              </div>
                            );
                          })
                        }
                      </div>
                    </CardContent>
                  </Card>
                </>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}