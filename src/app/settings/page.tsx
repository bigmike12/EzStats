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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  User,

  Bell,
  Shield,
  Download,
  Trash2,
  Eye,
  EyeOff,
  Save,
  Crown,
  Check,
  AlertTriangle,

} from "lucide-react";
import { cn } from "@/lib/utils";

export default function SettingsPage() {
  const { userProfile } = useAuth();
  const { getTierLimits, userTier } = useFeatureGate();
  const limits = getTierLimits();
  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  
  // Form states
  const [profileData, setProfileData] = useState({
    full_name: userProfile?.full_name || "",
    email: userProfile?.email || "",
    phone: "",
    organization: "",
    timezone: "UTC",
    bio: "",
  });
  
  const [notificationSettings, setNotificationSettings] = useState({
    email_notifications: true,
    game_reminders: true,
    score_updates: false,
    weekly_reports: true,
    marketing_emails: false,
  });
  
  const [privacySettings, setPrivacySettings] = useState({
    profile_visibility: "public",
    stats_visibility: "team_members",
    contact_visibility: "private",
  });

  const subscriptionPlans = [
    {
      name: "Basic",
      tier: "basic" as const,
      price: "Free",
      description: "Perfect for small teams getting started",
      features: [
        "1 League",
        "8 Teams per league",
        "25 Players per team",
        "50 Games per season",
        "Basic statistics",
        "12 months data retention",
      ],
      limitations: [
        "No data export",
        "No advanced analytics",
        "No custom reports",
      ],
    },
    {
      name: "Pro",
      tier: "pro" as const,
      price: "$29/month",
      description: "Advanced features for growing organizations",
      features: [
        "5 Leagues",
        "20 Teams per league",
        "50 Players per team",
        "200 Games per season",
        "Advanced analytics",
        "Data export",
        "Custom reports",
        "API access",
        "Priority support",
        "24 months data retention",
      ],
      popular: true,
    },
    {
      name: "Enterprise",
      tier: "enterprise" as const,
      price: "$99/month",
      description: "Unlimited features for large organizations",
      features: [
        "Unlimited leagues",
        "Unlimited teams",
        "Unlimited players",
        "Unlimited games",
        "White-label solution",
        "Custom integrations",
        "Dedicated support",
        "Unlimited data retention",
      ],
    },
  ];

  const handleSaveProfile = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const handleDeleteAccount = async () => {
    // In real app, this would make an API call to delete the account
    console.log("Account deletion requested");
  };

  const handleExportData = async () => {
    // In real app, this would trigger data export
    console.log("Data export requested");
  };

  const getCurrentPlan = () => {
    return subscriptionPlans.find(plan => plan.tier === userTier) || subscriptionPlans[0];
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
            <p className="text-muted-foreground">
              Manage your account, subscription, and preferences
            </p>
          </div>
        </div>

        {/* Settings Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
          </TabsList>

          {/* Profile Settings */}
          <TabsContent value="profile" className="mt-6">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <User className="mr-2 h-5 w-5" />
                    Profile Information
                  </CardTitle>
                  <CardDescription>
                    Update your personal information and profile details
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="full_name">Full Name</Label>
                      <Input
                        id="full_name"
                        value={profileData.full_name}
                        onChange={(e) => setProfileData({ ...profileData, full_name: e.target.value })}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={profileData.email}
                        onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                        placeholder="Enter your email"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="organization">Organization</Label>
                      <Input
                        id="organization"
                        value={profileData.organization}
                        onChange={(e) => setProfileData({ ...profileData, organization: e.target.value })}
                        placeholder="Enter your organization"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="timezone">Timezone</Label>
                    <Select value={profileData.timezone} onValueChange={(value) => setProfileData({ ...profileData, timezone: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="UTC">UTC</SelectItem>
                        <SelectItem value="America/New_York">Eastern Time</SelectItem>
                        <SelectItem value="America/Chicago">Central Time</SelectItem>
                        <SelectItem value="America/Denver">Mountain Time</SelectItem>
                        <SelectItem value="America/Los_Angeles">Pacific Time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={profileData.bio}
                      onChange={(e) => setProfileData({ ...profileData, bio: e.target.value })}
                      placeholder="Tell us about yourself..."
                      rows={3}
                    />
                  </div>
                  
                  <Button onClick={handleSaveProfile} disabled={isLoading}>
                    <Save className="mr-2 h-4 w-4" />
                    {isLoading ? "Saving..." : "Save Changes"}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Subscription Settings */}
          <TabsContent value="subscription" className="mt-6">
            <div className="space-y-6">
              {/* Current Plan */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Crown className="mr-2 h-5 w-5" />
                    Current Plan
                  </CardTitle>
                  <CardDescription>
                    You are currently on the {getCurrentPlan().name} plan
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{getCurrentPlan().name}</h3>
                        <Badge className={cn(
                          getCurrentPlan().tier === "basic" ? "bg-gray-100 text-gray-800" :
                          getCurrentPlan().tier === "pro" ? "bg-blue-100 text-blue-800" :
                          "bg-purple-100 text-purple-800"
                        )}>
                          {getCurrentPlan().tier}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {getCurrentPlan().description}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold">{getCurrentPlan().price}</div>
                      {getCurrentPlan().tier !== "basic" && (
                        <p className="text-sm text-muted-foreground">Billed monthly</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Available Plans */}
              <Card>
                <CardHeader>
                  <CardTitle>Available Plans</CardTitle>
                  <CardDescription>
                    Choose the plan that best fits your needs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-6 md:grid-cols-3">
                    {subscriptionPlans.map((plan) => (
                      <div
                        key={plan.tier}
                        className={cn(
                          "relative p-6 border rounded-lg",
                          plan.tier === userTier ? "border-primary bg-primary/5" : "border-border",
                          plan.popular && "border-primary"
                        )}
                      >
                        {plan.popular && (
                          <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-primary">
                            Most Popular
                          </Badge>
                        )}
                        
                        <div className="text-center mb-4">
                          <h3 className="text-lg font-semibold">{plan.name}</h3>
                          <div className="text-2xl font-bold mt-2">{plan.price}</div>
                          <p className="text-sm text-muted-foreground mt-1">
                            {plan.description}
                          </p>
                        </div>
                        
                        <ul className="space-y-2 mb-6">
                          {plan.features.map((feature, index) => (
                            <li key={index} className="flex items-center text-sm">
                              <Check className="h-4 w-4 text-green-500 mr-2 flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                          {plan.limitations?.map((limitation, index) => (
                            <li key={index} className="flex items-center text-sm text-muted-foreground">
                              <AlertTriangle className="h-4 w-4 text-amber-500 mr-2 flex-shrink-0" />
                              {limitation}
                            </li>
                          ))}
                        </ul>
                        
                        <Button
                          className="w-full"
                          variant={plan.tier === userTier ? "outline" : "default"}
                          disabled={plan.tier === userTier}
                        >
                          {plan.tier === userTier ? "Current Plan" : 
                           plan.tier === "basic" ? "Downgrade" : "Upgrade"}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Usage Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Usage Overview</CardTitle>
                  <CardDescription>
                    Your current usage across plan limits
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Leagues</span>
                      <span className="text-sm text-muted-foreground">
                        1 / {limits?.leagues === -1 ? "∞" : limits?.leagues || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Teams per League</span>
                      <span className="text-sm text-muted-foreground">
                        3 / {limits?.teams_per_league === -1 ? "∞" : limits?.teams_per_league || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Games per Season</span>
                      <span className="text-sm text-muted-foreground">
                        45 / {limits?.games_per_season === -1 ? "∞" : limits?.games_per_season || 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Notification Settings */}
          <TabsContent value="notifications" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Bell className="mr-2 h-5 w-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>
                  Choose what notifications you want to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications via email
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notificationSettings.email_notifications}
                      onChange={(e) => 
                        setNotificationSettings({ ...notificationSettings, email_notifications: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Game Reminders</Label>
                      <p className="text-sm text-muted-foreground">
                        Get reminded about upcoming games
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notificationSettings.game_reminders}
                      onChange={(e) => 
                        setNotificationSettings({ ...notificationSettings, game_reminders: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Score Updates</Label>
                      <p className="text-sm text-muted-foreground">
                        Real-time score updates during games
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notificationSettings.score_updates}
                      onChange={(e) => 
                        setNotificationSettings({ ...notificationSettings, score_updates: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Weekly Reports</Label>
                      <p className="text-sm text-muted-foreground">
                        Weekly summary of your leagues and teams
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notificationSettings.weekly_reports}
                      onChange={(e) => 
                        setNotificationSettings({ ...notificationSettings, weekly_reports: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label className="text-base">Marketing Emails</Label>
                      <p className="text-sm text-muted-foreground">
                        Product updates and promotional content
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={notificationSettings.marketing_emails}
                      onChange={(e) => 
                        setNotificationSettings({ ...notificationSettings, marketing_emails: e.target.checked })
                      }
                      className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                    />
                  </div>
                </div>
                
                <Button>
                  <Save className="mr-2 h-4 w-4" />
                  Save Preferences
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Settings */}
          <TabsContent value="privacy" className="mt-6">
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Shield className="mr-2 h-5 w-5" />
                    Privacy Settings
                  </CardTitle>
                  <CardDescription>
                    Control who can see your information and statistics
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Profile Visibility</Label>
                      <Select 
                        value={privacySettings.profile_visibility} 
                        onValueChange={(value) => setPrivacySettings({ ...privacySettings, profile_visibility: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Public - Anyone can see</SelectItem>
                          <SelectItem value="team_members">Team Members Only</SelectItem>
                          <SelectItem value="private">Private - Only you</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Statistics Visibility</Label>
                      <Select 
                        value={privacySettings.stats_visibility} 
                        onValueChange={(value) => setPrivacySettings({ ...privacySettings, stats_visibility: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Public - Anyone can see</SelectItem>
                          <SelectItem value="team_members">Team Members Only</SelectItem>
                          <SelectItem value="private">Private - Only you</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Contact Information</Label>
                      <Select 
                        value={privacySettings.contact_visibility} 
                        onValueChange={(value) => setPrivacySettings({ ...privacySettings, contact_visibility: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="public">Public - Anyone can see</SelectItem>
                          <SelectItem value="team_members">Team Members Only</SelectItem>
                          <SelectItem value="private">Private - Only you</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <Button>
                    <Save className="mr-2 h-4 w-4" />
                    Save Privacy Settings
                  </Button>
                </CardContent>
              </Card>

              {/* API Access */}
              {limits?.api_access && (
                <Card>
                  <CardHeader>
                    <CardTitle>API Access</CardTitle>
                    <CardDescription>
                      Manage your API keys for third-party integrations
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>API Key</Label>
                      <div className="flex space-x-2">
                        <Input
                          type={showApiKey ? "text" : "password"}
                          value="sk_test_1234567890abcdef"
                          readOnly
                          className="font-mono"
                        />
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setShowApiKey(!showApiKey)}
                        >
                          {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </Button>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline">Regenerate Key</Button>
                      <Button variant="outline">View Documentation</Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Account Settings */}
          <TabsContent value="account" className="mt-6">
            <div className="space-y-6">
              {/* Data Export */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Download className="mr-2 h-5 w-5" />
                    Data Export
                  </CardTitle>
                  <CardDescription>
                    Download your data in various formats
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      Export all your leagues, teams, players, and game data. This includes statistics, 
                      game results, and player profiles.
                    </p>
                    <Button 
                      onClick={handleExportData}
                      disabled={!limits?.data_export}
                    >
                      <Download className="mr-2 h-4 w-4" />
                      {limits?.data_export ? "Export Data" : "Upgrade to Export Data"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Account Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-red-600">Danger Zone</CardTitle>
                  <CardDescription>
                    Irreversible actions that affect your account
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 border border-red-200 rounded-lg bg-red-50">
                    <h4 className="font-semibold text-red-800 mb-2">Delete Account</h4>
                    <p className="text-sm text-red-700 mb-4">
                      Permanently delete your account and all associated data. This action cannot be undone.
                    </p>
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button variant="destructive">
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete Account
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Are you absolutely sure?</DialogTitle>
                          <DialogDescription>
                            This action cannot be undone. This will permanently delete your account
                            and remove all your data from our servers, including:
                            <ul className="list-disc list-inside mt-2 space-y-1">
                              <li>All leagues and teams</li>
                              <li>Player profiles and statistics</li>
                              <li>Game results and history</li>
                              <li>Account settings and preferences</li>
                            </ul>
                          </DialogDescription>
                        </DialogHeader>
                        <div className="flex justify-end space-x-2 mt-4">
                          <Button variant="outline">Cancel</Button>
                          <Button
                            onClick={handleDeleteAccount}
                            variant="destructive"
                          >
                            Yes, delete my account
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}