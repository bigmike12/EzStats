"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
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
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Users,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  ArrowLeft,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { Database } from "@/types/database";
import { ImageUpload } from "@/components/ui/image-upload";
import { SPORT_POSITIONS, getPositionsBySport, SportType } from "@/lib/positions";
import { uploadService } from "@/lib/upload-service";

type Player = Database['public']['Tables']['players']['Row'];

type Team = Database['public']['Tables']['teams']['Row'] & {
  leagues?: {
    id: string;
    name: string;
    sport_type: string;
  };
};

export default function TeamPlayersPage() {
  const params = useParams();
  const { user } = useAuth();
  const teamId = params.id as string;
  
  const [team, setTeam] = useState<Team | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddPlayerOpen, setIsAddPlayerOpen] = useState(false);
  const [isEditPlayerOpen, setIsEditPlayerOpen] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [newPlayer, setNewPlayer] = useState({
    first_name: "",
    last_name: "",
    jersey_number: "",
    position: "",
    photo_url: "",
  });
  const [editPlayer, setEditPlayer] = useState({
    first_name: "",
    last_name: "",
    jersey_number: "",
    position: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (teamId && user) {
      loadTeamAndPlayers();
    }
  }, [teamId, user]);

  const loadTeamAndPlayers = async () => {
    try {
      setLoading(true);
      
      // Load team details
      const teamData = await db.getTeam(teamId);
      setTeam(teamData);
      
      // Load team players
      const playersData = await db.getPlayers(teamId);
      setPlayers(playersData);
    } catch (error) {
      console.error('Error loading team and players:', error);
      toast.error('Failed to load team data');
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

  const handleAddPlayer = async () => {
    if (!newPlayer.first_name.trim() || !newPlayer.last_name.trim()) {
      toast.error('First name and last name are required');
      return;
    }

    try {
      setSaving(true);
      
      const playerData = {
        first_name: newPlayer.first_name.trim(),
        last_name: newPlayer.last_name.trim(),
        team_id: teamId,
        jersey_number: newPlayer.jersey_number ? parseInt(newPlayer.jersey_number) : null,
        position: newPlayer.position || null,
        photo_url: newPlayer.photo_url || null,
      };

      await db.createPlayer(playerData);
      
      toast.success('Player added successfully!');
      setIsAddPlayerOpen(false);
      setNewPlayer({ first_name: "", last_name: "", jersey_number: "", position: "", photo_url: "" });
      loadTeamAndPlayers();
    } catch (error) {
      console.error('Error adding player:', error);
      toast.error('Failed to add player');
    } finally {
      setSaving(false);
    }
  };

  const handleRemovePlayer = async (playerId: string) => {
    if (!confirm('Are you sure you want to remove this player from the team?')) {
      return;
    }

    try {
      await db.deletePlayer(playerId);
      toast.success('Player removed successfully');
      loadTeamAndPlayers();
    } catch (error) {
      console.error('Error removing player:', error);
      toast.error('Failed to remove player');
    }
  };

  const openEditPlayer = (player: Player) => {
    setEditingPlayer(player);
    setEditPlayer({
      first_name: player.first_name,
      last_name: player.last_name,
      jersey_number: player.jersey_number?.toString() || "",
      position: player.position || "",
    });
    setIsEditPlayerOpen(true);
  };

  const handleEditPlayer = async () => {
    if (!editingPlayer || !editPlayer.first_name.trim() || !editPlayer.last_name.trim()) {
      toast.error('First name and last name are required');
      return;
    }

    try {
      setSaving(true);
      
      const playerData = {
        first_name: editPlayer.first_name.trim(),
        last_name: editPlayer.last_name.trim(),
        jersey_number: editPlayer.jersey_number ? parseInt(editPlayer.jersey_number) : null,
        position: editPlayer.position || null,
      };

      await db.updatePlayer(editingPlayer.id, playerData);
      
      toast.success('Player updated successfully!');
      setIsEditPlayerOpen(false);
      setEditingPlayer(null);
      loadTeamAndPlayers();
    } catch (error) {
      console.error('Error updating player:', error);
      toast.error('Failed to update player');
    } finally {
      setSaving(false);
    }
  };

  const getPlayerInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!team) {
    return (
      <MainLayout>
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Team Not Found</h1>
            <p className="text-gray-600 mb-4">The team you're looking for doesn't exist.</p>
            <Button asChild>
              <Link href="/teams">Back to Teams</Link>
            </Button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/teams/${teamId}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Team
              </Link>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{team.name} Players</h1>
              <p className="text-gray-600">Manage your team roster</p>
            </div>
          </div>
          
          <Dialog open={isAddPlayerOpen} onOpenChange={setIsAddPlayerOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Player
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Player</DialogTitle>
                <DialogDescription>
                  Add a new player to {team.name}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-4">
                <div className="flex justify-center mb-4">
                  <ImageUpload
                    value={newPlayer.photo_url}
                    onChange={(url) => setNewPlayer({ ...newPlayer, photo_url: url || "" })}
                    onUpload={handleAvatarUpload}
                    variant="avatar"
                    placeholder="Upload player headshot"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="first_name">First Name *</Label>
                    <Input
                      id="first_name"
                      value={newPlayer.first_name}
                      onChange={(e) => setNewPlayer({ ...newPlayer, first_name: e.target.value })}
                      placeholder="First name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="last_name">Last Name *</Label>
                    <Input
                      id="last_name"
                      value={newPlayer.last_name}
                      onChange={(e) => setNewPlayer({ ...newPlayer, last_name: e.target.value })}
                      placeholder="Last name"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="jersey">Jersey Number</Label>
                    <Input
                      id="jersey"
                      type="number"
                      value={newPlayer.jersey_number}
                      onChange={(e) => setNewPlayer({ ...newPlayer, jersey_number: e.target.value })}
                      placeholder="#"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="position">Position</Label>
                    <Select
                      value={newPlayer.position}
                      onValueChange={(value) => setNewPlayer({ ...newPlayer, position: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Position" />
                      </SelectTrigger>
                      <SelectContent>
                         {getPositionsBySport((team?.leagues?.sport_type as SportType) || 'Basketball').map((position) => (
                           <SelectItem key={position.code} value={position.name}>
                             {position.name}
                           </SelectItem>
                         ))}
                       </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setIsAddPlayerOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddPlayer}
                  disabled={saving || !newPlayer.first_name.trim() || !newPlayer.last_name.trim()}
                >
                  {saving ? "Adding..." : "Add Player"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          {/* Edit Player Dialog */}
          <Dialog open={isEditPlayerOpen} onOpenChange={setIsEditPlayerOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Edit Player</DialogTitle>
                <DialogDescription>
                  Update player information for your team.
                </DialogDescription>
              </DialogHeader>
              
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-first-name">First Name *</Label>
                    <Input
                      id="edit-first-name"
                      value={editPlayer.first_name}
                      onChange={(e) => setEditPlayer({ ...editPlayer, first_name: e.target.value })}
                      placeholder="First name"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-last-name">Last Name *</Label>
                    <Input
                      id="edit-last-name"
                      value={editPlayer.last_name}
                      onChange={(e) => setEditPlayer({ ...editPlayer, last_name: e.target.value })}
                      placeholder="Last name"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="edit-jersey-number">Jersey Number</Label>
                    <Input
                      id="edit-jersey-number"
                      type="number"
                      value={editPlayer.jersey_number}
                      onChange={(e) => setEditPlayer({ ...editPlayer, jersey_number: e.target.value })}
                      placeholder="Jersey #"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="edit-position">Position</Label>
                    <Input
                      id="edit-position"
                      value={editPlayer.position}
                      onChange={(e) => setEditPlayer({ ...editPlayer, position: e.target.value })}
                      placeholder="Position"
                    />
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end space-x-2 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setIsEditPlayerOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEditPlayer}
                  disabled={saving || !editPlayer.first_name.trim() || !editPlayer.last_name.trim()}
                >
                  {saving ? "Updating..." : "Update Player"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Players Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 mr-2" />
              Team Roster ({players.length} players)
            </CardTitle>
            <CardDescription>
              Manage players on your team roster
            </CardDescription>
          </CardHeader>
          <CardContent>
            {players.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No players yet</h3>
                <p className="text-gray-600 mb-4">Add your first player to get started</p>
                <Button onClick={() => setIsAddPlayerOpen(true)}>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Add Player
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Player</TableHead>
                    <TableHead>Jersey #</TableHead>
                    <TableHead>Position</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {players.map((player) => {
                    return (
                      <TableRow key={player.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-3">
                             <Avatar className="h-8 w-8">
                               <AvatarImage src={(player as any).photo_url || undefined} />
                               <AvatarFallback className="text-xs">
                                 {getPlayerInitials(player.first_name, player.last_name)}
                               </AvatarFallback>
                             </Avatar>
                             <span>{player.first_name} {player.last_name}</span>
                           </div>
                        </TableCell>
                        <TableCell>
                          {player.jersey_number !== null && player.jersey_number !== undefined ? (
                            <Badge variant="outline">#{player.jersey_number}</Badge>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {player.position || <span className="text-gray-400">-</span>}
                        </TableCell>
                        <TableCell>
                          <span className="text-gray-400">-</span>
                        </TableCell>
                        <TableCell>
                          <Badge variant={player.is_active ? "default" : "secondary"}>
                            {player.is_active ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openEditPlayer(player)}>
                                <Edit className="h-4 w-4 mr-2" />
                                Edit Player
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-red-600"
                                onClick={() => handleRemovePlayer(player.id)}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Remove from Team
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}