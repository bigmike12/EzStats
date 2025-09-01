"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useFeatureGate } from "@/hooks/use-feature-gate";
import { db } from "@/lib/database";
import { toast } from "sonner";
import { Database } from "@/types/database";

type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
type Organization = Database['public']['Tables']['organizations']['Row']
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Users,
  Plus,
  Settings,
  MoreHorizontal,
  Edit,
  Trash2,
  UserPlus,
  RefreshCw,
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
import { NoOrganizationState } from "@/components/organization/no-organization-state";
import { GridSkeleton } from "@/components/ui/skeleton-loaders";
import { ImageUpload } from "@/components/ui/image-upload";
import { uploadService } from "@/lib/upload-service";
import { localStorage } from "@/lib/local-storage";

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
  league_id: string | null;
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

interface League {
  id: string;
  name: string;
  organization_id: string;
}

interface Coach {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  role: string;
}

export default function TeamsPage() {
  const { user } = useAuth();
  const { canCreateMore, getTierLimits } = useFeatureGate();
  const limits = getTierLimits();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [teams, setTeams] = useState<TeamWithStats[]>([]);
  const [leagues, setLeagues] = useState<League[]>([]);
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editingTeam, setEditingTeam] = useState<TeamWithStats | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [teamToDelete, setTeamToDelete] = useState<TeamWithStats | null>(null);
  const [newTeam, setNewTeam] = useState({
    name: "",
    organization_id: "",
    league_id: "",
    description: "",
    logo_url: "",
    coach_id: "",
  });
  const [editTeam, setEditTeam] = useState({
    name: "",
    description: "",
    logo_url: "",
    coach_id: "",
  });

  // Load teams and leagues data
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        
        // Always fetch fresh data from database
        // Get user's organizations first
        const userOrgs = await db.getOrganizations(user.id);
        setOrganizations(userOrgs);
        localStorage.saveOrganizations(userOrgs);
        
        if (userOrgs.length === 0) {
          setTeams([]);
          setLeagues([]);
          setCoaches([]);
          return;
        }
        
        const orgId = userOrgs[0].id; // Use first organization for now
        
        // Load teams, leagues, and coaches in parallel
        const [teamsData, leaguesData, coachesData] = await Promise.all([
          db.getTeams(orgId),
          db.getLeagues(orgId),
          db.getCoaches(orgId)
        ]);
        
        // Enhance teams with stats and player counts
        const teamsWithStats = teamsData.map((team: any) => {
          return {
            ...team,
            players_count: team.players ? team.players.length : 0,
            wins: 0,
            losses: 0,
            draws: 0,
          };
        });
        
        setTeams(teamsWithStats);
        setLeagues(leaguesData);
        setCoaches(coachesData);
        
        // Save to localStorage for backup
        localStorage.saveTeams(teamsWithStats);
        localStorage.saveLeagues(leaguesData);
        
        // Set default organization for new teams
        setNewTeam(prev => ({ ...prev, organization_id: orgId }));
        
      } catch (error) {
        console.error('Error loading teams data:', error);
        toast.error('Failed to load teams data');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [user]);

  // Add refresh function to reload data
  const refreshData = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      
      // Get user's organizations first
      const userOrgs = await db.getOrganizations(user.id);
      setOrganizations(userOrgs);
      
      if (userOrgs.length === 0) {
        setTeams([]);
        setLeagues([]);
        setCoaches([]);
        return;
      }
      
      const orgId = userOrgs[0].id;
      
      // Load fresh data from database
      const [teamsData, leaguesData, coachesData] = await Promise.all([
        db.getTeams(orgId),
        db.getLeagues(orgId),
        db.getCoaches(orgId)
      ]);
      
      // Enhance teams with stats and player counts
      const teamsWithStats = teamsData.map((team: any) => {
        return {
          ...team,
          players_count: team.players ? team.players.length : 0,
          wins: 0,
          losses: 0,
          draws: 0,
        };
      });
      
      setTeams(teamsWithStats);
      setLeagues(leaguesData);
      setCoaches(coachesData);
      
      // Update localStorage
      localStorage.saveTeams(teamsWithStats);
      localStorage.saveLeagues(leaguesData);
      
    } catch (error) {
      console.error('Error refreshing teams data:', error);
      toast.error('Failed to refresh teams data');
    } finally {
      setLoading(false);
    }
  };

  const handleOrganizationCreated = (newOrganization: Organization) => {
    setOrganizations([...organizations, newOrganization]);
    // Reload data after organization is created
    if (user) {
      const loadData = async () => {
        try {
          const [teamsData, leaguesData, coachesData] = await Promise.all([
            db.getTeams(newOrganization.id),
            db.getLeagues(newOrganization.id),
            db.getCoaches(newOrganization.id)
          ]);
          
          const teamsWithStats = teamsData.map((team: any) => {
            return {
              ...team,
              players_count: team.players ? team.players.length : 0,
              wins: 0,
              losses: 0,
              draws: 0,
            };
          });
          
          setTeams(teamsWithStats);
          setLeagues(leaguesData);
          setCoaches(coachesData);
          
          // Update localStorage with new data
          localStorage.saveTeams(teamsWithStats);
          localStorage.saveLeagues(leaguesData);
          
          setNewTeam({ ...newTeam, organization_id: newOrganization.id });
        } catch (error) {
          console.error("Error loading data after organization creation:", error);
        }
      };
      loadData();
    }
  };

  const canCreateNewTeam = canCreateMore("teams_per_league", teams.length);

  const handleLogoUpload = async (file: File): Promise<string> => {
    try {
      const result = await uploadService.uploadLogo(file, 'teams', 'temp');
      return result.url;
    } catch (error) {
      console.error('Logo upload error:', error);
      throw new Error('Failed to upload logo');
    }
  };

  const handleCreateTeam = async () => {
    if (!newTeam.name || !newTeam.organization_id) return;
    
    try {
      setCreating(true);
      
      const teamData = {
         name: newTeam.name,
         organization_id: newTeam.organization_id,
         league_id: newTeam.league_id || undefined,
         description: newTeam.description || undefined,
         logo_url: newTeam.logo_url || undefined,
         coach_id: newTeam.coach_id || undefined,
       };
      
      const createdTeam = await db.createTeam(teamData);
      
      setNewTeam({ name: "", organization_id: newTeam.organization_id, league_id: "", description: "", logo_url: "", coach_id: "" });
      setIsCreateDialogOpen(false);
      
      toast.success('Team created successfully!');
      
      // Refresh data to show latest updates from database
      await refreshData();
      
    } catch (error) {
      console.error('Error creating team:', error);
      toast.error('Failed to create team');
    } finally {
      setCreating(false);
    }
  };

  const handleEditTeam = async () => {
    if (!editingTeam || !editTeam.name) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setCreating(true);
      const updatedTeam = await db.updateTeam(editingTeam.id, {
        name: editTeam.name,
        description: editTeam.description || null,
        logo_url: editTeam.logo_url || null,
        coach_id: editTeam.coach_id || null,
      });

      toast.success('Team updated successfully!');
      setIsEditDialogOpen(false);
      setEditingTeam(null);
      setEditTeam({ name: "", description: "", logo_url: "", coach_id: "" });
      
      // Refresh data to show latest updates from database
      await refreshData();
    } catch (error) {
      console.error('Error updating team:', error);
      toast.error('Failed to update team');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTeam = async () => {
    if (!teamToDelete) return;

    try {
      setDeleting(teamToDelete.id);
      await db.deleteTeam(teamToDelete.id);
      
      toast.success('Team deleted successfully!');
      setDeleteConfirmOpen(false);
      setTeamToDelete(null);
      
      // Refresh data to show latest updates from database
      await refreshData();
    } catch (error) {
      console.error('Error deleting team:', error);
      toast.error('Failed to delete team');
    } finally {
      setDeleting(null);
    }
  };

  const openDeleteConfirm = (team: TeamWithStats) => {
    setTeamToDelete(team);
    setDeleteConfirmOpen(true);
  };

  const openEditDialog = (team: TeamWithStats) => {
    setEditingTeam(team);
    setEditTeam({
      name: team.name,
      description: team.description || "",
      logo_url: team.logo_url || "",
      coach_id: team.coach_id || "",
    });
    setIsEditDialogOpen(true);
  };

  const getWinRate = (team: TeamWithStats) => {
    const totalGames = team.wins + team.losses + team.draws;
    if (totalGames === 0) return 0;
    return Math.round((team.wins / totalGames) * 100);
  };

  const getTeamLeagueName = (team: TeamWithStats) => {
    // First try league_teams relationship
    if (team.league_teams && team.league_teams.length > 0) {
      return team.league_teams[0].leagues.name;
    }
    // Then try direct league_id lookup
    if (team.league_id) {
      const league = leagues.find(l => l.id === team.league_id);
      return league?.name || 'Unknown League';
    }
    return 'No league assigned';
  };

  const filteredTeams = teams.filter((team) => {
    if (activeTab === "all") return true;
    // Filter by league if team is in that league
    return team.league_teams?.some(lt => lt.leagues.id === activeTab);
  });
  
  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
              <p className="text-muted-foreground">
                Manage your teams, rosters, and performance
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading teams...</p>
            </div>
          </div>
        </div>
      </MainLayout>
    );
  }

  // Show no organization state if user has no organizations
  if (!loading && organizations.length === 0) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
              <p className="text-muted-foreground">
                Manage your teams, rosters, and performance
              </p>
            </div>
          </div>
          <NoOrganizationState 
            title="No Organization Found"
            description="You need to create or join an organization before you can manage teams."
            onOrganizationCreated={handleOrganizationCreated}
          />
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Teams</h1>
            <p className="text-muted-foreground">
              Manage your teams, rosters, and performance
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={refreshData}
              disabled={loading}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canCreateNewTeam}>
                <Plus className="mr-2 h-4 w-4" />
                Create Team
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New Team</DialogTitle>
                <DialogDescription>
                  Add a new team to one of your leagues.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="team-name">Team Name</Label>
                  <Input
                    id="team-name"
                    value={newTeam.name}
                    onChange={(e) =>
                      setNewTeam({ ...newTeam, name: e.target.value })
                    }
                    placeholder="Enter team name"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="team-league">League (Optional)</Label>
                  <Select
                    value={newTeam.league_id || 'no-league'}
                    onValueChange={(value) =>
                      setNewTeam({ ...newTeam, league_id: value === 'no-league' ? null : (value as string) })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a league" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-league">No league</SelectItem>
                      {leagues
                        .filter(league => league.organization_id === newTeam.organization_id)
                        .map((league) => (
                        <SelectItem key={league.id} value={league.id}>
                          {league.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="team-description">Description (Optional)</Label>
                  <Textarea
                    id="team-description"
                    value={newTeam.description}
                    onChange={(e) =>
                      setNewTeam({ ...newTeam, description: e.target.value })
                    }
                    placeholder="Brief description of the team"
                    rows={3}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Team Logo (Optional)</Label>
                  <ImageUpload
                    value={newTeam.logo_url}
                    onChange={(url) => setNewTeam({ ...newTeam, logo_url: url || "" })}
                    onUpload={handleLogoUpload}
                    variant="logo"
                    placeholder="Upload a logo for your team"
                    disabled={creating}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="team-coach">Coach (Optional)</Label>
                  <Select
                    value={newTeam.coach_id || 'no-coach'}
                    onValueChange={(value) => setNewTeam({ ...newTeam, coach_id: value === 'no-coach' ? null : (value as string) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a coach" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-coach">No Coach</SelectItem>
                      {coaches.map((coach) => (
                        <SelectItem key={coach.id} value={coach.user_id}>
                          {coach.full_name} ({coach.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                  disabled={!newTeam.name || !newTeam.organization_id || creating}
                >
                  {creating ? 'Creating...' : 'Create Team'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
          </div>
          
          {/* Edit Team Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Edit Team</DialogTitle>
                <DialogDescription>
                  Update team information.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-team-name">Team Name</Label>
                  <Input
                    id="edit-team-name"
                    value={editTeam.name}
                    onChange={(e) =>
                      setEditTeam({ ...editTeam, name: e.target.value })
                    }
                    placeholder="Enter team name"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="edit-team-description">Description (Optional)</Label>
                  <Textarea
                    id="edit-team-description"
                    value={editTeam.description}
                    onChange={(e) =>
                      setEditTeam({ ...editTeam, description: e.target.value })
                    }
                    placeholder="Brief description of the team"
                    rows={3}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Team Logo (Optional)</Label>
                  <ImageUpload
                    value={editTeam.logo_url}
                    onChange={(url) => setEditTeam({ ...editTeam, logo_url: url || "" })}
                    onUpload={handleLogoUpload}
                    variant="logo"
                    placeholder="Upload a logo for your team"
                    disabled={creating}
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="edit-team-coach">Coach (Optional)</Label>
                  <Select
                    value={editTeam.coach_id || 'no-coach'}
                    onValueChange={(value) => setEditTeam({ ...editTeam, coach_id: value === 'no-coach' ? null : (value as string) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a coach" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-coach">No Coach</SelectItem>
                      {coaches.map((coach) => (
                        <SelectItem key={coach.id} value={coach.user_id}>
                          {coach.full_name} ({coach.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleEditTeam}
                  disabled={!editTeam.name || creating}
                >
                  {creating ? 'Updating...' : 'Update Team'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Usage Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Team Usage</CardTitle>
            <CardDescription>
              Track your team usage across all leagues
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Teams Created</span>
              <span className="text-sm text-muted-foreground">
                {teams.length} total teams
              </span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm font-medium">Per League Limit</span>
              <span className="text-sm text-muted-foreground">
                {limits?.teams_per_league === -1 ? "∞" : limits?.teams_per_league || 0} teams per league
              </span>
            </div>
            {!canCreateNewTeam && (
              <p className="mt-2 text-sm text-amber-600">
                You&apos;ve reached your team limit for some leagues. Upgrade your plan to create more teams.
              </p>
            )}
          </CardContent>
        </Card>

        {/* Teams Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All Teams ({teams.length})</TabsTrigger>
            {leagues.map((league) => {
              const leagueTeams = teams.filter(t => 
                t.league_teams?.some(lt => lt.leagues.id === league.id)
              );
              return (
                <TabsTrigger key={league.id} value={league.id}>
                  {league.name} ({leagueTeams.length})
                </TabsTrigger>
              );
            })}
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {loading ? (
              <GridSkeleton items={6} columns={3} />
            ) : filteredTeams.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {activeTab === "all" ? "No teams yet" : "No teams in this league"}
                  </h3>
                  <p className="text-muted-foreground text-center mb-4">
                    {activeTab === "all" 
                      ? "Create your first team to start managing players and games."
                      : "Add teams to this league to get started."
                    }
                  </p>
                  <Button
                    onClick={() => setIsCreateDialogOpen(true)}
                    disabled={!canCreateNewTeam}
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Create Team
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTeams.map((team) => (
                  <Card key={team.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          {team.logo_url && (
                            <div className="flex-shrink-0">
                              <img
                                src={team.logo_url}
                                alt={`${team.name} logo`}
                                className="w-12 h-12 rounded-lg object-cover border"
                              />
                            </div>
                          )}
                          <div className="space-y-1">
                            <CardTitle className="text-lg">{team.name}</CardTitle>
                            <CardDescription>
                              {getTeamLeagueName(team)}
                            </CardDescription>
                            {team.season && (
                              <p className="text-sm text-muted-foreground">
                                Season: {team.season}
                              </p>
                            )}
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openEditDialog(team)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit Team
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/teams/${team.id}/players`}>
                                <UserPlus className="mr-2 h-4 w-4" />
                                Add Players
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild>
                              <Link href={`/teams/${team.id}?tab=settings`}>
                                <Settings className="mr-2 h-4 w-4" />
                                Settings
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600" 
                              onClick={() => openDeleteConfirm(team)}
                              disabled={deleting === team.id}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              {deleting === team.id ? 'Deleting...' : 'Delete Team'}
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {team.description && (
                        <p className="text-sm text-muted-foreground">
                          {team.description}
                        </p>
                      )}
                      
                      {/* Team Stats */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">{team.wins}</div>
                          <div className="text-xs text-muted-foreground">Wins</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-red-600">{team.losses}</div>
                          <div className="text-xs text-muted-foreground">Losses</div>
                        </div>
                      </div>
                      
                      {team.draws > 0 && (
                        <div className="text-center">
                          <div className="text-2xl font-bold text-yellow-600">{team.draws}</div>
                          <div className="text-xs text-muted-foreground">Draws</div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-sm">
                        <span>Win Rate</span>
                        <Badge variant="outline">{getWinRate(team)}%</Badge>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <span>Players</span>
                        <span className="text-muted-foreground">{team.players_count}</span>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button asChild size="sm" className="flex-1">
                          <Link href={`/teams/${team.id}`}>
                            View Details
                          </Link>
                        </Button>
                        <Button asChild variant="outline" size="sm" className="flex-1">
                          <Link href={`/teams/${team.id}/players`}>
                            <Users className="mr-1 h-3 w-3" />
                            Players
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

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Team</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this team? This action cannot be undone.
              {teamToDelete && (
                <span className="block mt-2 font-medium text-foreground">
                  Team: {teamToDelete.name}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end space-x-2 mt-6">
            <Button
              variant="outline"
              onClick={() => setDeleteConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteTeam}
              disabled={deleting === teamToDelete?.id}
            >
              {deleting === teamToDelete?.id ? "Deleting..." : "Delete Team"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}