"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useFeatureGate } from "@/hooks/use-feature-gate";
import { db } from "@/lib/database";
import { localStorage } from "@/lib/local-storage";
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
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  UserPlus,
  Search,
  MoreHorizontal,
  Mail,
  Shield,
  Trophy,
  Calendar,
} from "lucide-react";
import { Database } from "@/types/database";

type Coach = {
  id: string;
  full_name: string;
  email: string;
  avatar_url?: string;
  role: 'coach' | 'admin';
  organization_id: string;
  invited_at: string;
  joined_at?: string;
  teams_count: number;
  teams: Array<{
    id: string;
    name: string;
  }>;
};

type Organization = Database["public"]["Tables"]["organizations"]["Row"];

interface InviteCoachForm {
  email: string;
  full_name: string;
  organization_id: string;
  role: 'coach' | 'admin';
}

export default function CoachesPage() {
  const { userProfile } = useAuth();
  const { checkFeature } = useFeatureGate();
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isInviteDialogOpen, setIsInviteDialogOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [inviteForm, setInviteForm] = useState<InviteCoachForm>({
    email: "",
    full_name: "",
    organization_id: "",
    role: "coach",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      // Try to load cached data first
      const cachedOrganizations = localStorage.getCachedOrganizations();
      if (cachedOrganizations && cachedOrganizations.length > 0) {
        setOrganizations(cachedOrganizations);
      }

      // Fetch organizations (pass userProfile.id if available)
      const organizationsData = userProfile?.id ? await db.getOrganizations(userProfile.id) : [];
      if (organizationsData) {
        setOrganizations(organizationsData);
        localStorage.saveOrganizations(organizationsData);
      }

      // Fetch coaches from organization members
      const coachesData = await db.getCoaches();
      if (coachesData) {
        setCoaches(coachesData);
      }
    } catch (error) {
      console.error("Error loading coaches data:", error);
      toast.error("Failed to load coaches data");
    } finally {
      setLoading(false);
    }
  };

  const handleInviteCoach = async () => {
    if (!inviteForm.email || !inviteForm.full_name || !inviteForm.organization_id) {
      toast.error("Please fill in all required fields");
      return;
    }

    // Check feature access (using leagues as a basic permission check)
    const canInviteUsers = checkFeature('leagues');
    if (!canInviteUsers.allowed) {
      toast.error("You don't have permission to invite coaches");
      return;
    }

    try {
      setInviting(true);

      const newCoach = await db.inviteCoach({
        email: inviteForm.email,
        full_name: inviteForm.full_name,
        organization_id: inviteForm.organization_id,
        role: inviteForm.role,
      });

      if (newCoach) {
        // Add to local state
        const updatedCoaches = [...coaches, newCoach];
        setCoaches(updatedCoaches);

        // Reset form and close dialog
        setInviteForm({
          email: "",
          full_name: "",
          organization_id: "",
          role: "coach",
        });
        setIsInviteDialogOpen(false);

        toast.success(`Coach invitation sent to ${inviteForm.email}`);
      }
    } catch (error) {
      console.error("Error inviting coach:", error);
      toast.error("Failed to invite coach");
    } finally {
      setInviting(false);
    }
  };

  const handleRemoveCoach = async (coachId: string) => {
    try {
      await db.removeCoach(coachId);
      const updatedCoaches = coaches.filter(coach => coach.id !== coachId);
      setCoaches(updatedCoaches);
      toast.success("Coach removed successfully");
    } catch (error) {
      console.error("Error removing coach:", error);
      toast.error("Failed to remove coach");
    }
  };

  const filteredCoaches = coaches.filter(coach =>
    coach.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    coach.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    coach.teams.some(team => team.name.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <MainLayout>
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Coaches</h1>
            <p className="text-muted-foreground">
              Manage coaches and their team assignments
            </p>
          </div>
          <Dialog open={isInviteDialogOpen} onOpenChange={setIsInviteDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="mr-2 h-4 w-4" />
                Invite Coach
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite New Coach</DialogTitle>
                <DialogDescription>
                  Send an invitation to a new coach to join your organization.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid gap-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                    placeholder="coach@example.com"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="full_name">Full Name *</Label>
                  <Input
                    id="full_name"
                    value={inviteForm.full_name}
                    onChange={(e) => setInviteForm({ ...inviteForm, full_name: e.target.value })}
                    placeholder="John Doe"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="organization">Organization *</Label>
                  <Select
                    value={inviteForm.organization_id}
                    onValueChange={(value) => setInviteForm({ ...inviteForm, organization_id: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization" />
                    </SelectTrigger>
                    <SelectContent>
                      {organizations.map((org) => (
                        <SelectItem key={org.id} value={org.id}>
                          {org.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Select
                    value={inviteForm.role}
                    onValueChange={(value: 'coach' | 'admin') => setInviteForm({ ...inviteForm, role: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="coach">Coach</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  onClick={() => setIsInviteDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleInviteCoach}
                  disabled={inviting}
                >
                  {inviting ? 'Sending...' : 'Send Invitation'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search coaches, emails, or teams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
          </CardContent>
        </Card>

        {/* Coaches Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Coaches ({filteredCoaches.length})
            </CardTitle>
            <CardDescription>
              Manage your organization's coaches and their team assignments
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="text-muted-foreground">Loading coaches...</div>
              </div>
            ) : filteredCoaches.length === 0 ? (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  {searchQuery ? "No coaches found" : "No coaches yet"}
                </h3>
                <p className="text-muted-foreground mb-4">
                  {searchQuery
                    ? "Try adjusting your search terms."
                    : "Invite coaches to help manage your teams."}
                </p>
                {!searchQuery && (
                  <Button onClick={() => setIsInviteDialogOpen(true)}>
                    <UserPlus className="mr-2 h-4 w-4" />
                    Invite First Coach
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Coach</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Teams</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCoaches.map((coach) => (
                      <TableRow key={coach.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                              {coach.avatar_url ? (
                                <img
                                  src={coach.avatar_url}
                                  alt={coach.full_name}
                                  className="w-8 h-8 rounded-full"
                                />
                              ) : (
                                <span className="text-sm font-medium">
                                  {coach.full_name.split(' ').map(n => n[0]).join('')}
                                </span>
                              )}
                            </div>
                            <div>
                              <div className="font-medium">{coach.full_name}</div>
                              <div className="text-sm text-muted-foreground">
                                {coach.email}
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={coach.role === 'admin' ? 'default' : 'secondary'}>
                            {coach.role === 'admin' ? (
                              <><Shield className="mr-1 h-3 w-3" /> Admin</>
                            ) : (
                              <><Trophy className="mr-1 h-3 w-3" /> Coach</>
                            )}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-wrap gap-1">
                            {coach.teams.length > 0 ? (
                              coach.teams.map((team) => (
                                <Badge key={team.id} variant="outline" className="text-xs">
                                  {team.name}
                                </Badge>
                              ))
                            ) : (
                              <span className="text-sm text-muted-foreground">No teams assigned</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant={coach.joined_at ? 'default' : 'secondary'}>
                            {coach.joined_at ? 'Active' : 'Pending'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm text-muted-foreground">
                            <Calendar className="h-3 w-3" />
                            {coach.joined_at
                              ? new Date(coach.joined_at).toLocaleDateString()
                              : 'Invited ' + new Date(coach.invited_at).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => window.open(`mailto:${coach.email}`, '_blank')}
                              >
                                <Mail className="mr-2 h-4 w-4" />
                                Send Email
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleRemoveCoach(coach.id)}
                                className="text-destructive"
                              >
                                Remove Coach
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}