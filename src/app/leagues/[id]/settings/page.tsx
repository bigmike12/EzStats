"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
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
import { ArrowLeft, Save, Upload } from "lucide-react";
import Link from "next/link";
import { ImageUpload } from "@/components/ui/image-upload";
import { uploadService } from "@/lib/upload-service";

interface LeagueSettings {
  id: string;
  name: string;
  description: string | null;
  season: string | null;
  start_date: string | null;
  end_date: string | null;
  sport_type: string;
  logo_url: string | null;
  is_active: boolean;
}

const sportTypes = [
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

export default function LeagueSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const leagueId = params.id as string;
  const { user } = useAuth();
  const [league, setLeague] = useState<LeagueSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    season: "",
    start_date: "",
    end_date: "",
    sport_type: "",
    logo_url: "",
  });

  // Load league data
  useEffect(() => {
    const loadLeague = async () => {
      try {
        setLoading(true);
        const response = await fetch(`/api/leagues/${leagueId}`);

        if (!response.ok) {
          if (response.status === 404) {
            toast.error("League not found");
            router.push("/leagues");
            return;
          }
          throw new Error("Failed to load league");
        }

        const data = await response.json();
        setLeague(data);
        setFormData({
          name: data.name || "",
          description: data.description || "",
          season: data.season || "",
          start_date: data.start_date || "",
          end_date: data.end_date || "",
          sport_type: data.sport_type || "",
          logo_url: data.logo_url || "",
        });
      } catch (error) {
        console.error("Error loading league:", error);
        toast.error("Failed to load league settings");
      } finally {
        setLoading(false);
      }
    };

    if (leagueId) {
      loadLeague();
    }
  }, [leagueId, router]);

  const handleSave = async () => {
    if (!league) return;

    try {
      setSaving(true);
      const response = await fetch(`/api/leagues/${leagueId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error("Failed to update league");
      }

      const updatedLeague = await response.json();
      setLeague(updatedLeague);
      toast.success("League settings updated successfully");
    } catch (error) {
      console.error("Error updating league:", error);
      toast.error("Failed to update league settings");
    } finally {
      setSaving(false);
    }
  };

  const handleLogoUpload = async (file: File): Promise<string> => {
    try {
      const result = await uploadService.uploadLogo(file, 'leagues', leagueId);
      return result.url;
    } catch (error) {
      console.error('Logo upload error:', error);
      throw new Error('Failed to upload logo');
    }
  };

  const handleLogoChange = (url: string | null) => {
    setFormData({ ...formData, logo_url: url || "" });
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Link href={`/leagues/${leagueId}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">League Settings</h1>
              <p className="text-muted-foreground">Loading...</p>
            </div>
          </div>
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!league) {
    return (
      <MainLayout>
        <div className="text-center py-12">
          <h2 className="text-2xl font-semibold mb-2">League not found</h2>
          <p className="text-muted-foreground mb-4">
            The league you're looking for doesn't exist or you don't have access to it.
          </p>
          <Link href="/leagues">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Leagues
            </Button>
          </Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/leagues/${leagueId}`}>
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">League Settings</h1>
              <p className="text-muted-foreground">{league.name}</p>
            </div>
          </div>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </div>

        {/* Settings Form */}
        <div className="grid gap-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>
                Update the basic details of your league
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-2">
                <Label htmlFor="name">League Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter league name"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="sport_type">Sport</Label>
                <Select
                  value={formData.sport_type}
                  onValueChange={(value) => setFormData({ ...formData, sport_type: value })}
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
              <div className="grid gap-2">
                <Label htmlFor="season">Season</Label>
                <Input
                  id="season"
                  value={formData.season}
                  onChange={(e) => setFormData({ ...formData, season: e.target.value })}
                  placeholder="e.g., Spring 2024"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter league description"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Schedule */}
          <Card>
            <CardHeader>
              <CardTitle>Schedule</CardTitle>
              <CardDescription>
                Set the start and end dates for your league
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="start_date">Start Date</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="end_date">End Date</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Logo */}
          <Card>
            <CardHeader>
              <CardTitle>League Logo</CardTitle>
              <CardDescription>
                Upload a logo for your league
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ImageUpload
                value={formData.logo_url}
                onChange={handleLogoChange}
                onUpload={handleLogoUpload}
                variant="logo"
                maxFileSize={5}
                placeholder="Upload a logo for your league"
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}