"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/database";
import { toast } from "sonner";
import { Database } from "@/types/database";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Trophy,
  Users,
  Calendar,
  Settings,
  MoreHorizontal,
  UserPlus,
  Edit,
  Trash2,
  Mail,
  Phone,
} from "lucide-react";
import Link from "next/link";

type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']

interface PlayerWithStats {
  id: string;
  first_name: string;
  last_name: string;
  jersey_number: number;
  position: string;
  email?: string;
  phone?: string;
  photo_url?: string;
  team_id: string;
  created_at: string;
  stats?: {
    games_played: number;
    points_scored: number;
    assists: number;
    rebounds?: number;
  };
}

interface GameWithTeams {
  id: string;
  home_team_id: string;
  away_team_id: string;
  scheduled_at: string;
  location?: string;
  status: "scheduled" | "completed" | "in_progress" | "cancelled";
  home_score?: number;
  away_score?: number;
  league_id: string;
  home_team?: { name: string };
  away_team?: { name: string };
}

interface TeamWithStats {
  id: string;
  name: string;
  description: string | null;
  logo_url: string | null;
  coach_id: string | null;
  season: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  organization_id: string;
  players_count: number;
  wins: number;
  losses: number;
  draws: number;
  league_teams?: {
    leagues: {
      id: string;
      name: string;
    };
  }[];
}

export default function TeamDetailPage() {
  const params = useParams();
  const teamId = params.id as string;
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("roster");
  const [team, setTeam] = useState<TeamWithStats | null>(null);
  const [players, setPlayers] = useState<PlayerWithStats[]>([]);
  const [games, setGames] = useState<GameWithTeams[]>([]);
  const [loading, setLoading] = useState(true);

  // Load team data
  useEffect(() => {
    const loadTeamData = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        
        // Get user's organizations
        const organizations = await db.getOrganizations(user.id);
        if (organizations.length === 0) return;
        
        // Get team details
        const teams = await db.getTeams(organizations[0].id);
        const teamData = teams.find((t: Tables<'teams'>) => t.id === teamId);
        if (teamData) {
          setTeam(teamData);
        }
        
        // Get team players
        const teamPlayers = await db.getPlayers(teamId);
        
        const playersWithStats = await Promise.all(
          teamPlayers.map(async (player: Tables<'players'>) => {
            // Note: getPlayerSeasonStats doesn't exist in db, using placeholder
            const stats = { games: 0, total: 0 };
            return {
              ...player,
              stats: stats.games > 0 ? {
                games_played: stats.games,
                points_scored: stats.total,
                assists: 0, // Will be available when assists stats are implemented
                rebounds: 0, // Will be available when rebounds stats are implemented
              } : undefined,
            };
          })
        );
        setPlayers(playersWithStats);
        
        // Get team games
        const allGames = await db.getGames(organizations[0].id);
        const teamGames = allGames.filter((g: Tables<'games'>) => 
          g.home_team_id === teamId || g.away_team_id === teamId
        );
        setGames(teamGames);
        
      } catch (error) {
        console.error('Error loading team data:', error);
        toast.error('Failed to load team data');
      } finally {
        setLoading(false);
      }
    };
    
    loadTeamData();
  }, [user, teamId]);

  const getPlayerInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`;
  };

  const getPlayerFullName = (firstName: string, lastName: string) => {
    return `${firstName} ${lastName}`;
  };

  const getGameResult = (game: GameWithTeams) => {
    if (game.status !== "completed" || !game.home_score || !game.away_score) {
      return null;
    }
    
    const isHome = game.home_team_id === teamId;
    const won = isHome 
      ? game.home_score > game.away_score
      : game.away_score > game.home_score;
    
    return won ? "W" : "L";
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </MainLayout>
    );
  }

  if (!team) {
    return (
      <MainLayout>
        <div className="text-center py-8">
          <h3 className="text-lg font-semibold mb-2">Team not found</h3>
          <p className="text-muted-foreground">The requested team could not be found.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Team Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg p-6 text-white">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="h-16 w-16 border-2 border-white">
                <AvatarImage src={team.logo_url || ''} alt={team.name} />
                <AvatarFallback className="text-2xl font-bold text-blue-600">
                  {team.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold">{team.name}</h1>
                <p className="text-blue-100">
                  {team.league_teams?.[0]?.leagues?.name || 'No League'}
                </p>
                <p className="text-sm text-blue-200 mt-1">
                  Coach: {team.coach_id || 'No Coach Assigned'}
                </p>
              </div>
            </div>
            <div className="text-right">
              <div className="flex space-x-4 mb-2">
                <div className="text-center">
                  <div className="text-2xl font-bold">{team.wins}</div>
                  <div className="text-xs text-blue-200">Wins</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{team.losses}</div>
                  <div className="text-xs text-blue-200">Losses</div>
                </div>
                {team.draws > 0 && (
                  <div className="text-center">
                    <div className="text-2xl font-bold">{team.draws}</div>
                    <div className="text-xs text-blue-200">Draws</div>
                  </div>
                )}
              </div>
              <Badge variant="secondary" className="bg-white/20 text-white">
                {team.players_count} Players
              </Badge>
            </div>
          </div>
          {team.description && (
            <p className="mt-4 text-blue-100">{team.description}</p>
          )}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="roster" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Roster
            </TabsTrigger>
            <TabsTrigger value="schedule" className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Schedule
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <Trophy className="h-4 w-4" />
              Stats
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Roster Tab */}
          <TabsContent value="roster" className="mt-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Team Roster</CardTitle>
                  <CardDescription>
                    Manage players and their information
                  </CardDescription>
                </div>
                <Button asChild>
                  <Link href={`/teams/${teamId}/players`}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Add Player
                  </Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {players.map((player) => (
                    <div
                      key={player.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-4">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={player.photo_url || ''} alt={getPlayerFullName(player.first_name, player.last_name)} />
                          <AvatarFallback>
                            {getPlayerInitials(player.first_name, player.last_name)}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-semibold">{getPlayerFullName(player.first_name, player.last_name)}</h3>
                            <Badge variant="outline">#{player.jersey_number}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {player.position}
                          </p>
                          {player.email && (
                            <div className="flex items-center space-x-1 mt-1">
                              <Mail className="h-3 w-3 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                {player.email}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        {player.stats && (
                          <div className="text-right text-sm">
                            <div className="font-medium">
                              {(player.stats.points_scored / player.stats.games_played).toFixed(1)} PPG
                            </div>
                            <div className="text-muted-foreground">
                              {(player.stats.assists / player.stats.games_played).toFixed(1)} APG
                            </div>
                          </div>
                        )}
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem asChild>
                              <Link href={`/players/${player.id}`}>
                                View Profile
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Player
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-red-600">
                              <Trash2 className="mr-2 h-4 w-4" />
                              Remove from Team
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Game Schedule</CardTitle>
                <CardDescription>
                  Upcoming and completed games for this team
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {games.map((game) => {
                    const result = getGameResult(game);
                    return (
                      <div
                        key={game.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="text-center min-w-[60px]">
                            <div className="text-sm font-medium">
                              {formatDate(game.scheduled_at.split('T')[0])}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {game.scheduled_at.split('T')[1]?.substring(0, 5) || ''}
                            </div>
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">
                                {game.home_team_id === teamId ? "vs" : "@"} 
                                {game.home_team_id === teamId ? game.away_team?.name || 'TBD' : game.home_team?.name || 'TBD'}
                              </span>
                              {result && (
                                <Badge
                                  variant={result === "W" ? "default" : "destructive"}
                                  className="text-xs"
                                >
                                  {result}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {game.location || 'TBD'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {game.status === "completed" && game.home_score && game.away_score ? (
                            <div className="text-lg font-bold">
                              {game.home_team_id === teamId
                                ? `${game.home_score}-${game.away_score}`
                                : `${game.away_score}-${game.home_score}`}
                            </div>
                          ) : (
                            <Badge
                              variant={
                                game.status === "scheduled"
                                  ? "outline"
                                  : game.status === "in_progress"
                                  ? "default"
                                  : "secondary"
                              }
                            >
                              {game.status.replace("_", " ").toUpperCase()}
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Stats Tab */}
          <TabsContent value="stats" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Team Statistics</CardTitle>
                <CardDescription>
                  Performance metrics and player statistics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Player</TableHead>
                      <TableHead className="text-center">GP</TableHead>
                      <TableHead className="text-center">PPG</TableHead>
                      <TableHead className="text-center">APG</TableHead>
                      <TableHead className="text-center">RPG</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {players
                      .filter((player) => player.stats)
                      .map((player) => (
                        <TableRow key={player.id}>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={player.photo_url || ''} alt={getPlayerFullName(player.first_name, player.last_name)} />
                                <AvatarFallback className="text-xs">
                                  {getPlayerInitials(player.first_name, player.last_name)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium">{getPlayerFullName(player.first_name, player.last_name)}</div>
                                <div className="text-xs text-muted-foreground">
                                  #{player.jersey_number} • {player.position}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-center">
                            {player.stats?.games_played}
                          </TableCell>
                          <TableCell className="text-center">
                            {player.stats
                              ? (player.stats.points_scored / player.stats.games_played).toFixed(1)
                              : "0.0"}
                          </TableCell>
                          <TableCell className="text-center">
                            {player.stats
                              ? (player.stats.assists / player.stats.games_played).toFixed(1)
                              : "0.0"}
                          </TableCell>
                          <TableCell className="text-center">
                            {player.stats?.rebounds
                              ? (player.stats.rebounds / player.stats.games_played).toFixed(1)
                              : "0.0"}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Team Settings</CardTitle>
                <CardDescription>
                  Manage team information and preferences
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="text-center py-8">
                    <Settings className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Team Settings</h3>
                    <p className="text-muted-foreground mb-4">
                      Team settings and configuration options will be available here.
                    </p>
                    <Button variant="outline">
                      <Edit className="mr-2 h-4 w-4" />
                      Edit Team Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}