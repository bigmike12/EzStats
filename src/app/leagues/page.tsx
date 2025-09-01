"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useFeatureGate } from "@/hooks/use-feature-gate";
import { db } from "@/lib/database";
import { localStorage } from "@/lib/local-storage";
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
  Trophy,
  Users,
  Calendar,
  Plus,
  Settings,
  MoreHorizontal,
  Edit,
  Trash2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { NoOrganizationState } from "@/components/organization/no-organization-state";
import { GridSkeleton, PageHeaderSkeleton, StatsCardSkeleton } from "@/components/ui/skeleton-loaders";
import { ImageUpload } from "@/components/ui/image-upload";
import { uploadService } from "@/lib/upload-service";

interface LeagueWithStats {
  id: string;
  name: string;
  sport_type: string;
  season: string;
  status: "active" | "completed" | "upcoming";
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  organization_id: string;
  teams_count: number;
  games_count: number;
}

export default function LeaguesPage() {
  const { user } = useAuth();
  const { canCreateMore, getTierLimits } = useFeatureGate();
  const limits = getTierLimits();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [leagues, setLeagues] = useState<LeagueWithStats[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [editingLeague, setEditingLeague] = useState<LeagueWithStats | null>(null);
  const [leagueToDelete, setLeagueToDelete] = useState<LeagueWithStats | null>(null);
  const [newLeague, setNewLeague] = useState({
    name: "",
    sport_type: "",
    season: "",
    description: "",
    organization_id: "",
    logo_url: "",
  });
  const [editLeague, setEditLeague] = useState({
    name: "",
    sport_type: "",
    season: "",
    description: "",
  });

  // Load leagues data
  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      
      try {
        setLoading(true);
        
        // Get user's organizations first
        const userOrgs = await db.getOrganizations(user.id);
        setOrganizations(userOrgs);
        
        if (userOrgs.length === 0) {
          setLeagues([]);
          return;
        }
        
        const orgId = userOrgs[0].id; // Use first organization for now
        
        // Load leagues
        const leaguesData = await db.getLeagues(orgId);
        
        // Get all teams to count by league_id
        const allTeams = await db.getTeams();
        
        // Enhance leagues with team and game counts
        const leaguesWithStats = await Promise.all(
          leaguesData.map(async (league: Tables<'leagues'>) => {
            const games = await db.getGames({ leagueId: league.id });
            
            // Count teams that have this league_id
            const leagueTeams = allTeams.filter((team: any) => team.league_id === league.id);
            
            // Determine status based on dates and activity
            let status: "active" | "completed" | "upcoming" = "active";
            if (league.end_date && new Date(league.end_date) < new Date()) {
              status = "completed";
            } else if (league.start_date && new Date(league.start_date) > new Date()) {
              status = "upcoming";
            }
            
            return {
              ...league,
              status,
              teams_count: leagueTeams.length,
              games_count: games.length,
            };
          })
        );
        
        setLeagues(leaguesWithStats);
        
        // Set default organization for new leagues
        setNewLeague(prev => ({ ...prev, organization_id: orgId }));
        
      } catch (error) {
        console.error('Error loading leagues data:', error);
        toast.error('Failed to load leagues data');
      } finally {
        setLoading(false);
      }
    };
    
    loadData();
  }, [user]);

  const handleOrganizationCreated = (newOrganization: Organization) => {
    setOrganizations([...organizations, newOrganization]);
    // Reload data after organization is created
    if (user) {
      const loadData = async () => {
        try {
          const leaguesData = await db.getLeagues(newOrganization.id);
          
          // Get all teams to count by league_id
          const allTeams = await db.getTeams();
          
          const leaguesWithStats = await Promise.all(
            leaguesData.map(async (league: Tables<'leagues'>) => {
              const games = await db.getGames({ leagueId: league.id });
              
              // Count teams that have this league_id
              const leagueTeams = allTeams.filter((team: any) => team.league_id === league.id);
              
              let status: "active" | "completed" | "upcoming" = "active";
              if (league.end_date && new Date(league.end_date) < new Date()) {
                status = "completed";
              } else if (league.start_date && new Date(league.start_date) > new Date()) {
                status = "upcoming";
              }
              
              return {
                ...league,
                status,
                teams_count: leagueTeams.length,
                games_count: games.length,
              };
            })
          );
          
          setLeagues(leaguesWithStats);
          setNewLeague({ ...newLeague, organization_id: newOrganization.id });
        } catch (error) {
          console.error("Error loading data after organization creation:", error);
        }
      };
      loadData();
    }
  };

  const canCreateNewLeague = canCreateMore("leagues", leagues.length);

  const handleLogoUpload = async (file: File): Promise<string> => {
    try {
      const result = await uploadService.uploadLogo(file, 'leagues', 'temp');
      return result.url;
    } catch (error) {
      console.error('Logo upload error:', error);
      throw new Error('Failed to upload logo');
    }
  };

  const handleCreateLeague = async () => {
    if (!newLeague.name || !newLeague.sport_type || !newLeague.organization_id || !user) return;
    
    try {
      setCreating(true);
      
      const leagueData = {
        name: newLeague.name,
        sport_type: newLeague.sport_type as 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other',
        season: newLeague.season,
        description: newLeague.description || undefined,
        organization_id: newLeague.organization_id,
        created_by: user.id,
        logo_url: newLeague.logo_url || undefined,
      };
      
      const createdLeague = await db.createLeague(leagueData);
      
      // Add to local state with default stats
      const newLeagueWithStats: LeagueWithStats = {
        ...createdLeague,
        status: "upcoming",
        teams_count: 0,
        games_count: 0,
      };
      
      const updatedLeagues = [...leagues, newLeagueWithStats];
      setLeagues(updatedLeagues);
      
      // Update localStorage with new league data
      localStorage.saveLeagues(updatedLeagues);
      
      setNewLeague({ 
        name: "", 
        sport_type: "", 
        season: "", 
        description: "", 
        organization_id: newLeague.organization_id,
        logo_url: ""
      });
      setIsCreateDialogOpen(false);
      
      toast.success('League created successfully!');
      
    } catch (error) {
      console.error('Error creating league:', error);
      toast.error('Failed to create league');
    } finally {
      setCreating(false);
    }
  };

  const getStatusColor = (status: LeagueWithStats["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      case "upcoming":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const openEditDialog = (league: LeagueWithStats) => {
    setEditingLeague(league);
    setEditLeague({
      name: league.name,
      sport_type: league.sport_type,
      season: league.season,
      description: league.description || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleEditLeague = async () => {
    if (!editingLeague || !editLeague.name || !editLeague.sport_type) return;
    
    try {
      const updatedLeague = await db.updateLeague(editingLeague.id, {
        name: editLeague.name,
        sport_type: editLeague.sport_type as 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other',
        season: editLeague.season,
        description: editLeague.description || undefined,
      });
      
      // Update local state
      setLeagues(leagues.map(league => 
        league.id === editingLeague.id 
          ? { ...league, ...updatedLeague }
          : league
      ));
      
      setIsEditDialogOpen(false);
      setEditingLeague(null);
      toast.success('League updated successfully');
    } catch (error) {
      console.error('Error updating league:', error);
      toast.error('Failed to update league');
    }
  };

  const openDeleteConfirm = (league: LeagueWithStats) => {
    setLeagueToDelete(league);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteLeague = async () => {
    if (!leagueToDelete) return;
    
    try {
      await db.deleteLeague(leagueToDelete.id);
      
      // Remove from local state
      const updatedLeagues = leagues.filter(league => league.id !== leagueToDelete.id);
      setLeagues(updatedLeagues);
      
      // Update localStorage with remaining leagues data
      localStorage.saveLeagues(updatedLeagues);
      
      setDeleteConfirmOpen(false);
      setLeagueToDelete(null);
      toast.success('League deleted successfully');
    } catch (error) {
      console.error('Error deleting league:', error);
      toast.error('Failed to delete league');
    }
  };

  const handleLeagueSettings = (leagueId: string) => {
    // Navigate to league settings page
    window.location.href = `/leagues/${leagueId}?tab=settings`;
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Leagues</h1>
              <p className="text-muted-foreground">
                Manage your sports leagues and competitions
              </p>
            </div>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading leagues...</p>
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
              <h1 className="text-3xl font-bold tracking-tight">Leagues</h1>
              <p className="text-muted-foreground">
                Manage your sports leagues and competitions
              </p>
            </div>
          </div>
          <NoOrganizationState 
            title="No Organization Found"
            description="You need to create or join an organization before you can manage leagues."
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
            <h1 className="text-3xl font-bold tracking-tight">Leagues</h1>
            <p className="text-muted-foreground">
              Manage your sports leagues and competitions
            </p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button disabled={!canCreateNewLeague}>
                <Plus className="mr-2 h-4 w-4" />
                Create League
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Create New League</DialogTitle>
                <DialogDescription>
                  Set up a new sports league to manage teams and games.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">League Name</Label>
                  <Input
                    id="name"
                    value={newLeague.name}
                    onChange={(e) =>
                      setNewLeague({ ...newLeague, name: e.target.value })
                    }
                    placeholder="Enter league name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="sport_type">Sport</Label>
                  <Select
                    value={newLeague.sport_type}
                    onValueChange={(value) =>
                      setNewLeague({ ...newLeague, sport_type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select sport" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Basketball">Basketball</SelectItem>
                      <SelectItem value="Soccer">Soccer</SelectItem>
                      <SelectItem value="Baseball">Baseball</SelectItem>
                      <SelectItem value="Football">Football</SelectItem>
                      <SelectItem value="Flag Football">Flag Football</SelectItem>
                      <SelectItem value="Hockey">Hockey</SelectItem>
                      <SelectItem value="Volleyball">Volleyball</SelectItem>
                      <SelectItem value="Tennis">Tennis</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="season">Season</Label>
                  <Input
                    id="season"
                    value={newLeague.season}
                    onChange={(e) =>
                      setNewLeague({ ...newLeague, season: e.target.value })
                    }
                    placeholder="e.g., Spring 2024"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    value={newLeague.description}
                    onChange={(e) =>
                      setNewLeague({ ...newLeague, description: e.target.value })
                    }
                    placeholder="Brief description of the league"
                    rows={3}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>League Logo (Optional)</Label>
                  <ImageUpload
                    value={newLeague.logo_url}
                    onChange={(url) => setNewLeague({ ...newLeague, logo_url: url || "" })}
                    onUpload={handleLogoUpload}
                    variant="logo"
                    placeholder="Upload a logo for your league"
                    disabled={creating}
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
                  onClick={handleCreateLeague}
                  disabled={!newLeague.name || !newLeague.sport_type || !newLeague.organization_id || creating}
                >
                  {creating ? 'Creating...' : 'Create League'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Usage Stats */}
        <Card>
          <CardHeader>
            <CardTitle>League Usage</CardTitle>
            <CardDescription>
              Track your league usage against your plan limits
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Leagues Created</span>
              <span className="text-sm text-muted-foreground">
                {leagues.length} / {limits?.leagues === -1 ? "∞" : limits?.leagues || 0}
              </span>
            </div>
            {!canCreateNewLeague && (
              <p className="mt-2 text-sm text-amber-600">
                You&apos;ve reached your league limit. Upgrade your plan to create more leagues.
              </p>
            )}

        {/* Edit League Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Edit League</DialogTitle>
              <DialogDescription>
                Update the league information.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">League Name</Label>
                <Input
                  id="edit-name"
                  value={editLeague.name}
                  onChange={(e) =>
                    setEditLeague({ ...editLeague, name: e.target.value })
                  }
                  placeholder="Enter league name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-sport_type">Sport</Label>
                <Select
                  value={editLeague.sport_type}
                  onValueChange={(value) =>
                    setEditLeague({ ...editLeague, sport_type: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select sport" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Basketball">Basketball</SelectItem>
                    <SelectItem value="Soccer">Soccer</SelectItem>
                    <SelectItem value="Baseball">Baseball</SelectItem>
                    <SelectItem value="Football">Football</SelectItem>
                    <SelectItem value="Flag Football">Flag Football</SelectItem>
                    <SelectItem value="Hockey">Hockey</SelectItem>
                    <SelectItem value="Volleyball">Volleyball</SelectItem>
                    <SelectItem value="Tennis">Tennis</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-season">Season</Label>
                <Input
                  id="edit-season"
                  value={editLeague.season}
                  onChange={(e) =>
                    setEditLeague({ ...editLeague, season: e.target.value })
                  }
                  placeholder="e.g., Spring 2024"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-description">Description (Optional)</Label>
                <Textarea
                  id="edit-description"
                  value={editLeague.description}
                  onChange={(e) =>
                    setEditLeague({ ...editLeague, description: e.target.value })
                  }
                  placeholder="Brief description of the league"
                  rows={3}
                />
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
                onClick={handleEditLeague}
                disabled={!editLeague.name || !editLeague.sport_type}
              >
                Update League
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Delete League</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete this league? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <p className="text-sm text-muted-foreground">
                League: <span className="font-semibold">{leagueToDelete?.name}</span>
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                This will permanently delete the league and all associated data.
              </p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setDeleteConfirmOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteLeague}
              >
                Delete League
              </Button>
            </div>
          </DialogContent>
        </Dialog>
          </CardContent>
        </Card>

        {/* Leagues Grid */}
        {loading ? (
          <>
            <GridSkeleton items={6} columns={3} />
          </>
        ) : leagues.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Trophy className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No leagues yet</h3>
              <p className="text-muted-foreground text-center mb-4">
                Create your first league to start managing teams and games.
              </p>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                disabled={!canCreateNewLeague}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Your First League
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {leagues.map((league) => (
              <Card key={league.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="text-lg">{league.name}</CardTitle>
                      <CardDescription>{league.sport_type} • {league.season}</CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(league)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit League
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleLeagueSettings(league.id)}>
                          <Settings className="mr-2 h-4 w-4" />
                          Settings
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-red-600" onClick={() => openDeleteConfirm(league)}>
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete League
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <Badge className={cn("w-fit", getStatusColor(league.status))}>
                    {league.status.charAt(0).toUpperCase() + league.status.slice(1)}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  {league.description && (
                    <p className="text-sm text-muted-foreground">
                      {league.description}
                    </p>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{league.teams_count} teams</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm">{league.games_count} games</span>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <Button asChild size="sm" className="flex-1">
                      <Link href={`/leagues/${league.id}`}>
                        View Details
                      </Link>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="flex-1">
                      <Link href={`/leagues/${league.id}/teams`}>
                        Manage Teams
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}