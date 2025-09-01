"use client";

import { useState } from "react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowLeft, Trophy } from "lucide-react";
import Link from "next/link";
import { Database } from "@/types/database";

type Organization = Database["public"]["Tables"]["organizations"]["Row"];
type SportType = Organization["sport_type"];

interface NewLeague {
  name: string;
  sport_type: SportType | undefined;
  season: string;
  description: string;
  start_date: string;
  end_date: string;
}

const sportTypes: SportType[] = [
  "Basketball",
  "Football",
  "Flag Football",
  "Soccer",
  "Baseball",
  "Hockey",
  "Volleyball",
  "Tennis",
  "Other",
];

export default function NewLeaguePage() {
  const router = useRouter();
  const { user, userProfile } = useAuth();
  const { isAllowed } = useFeatureGate();
  const canCreateNewLeague = isAllowed("leagues");
  const [loading, setLoading] = useState(false);
  const [newLeague, setNewLeague] = useState<NewLeague>({
    name: "",
    sport_type: undefined,
    season: "",
    description: "",
    start_date: "",
    end_date: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error("You must be logged in to create a league");
      return;
    }

    if (!canCreateNewLeague) {
      toast.error("You don't have permission to create leagues");
      return;
    }

    if (!newLeague.name || !newLeague.sport_type || !newLeague.season) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      // Get user's organizations first
      const userOrgs = await db.getOrganizations(user.id);
      if (userOrgs.length === 0) {
        toast.error("You must be part of an organization to create leagues");
        return;
      }

      const orgId = userOrgs[0].id; // Use first organization for now

      if (!newLeague.sport_type) {
        toast.error("Please select a sport type");
        return;
      }

      await db.createLeague({
        ...newLeague,
        organization_id: orgId,
        sport_type: newLeague.sport_type,
        created_by: user.id,
      });
      toast.success("League created successfully!");
      router.push("/leagues");
    } catch (error) {
      console.error("Error creating league:", error);
      toast.error("Failed to create league. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!canCreateNewLeague) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/leagues">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Leagues
              </Button>
            </Link>
          </div>
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Trophy className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  Access Restricted
                </h3>
                <p className="text-muted-foreground">
                  You don&apos;t have permission to create new leagues.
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
          <Link href="/leagues">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Leagues
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              Create New League
            </h1>
            <p className="text-muted-foreground">
              Set up a new sports league to manage teams and games
            </p>
          </div>
        </div>

        {/* Form */}
        <Card>
          <CardHeader>
            <CardTitle>League Details</CardTitle>
            <CardDescription>
              Enter the basic information for your new league
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name">League Name *</Label>
                  <Input
                    id="name"
                    value={newLeague.name}
                    onChange={(e) =>
                      setNewLeague({ ...newLeague, name: e.target.value })
                    }
                    placeholder="Enter league name"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sport">Sport *</Label>
                  <Select
                    value={newLeague.sport_type}
                    onValueChange={(value) =>
                      setNewLeague({ ...newLeague, sport_type: value as SportType })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select sport" />
                    </SelectTrigger>
                    <SelectContent>
                      {sportTypes.map((sport) => (
                        <SelectItem key={sport} value={sport}>
                          {sport}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="season">Season *</Label>
                  <Input
                    id="season"
                    value={newLeague.season}
                    onChange={(e) =>
                      setNewLeague({ ...newLeague, season: e.target.value })
                    }
                    placeholder="e.g., Spring 2024"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={newLeague.start_date}
                    onChange={(e) =>
                      setNewLeague({ ...newLeague, start_date: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={newLeague.end_date}
                    onChange={(e) =>
                      setNewLeague({ ...newLeague, end_date: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={newLeague.description}
                  onChange={(e) =>
                    setNewLeague({ ...newLeague, description: e.target.value })
                  }
                  placeholder="Enter league description (optional)"
                  rows={3}
                />
              </div>
              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={loading}>
                  {loading ? "Creating..." : "Create League"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/leagues")}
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
