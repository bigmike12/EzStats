"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useFeatureGate } from "@/hooks/use-feature-gate";
import { db } from "@/lib/database";
import { localStorage } from "@/lib/local-storage";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User,
  Trophy,
  Plus,
  Settings,
  MoreHorizontal,
  Edit,
  Trash2,
  Star,
  Calendar,
  MapPin,
  BarChart,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Link from "next/link";
import { ImageUpload } from "@/components/ui/image-upload";
import { uploadService } from "@/lib/upload-service";
import { SPORT_POSITIONS, getPositionsBySport, SportType } from "@/lib/positions";


interface PlayerWithStats {
  id: string;
  name: string;
  team_id: string;
  team_name: string;
  league_name: string;
  position: string;
  jersey_number: number;
  age: number;
  height?: string;
  weight?: string;
  bio?: string;
  photo_url?: string;
  created_at: string;
  games_played: number;
  points_scored: number;
  assists: number;
  rebounds?: number;
}

export default function PlayersPage() {
  const { user } = useAuth();
  const { canCreateMore, getTierLimits } = useFeatureGate();
  const limits = getTierLimits();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [players, setPlayers] = useState<PlayerWithStats[]>([]);
  const [teams, setTeams] = useState<Tables<'teams'>[]>([]);
  const [leagues, setLeagues] = useState<Tables<'leagues'>[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [playerToEdit, setPlayerToEdit] = useState<PlayerWithStats | null>(null);
  const [playerToDelete, setPlayerToDelete] = useState<PlayerWithStats | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [newPlayer, setNewPlayer] = useState({
    name: "",
    team_id: "",
    position: "",
    jersey_number: "",
    age: "",
    height: "",
    weight: "",
    bio: "",
    photo_url: "",
  });
  const [editPlayer, setEditPlayer] = useState({
    name: "",
    team_id: "",
    position: "",
    jersey_number: "",
    age: "",
    height: "",
    weight: "",
    bio: "",
    photo_url: "",
  });

  // Load data from database
  useEffect(() => {
    const loadData = async () => {
      if (!user?.id) return;
      
      try {
        setLoading(true);
        
        // Try to load from localStorage first
        const cachedTeams = localStorage.getCachedTeams();
        const cachedPlayers = localStorage.getCachedPlayers();
        
        if (cachedTeams && cachedPlayers) {
          setTeams(cachedTeams);
          setPlayers(cachedPlayers);
          setLoading(false);
          return;
        }
        
        // Get user's organization
        const organizations = await db.getOrganizations(user.id);
        if (organizations.length === 0) {
          setLoading(false);
          return;
        }
        
        const orgId = organizations[0].id;
        
        // Load teams, leagues, and players
        const [teamsData, leaguesData, playersData] = await Promise.all([
          db.getTeams(orgId),
          db.getLeagues(),
          db.getPlayers() // Get all players, will be filtered by team membership
        ]);
        
        // Get player stats for each player
        const playersWithStats = await Promise.all(
          playersData.map(async (player: Tables<'players'>) => {
            // Note: getPlayerSeasonStats doesn't exist in db, using placeholder
            const stats = { games_played: 0, total_points: 0, total_assists: 0, total_rebounds: 0 };
            const team = teamsData.find((t: Tables<'teams'>) => t.id === player.team_id);
            
            return {
              ...player,
              team_name: team?.name || 'Unknown Team',
              league_name: 'Unknown League', // TODO: Get league name from league_id
              games_played: stats.games_played || 0,
              points_scored: stats.total_points || 0,
              assists: stats.total_assists || 0,
              rebounds: stats.total_rebounds || 0,
            };
          })
        );
        
        setTeams(teamsData);
        setLeagues(leaguesData);
        setPlayers(playersWithStats);
        
        // Save to localStorage
        localStorage.saveTeams(teamsData);
        localStorage.savePlayers(playersWithStats);
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load players data');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [user?.id]);

  // Get positions based on selected team's league sport type
  const getAvailablePositions = () => {
    if (!newPlayer.team_id) {
      // Return general positions if no team selected
      return [
        { code: 'PG', name: 'Point Guard', group: 'Guard' },
        { code: 'SG', name: 'Shooting Guard', group: 'Guard' },
        { code: 'SF', name: 'Small Forward', group: 'Forward' },
        { code: 'PF', name: 'Power Forward', group: 'Forward' },
        { code: 'C', name: 'Center', group: 'Center' }
      ];
    }
    
    // For now, return basketball positions as default since teams don't have league_id yet
     return getPositionsBySport('Basketball');
  };
  
  const getAvailablePositionsForEdit = () => {
    if (!editPlayer.team_id) {
      // Return general positions if no team selected
      return [
        { code: 'PG', name: 'Point Guard', group: 'Guard' },
        { code: 'SG', name: 'Shooting Guard', group: 'Guard' },
        { code: 'SF', name: 'Small Forward', group: 'Forward' },
        { code: 'PF', name: 'Power Forward', group: 'Forward' },
        { code: 'C', name: 'Center', group: 'Center' }
      ];
    }
    
    // For now, return basketball positions as default since teams don't have league_id yet
     return getPositionsBySport('Basketball');
  };

  const canCreateNewPlayer = canCreateMore("players_per_team", players.length);

  const refreshData = async () => {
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
      
      // Load teams, leagues, and players
      const [teamsData, leaguesData, playersData] = await Promise.all([
        db.getTeams(orgId),
        db.getLeagues(),
        db.getPlayers() // Get all players, will be filtered by team membership
      ]);
      
      // Get player stats for each player
      const playersWithStats = await Promise.all(
        playersData.map(async (player: Tables<'players'>) => {
          const stats = { games_played: 0, total_points: 0, total_assists: 0, total_rebounds: 0 };
          const team = teamsData.find((t: Tables<'teams'>) => t.id === player.team_id);
          
          return {
            ...player,
            team_name: team?.name || 'Unknown Team',
            league_name: 'Unknown League',
            games_played: stats.games_played || 0,
            points_scored: stats.total_points || 0,
            assists: stats.total_assists || 0,
            rebounds: stats.total_rebounds || 0,
          };
        })
      );
      
      setTeams(teamsData);
      setLeagues(leaguesData);
      setPlayers(playersWithStats);
      
      // Save to localStorage
      localStorage.saveTeams(teamsData);
      localStorage.savePlayers(playersWithStats);
    } catch (error) {
      console.error('Error refreshing data:', error);
      toast.error('Failed to refresh players data');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (file: File): Promise<string> => {
    try {
      if (!user?.id) {
        throw new Error('User must be logged in to upload avatar');
      }
      // Use user ID as folder to match RLS policy expectations
      const result = await uploadService.uploadFile(file, {
        bucket: 'avatars',
        folder: user.id,
        upsert: true,
      });
      return result.url;
    } catch (error) {
      console.error('Avatar upload error:', error);
      throw new Error('Failed to upload avatar');
    }
  };

  const handleEditAvatarUpload = async (file: File): Promise<string> => {
    try {
      if (!user?.id) {
        throw new Error('User must be logged in to upload avatar');
      }
      const result = await uploadService.uploadAvatar(file, 'players', user.id);
      return result.url;
    } catch (error) {
      console.error('Avatar upload error:', error);
      throw new Error('Failed to upload avatar');
    }
  };

  const handleCreatePlayer = async () => {
    if (!user?.id || !newPlayer.name || !newPlayer.team_id || !newPlayer.position || !newPlayer.jersey_number || !newPlayer.age) {
      toast.error('Please fill in all required fields');
      return;
    }
    
    try {
      setCreating(true);
      
      const [firstName, ...lastNameParts] = newPlayer.name.split(' ');
       const lastName = lastNameParts.join(' ') || firstName;
       
       const playerData = {
         team_id: newPlayer.team_id,
         first_name: firstName,
         last_name: lastName,
         jersey_number: parseInt(newPlayer.jersey_number),
         position: newPlayer.position,
         height_cm: newPlayer.height ? parseFloat(newPlayer.height) : undefined,
         weight_kg: newPlayer.weight ? parseFloat(newPlayer.weight) : undefined,
         photo_url: newPlayer.photo_url,
       };
      
      await db.createPlayer(playerData);
      
      toast.success('Player created successfully!');
      setIsCreateDialogOpen(false);
      setNewPlayer({
        name: "",
        team_id: "",
        position: "",
        jersey_number: "",
        age: "",
        height: "",
        weight: "",
        bio: "",
        photo_url: "",
      });
      
      // Refresh data to get latest from database
      await refreshData();
    } catch (error) {
      console.error('Error creating player:', error);
      toast.error('Failed to create player');
    } finally {
      setCreating(false);
    }
  };

  const openEditDialog = (player: PlayerWithStats) => {
    setPlayerToEdit(player);
    setEditPlayer({
      name: player.name || '',
      team_id: player.team_id || '',
      position: player.position || '',
      jersey_number: player.jersey_number?.toString() || '',
      age: player.age?.toString() || '',
      height: player.height || '',
      weight: player.weight?.toString() || '',
      bio: player.bio || '',
      photo_url: player.photo_url || '',
    });
    setIsEditDialogOpen(true);
  };

  const handleEditPlayer = async () => {
    if (!playerToEdit) return;
    
    try {
      setEditing(true);
      
      // Validate required fields
      if (!editPlayer.name.trim()) {
        toast.error('Player name is required');
        return;
      }
      
      if (!editPlayer.team_id) {
        toast.error('Please select a team');
        return;
      }
      
      // Split name into first and last
      const nameParts = editPlayer.name.trim().split(' ');
      const firstName = nameParts[0];
      const lastName = nameParts.slice(1).join(' ');
      
      // Prepare player data
      const playerData = {
        first_name: firstName,
        last_name: lastName,
        team_id: editPlayer.team_id,
        position: editPlayer.position || null,
        jersey_number: editPlayer.jersey_number ? parseInt(editPlayer.jersey_number) : null,
        age: editPlayer.age ? parseInt(editPlayer.age) : null,
        height: editPlayer.height || null,
        weight: editPlayer.weight ? parseInt(editPlayer.weight) : null,
        bio: editPlayer.bio || null,
        photo_url: editPlayer.photo_url || null,
      };
      
      await db.updatePlayer(playerToEdit.id, playerData);
      
      toast.success('Player updated successfully!');
      setIsEditDialogOpen(false);
      setPlayerToEdit(null);
      
      // Refresh data to get latest from database
      await refreshData();
    } catch (error) {
      console.error('Error updating player:', error);
      toast.error('Failed to update player');
    } finally {
      setEditing(false);
    }
  };

  const openDeleteConfirm = (player: PlayerWithStats) => {
    setPlayerToDelete(player);
    setDeleteConfirmOpen(true);
  };

  const handleDeletePlayer = async () => {
    if (!playerToDelete) return;
    
    try {
      setDeleting(true);
      
      await db.deletePlayer(playerToDelete.id);
      
      toast.success('Player deleted successfully!');
      setDeleteConfirmOpen(false);
      setPlayerToDelete(null);
      
      // Refresh data to get latest from database
      await refreshData();
    } catch (error) {
      console.error('Error deleting player:', error);
      toast.error('Failed to delete player');
    } finally {
      setDeleting(false);
    }
  };

  const getPlayerInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase();
  };

  const getAveragePoints = (player: PlayerWithStats) => {
    if (player.games_played === 0) return 0;
    return (player.points_scored / player.games_played).toFixed(1);
  };

  const filteredPlayers = players.filter((player) => {
    const matchesSearch = player.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         player.team_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         player.position.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === "all") return matchesSearch;
    return matchesSearch && player.team_id === activeTab;
  });

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Players</h1>
            <p className="text-muted-foreground">
              Manage player profiles, stats, and performance
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canCreateNewPlayer}>
                <Plus className="mr-2 h-4 w-4" />
                Add Player
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add New Player</DialogTitle>
                <DialogDescription>
                  Add a new player to one of your teams.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="player-name">Full Name</Label>
                    <Input
                      id="player-name"
                      value={newPlayer.name}
                      onChange={(e) =>
                        setNewPlayer({ ...newPlayer, name: e.target.value })
                      }
                      placeholder="Enter player name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="jersey">Jersey Number</Label>
                    <Input
                      id="jersey"
                      type="number"
                      value={newPlayer.jersey_number}
                      onChange={(e) =>
                        setNewPlayer({ ...newPlayer, jersey_number: e.target.value })
                      }
                      placeholder="#"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="team">Team</Label>
                  <Select
                    value={newPlayer.team_id}
                    onValueChange={(value) =>
                      setNewPlayer({ ...newPlayer, team_id: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select team" />
                    </SelectTrigger>
                    <SelectContent>
                      {teams.map((team) => (
                        <SelectItem key={team.id} value={team.id}>
                          {team.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="position">Position</Label>
                    <Select
                      value={newPlayer.position}
                      onValueChange={(value) =>
                        setNewPlayer({ ...newPlayer, position: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select position" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailablePositions().map((position) => (
                          <SelectItem key={position.code} value={position.code}>
                            {position.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      value={newPlayer.age}
                      onChange={(e) =>
                        setNewPlayer({ ...newPlayer, age: e.target.value })
                      }
                      placeholder="Age"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="height">Height (Optional)</Label>
                    <Input
                      id="height"
                      value={newPlayer.height}
                      onChange={(e) =>
                        setNewPlayer({ ...newPlayer, height: e.target.value })
                      }
                      placeholder="e.g., 6'2''"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="weight">Weight (Optional)</Label>
                    <Input
                      id="weight"
                      value={newPlayer.weight}
                      onChange={(e) =>
                        setNewPlayer({ ...newPlayer, weight: e.target.value })
                      }
                      placeholder="e.g., 180 lbs"
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="player-bio">Bio (Optional)</Label>
                  <Textarea
                    id="player-bio"
                    value={newPlayer.bio}
                    onChange={(e) =>
                      setNewPlayer({ ...newPlayer, bio: e.target.value })
                    }
                    placeholder="Brief description of the player"
                    rows={3}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Player Avatar (Optional)</Label>
                  <ImageUpload
                    value={newPlayer.photo_url}
                    onChange={(url) => setNewPlayer({ ...newPlayer, photo_url: url || "" })}
                    onUpload={handleAvatarUpload}
                    variant="avatar"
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
                  onClick={handleCreatePlayer}
                  disabled={creating || !newPlayer.name || !newPlayer.team_id || !newPlayer.position}
                >
                  {creating ? "Adding..." : "Add Player"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Search and Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search players, teams, or positions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-sm"
            />
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">
              {filteredPlayers.length} player{filteredPlayers.length !== 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Usage Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Player Usage</CardTitle>
            <CardDescription>
              Track your player usage across all teams
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Players Added</span>
              <span className="text-sm text-muted-foreground">
                {players.length} total players
              </span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm font-medium">Per Team Limit</span>
              <span className="text-sm text-muted-foreground">
                {limits?.players_per_team === -1 ? "∞" : limits?.players_per_team || 0} players per team
              </span>
            </div>
            {!canCreateNewPlayer && (
              <p className="mt-2 text-sm text-amber-600">
                You&apos;ve reached your player limit for some teams. Upgrade your plan to add more players.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Players Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All Players ({players.length})</TabsTrigger>
            {teams.map((team) => {
              const teamPlayers = players.filter(p => p.team_id === team.id);
              return (
                <TabsTrigger key={team.id} value={team.id}>
                  {team.name} ({teamPlayers.length})
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredPlayers.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <User className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery ? "No players found" : activeTab === "all" ? "No players yet" : "No players in this team"}
                  </h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {searchQuery 
                      ? "Try adjusting your search terms."
                      : activeTab === "all" 
                      ? "Add your first player to start tracking performance."
                      : "Add players to this team to get started."
                    }
                  </p>
                  {!searchQuery && (
                    <Button
                      onClick={() => setIsCreateDialogOpen(true)}
                      disabled={!canCreateNewPlayer}
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Player
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredPlayers.map((player) => (
                  <Card key={player.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-3">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={player.photo_url} alt={player.name} />
                            <AvatarFallback>{getPlayerInitials(player.name)}</AvatarFallback>
                          </Avatar>
                          <div className="space-y-1">
                            <CardTitle className="text-lg">{player.name}</CardTitle>
                            <CardDescription>
                              {player.jersey_number !== null && player.jersey_number !== undefined ? `#${player.jersey_number}` : 'No #'} • {player.position}
                            </CardDescription>
                            <p className="text-sm text-muted-foreground">
                              {player.team_name}
                            </p>
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(player)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit Player
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <BarChart className="mr-2 h-4 w-4" />
                          View Stats
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          <Settings className="mr-2 h-4 w-4" />
                          Settings
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          className="text-red-600" 
                          onClick={() => openDeleteConfirm(player)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          {deleting && playerToDelete?.id === player.id ? 'Deleting...' : 'Remove Player'}
                        </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {player.bio && (
                        <p className="text-sm text-muted-foreground">
                          {player.bio}
                        </p>
                      )}
                      
                      {/* Player Info */}
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-3 w-3 text-muted-foreground" />
                          <span>{player.age} years old</span>
                        </div>
                        {player.height && (
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-3 w-3 text-muted-foreground" />
                            <span>{player.height}</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Player Stats */}
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <div className="text-lg font-bold">{player.games_played}</div>
                          <div className="text-xs text-muted-foreground">Games</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold">{getAveragePoints(player)}</div>
                          <div className="text-xs text-muted-foreground">Avg Points</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold">{player.assists}</div>
                          <div className="text-xs text-muted-foreground">Assists</div>
                        </div>
                      </div>
                      
                      {player.rebounds !== undefined && (
                        <div className="text-center">
                          <div className="text-lg font-bold">{player.rebounds}</div>
                          <div className="text-xs text-muted-foreground">Rebounds</div>
                        </div>
                      )}
                      
                      <div className="flex space-x-2">
                        <Button asChild size="sm" className="flex-1">
                          <Link href={`/players/${player.id}`}>
                            View Profile
                          </Link>
                        </Button>
                        <Button asChild variant="outline" size="sm" className="flex-1">
                          <Link href={`/players/${player.id}/stats`}>
                            <Trophy className="mr-1 h-3 w-3" />
                            Stats
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
          </div>
        )}
      </div>

      {/* Edit Player Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Player</DialogTitle>
            <DialogDescription>
              Update the player's information below.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-name" className="text-right">
                Name *
              </Label>
              <Input
                id="edit-name"
                value={editPlayer.name}
                onChange={(e) => setEditPlayer({ ...editPlayer, name: e.target.value })}
                className="col-span-3"
                placeholder="Enter player name"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-jersey" className="text-right">
                Jersey #
              </Label>
              <Input
                id="edit-jersey"
                type="number"
                value={editPlayer.jersey_number}
                onChange={(e) => setEditPlayer({ ...editPlayer, jersey_number: e.target.value })}
                className="col-span-3"
                placeholder="Jersey number"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-team" className="text-right">
                Team *
              </Label>
              <Select
                value={editPlayer.team_id}
                onValueChange={(value) => setEditPlayer({ ...editPlayer, team_id: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a team" />
                </SelectTrigger>
                <SelectContent>
                  {teams.map((team) => (
                    <SelectItem key={team.id} value={team.id}>
                      {team.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-position" className="text-right">
                Position
              </Label>
              <Select
                value={editPlayer.position}
                onValueChange={(value) => setEditPlayer({ ...editPlayer, position: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a position" />
                </SelectTrigger>
                <SelectContent>
                  {getAvailablePositionsForEdit().map((position) => (
                    <SelectItem key={position.code} value={position.code}>
                      {position.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-age" className="text-right">
                  Age
                </Label>
                <Input
                  id="edit-age"
                  type="number"
                  value={editPlayer.age}
                  onChange={(e) => setEditPlayer({ ...editPlayer, age: e.target.value })}
                  className="col-span-3"
                  placeholder="Age"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="edit-height" className="text-right">
                  Height
                </Label>
                <Input
                   id="edit-height"
                   value={editPlayer.height}
                   onChange={(e) => setEditPlayer({ ...editPlayer, height: e.target.value })}
                   className="col-span-3"
                   placeholder="e.g., 6'2"
                 />
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="edit-weight" className="text-right">
                Weight
              </Label>
              <Input
                id="edit-weight"
                type="number"
                value={editPlayer.weight}
                onChange={(e) => setEditPlayer({ ...editPlayer, weight: e.target.value })}
                className="col-span-3"
                placeholder="Weight in lbs"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">
                Avatar
              </Label>
              <div className="col-span-3">
                <ImageUpload
                  value={editPlayer.photo_url || undefined}
                  onChange={(url) => setEditPlayer({ ...editPlayer, photo_url: url || "" })}
                  onUpload={handleEditAvatarUpload}
                  variant="avatar"
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditPlayer} disabled={editing}>
              {editing ? 'Updating...' : 'Update Player'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Player</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this player? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          {playerToDelete && (
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                Player: <span className="font-medium">{playerToDelete.name}</span>
              </p>
              <p className="text-sm text-muted-foreground">
                Team: <span className="font-medium">{playerToDelete.team_name}</span>
              </p>
            </div>
          )}
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleDeletePlayer}
              disabled={deleting}
            >
              {deleting ? 'Deleting...' : 'Delete Player'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}