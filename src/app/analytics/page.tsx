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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Activity,
  Target,
  Users,
  Trophy,
  Calendar,
  Download,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface AnalyticsData {
  period: string;
  games_played: number;
  total_points: number;
  avg_points_per_game: number;
  wins: number;
  losses: number;
  win_percentage: number;
  player_participation: number;
  top_performers: Array<{
    name: string;
    metric: string;
    value: number;
  }>;
}

interface TrendData {
  period: string;
  value: number;
  change: number;
}

export default function AnalyticsPage() {
  const { } = useAuth();
  const { isAllowed } = useFeatureGate();

  const [selectedPeriod, setSelectedPeriod] = useState("last_30_days");
  const [selectedLeague, setSelectedLeague] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");
  const [isLoading, setIsLoading] = useState(false);

  const hasAnalyticsAccess = isAllowed("advanced_analytics");

  // Mock data - in real app, this would come from API
  const analyticsData: AnalyticsData = {
    period: selectedPeriod,
    games_played: 45,
    total_points: 4850,
    avg_points_per_game: 107.8,
    wins: 32,
    losses: 13,
    win_percentage: 71.1,
    player_participation: 89.5,
    top_performers: [
      { name: "LeBron James", metric: "Points", value: 28.5 },
      { name: "Stephen Curry", metric: "3-Pointers", value: 6.2 },
      { name: "Lionel Messi", metric: "Goals", value: 12 },
    ],
  };

  const trendData: TrendData[] = [
    { period: "Week 1", value: 105.2, change: 0 },
    { period: "Week 2", value: 108.7, change: 3.3 },
    { period: "Week 3", value: 112.1, change: 3.1 },
    { period: "Week 4", value: 107.8, change: -3.8 },
  ];

  const leagues = [
    { id: "1", name: "Summer Basketball League", sport: "basketball" },
    { id: "2", name: "Fall Soccer Championship", sport: "soccer" },
  ];

  const performanceMetrics = [
    {
      title: "Games Played",
      value: analyticsData.games_played,
      change: "+12%",
      trend: "up",
      icon: Calendar,
      description: "vs last period",
    },
    {
      title: "Win Rate",
      value: `${analyticsData.win_percentage}%`,
      change: "+5.2%",
      trend: "up",
      icon: Trophy,
      description: "vs last period",
    },
    {
      title: "Avg Points/Game",
      value: analyticsData.avg_points_per_game.toFixed(1),
      change: "-2.1%",
      trend: "down",
      icon: Target,
      description: "vs last period",
    },
    {
      title: "Player Participation",
      value: `${analyticsData.player_participation}%`,
      change: "+1.8%",
      trend: "up",
      icon: Users,
      description: "active players",
    },
  ];

  const handleRefreshData = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsLoading(false);
  };

  const renderChart = (title: string, description: string) => {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            {title}
            <BarChart3 className="h-5 w-5 text-muted-foreground" />
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[200px] flex items-center justify-center bg-muted/20 rounded-lg">
            <div className="text-center text-muted-foreground">
              <BarChart3 className="h-12 w-12 mx-auto mb-2" />
              <p className="text-sm">Chart visualization would appear here</p>
              <p className="text-xs">Integration with charting library needed</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (!hasAnalyticsAccess) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
              <p className="text-muted-foreground">
                Advanced performance insights and data visualization
              </p>
            </div>
          </div>

          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Analytics Not Available</h3>
              <p className="text-muted-foreground text-center mb-4 max-w-md">
                Advanced analytics and data visualization features are available with Pro and Enterprise plans.
              </p>
              <Button asChild>
                <a href="/settings/subscription">
                  Upgrade Plan
                </a>
              </Button>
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="text-muted-foreground">
              Advanced performance insights and data visualization
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={handleRefreshData}
              disabled={isLoading}
            >
              <RefreshCw className={cn("mr-2 h-4 w-4", isLoading && "animate-spin")} />
              Refresh
            </Button>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export Report
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="min-w-[150px]">
                <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="last_7_days">Last 7 Days</SelectItem>
                    <SelectItem value="last_30_days">Last 30 Days</SelectItem>
                    <SelectItem value="last_90_days">Last 90 Days</SelectItem>
                    <SelectItem value="current_season">Current Season</SelectItem>
                    <SelectItem value="all_time">All Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-[150px]">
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
            </div>
          </CardContent>
        </Card>

        {/* Performance Metrics */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {performanceMetrics.map((metric, index) => {
            const Icon = metric.icon;
            return (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metric.value}</div>
                  <div className="flex items-center space-x-1 text-xs">
                    {metric.trend === "up" ? (
                      <TrendingUp className="h-3 w-3 text-green-500" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    )}
                    <span className={cn(
                      metric.trend === "up" ? "text-green-500" : "text-red-500"
                    )}>
                      {metric.change}
                    </span>
                    <span className="text-muted-foreground">{metric.description}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Analytics Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="players">Player Analysis</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6">
            <div className="grid gap-6 md:grid-cols-2">
              {renderChart("Score Trends", "Average points per game over time")}
              {renderChart("Win/Loss Ratio", "Team performance breakdown")}
              {renderChart("Player Participation", "Active players per game")}
              {renderChart("League Comparison", "Performance across different leagues")}
            </div>
          </TabsContent>

          <TabsContent value="performance" className="mt-6">
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                {renderChart("Offensive Performance", "Points scored per game trends")}
                {renderChart("Defensive Performance", "Points allowed per game trends")}
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Performance Summary</CardTitle>
                  <CardDescription>
                    Key performance indicators for the selected period
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Offensive Rating</span>
                        <Badge className="bg-green-100 text-green-800">Excellent</Badge>
                      </div>
                      <div className="text-2xl font-bold">118.5</div>
                      <p className="text-xs text-muted-foreground">Points per 100 possessions</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Defensive Rating</span>
                        <Badge className="bg-yellow-100 text-yellow-800">Good</Badge>
                      </div>
                      <div className="text-2xl font-bold">108.2</div>
                      <p className="text-xs text-muted-foreground">Points allowed per 100 possessions</p>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Net Rating</span>
                        <Badge className="bg-green-100 text-green-800">Excellent</Badge>
                      </div>
                      <div className="text-2xl font-bold">+10.3</div>
                      <p className="text-xs text-muted-foreground">Point differential per 100 possessions</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="players" className="mt-6">
            <div className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                {renderChart("Top Scorers", "Leading point scorers this period")}
                {renderChart("Player Efficiency", "Most efficient players by rating")}
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle>Top Performers</CardTitle>
                  <CardDescription>
                    Leading players across key statistical categories
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analyticsData.top_performers.map((performer, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/20 rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                            <span className="text-sm font-semibold">{index + 1}</span>
                          </div>
                          <div>
                            <div className="font-medium">{performer.name}</div>
                            <div className="text-sm text-muted-foreground">{performer.metric}</div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">{performer.value}</div>
                          <div className="text-sm text-muted-foreground">avg</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="trends" className="mt-6">
            <div className="space-y-6">
              {renderChart("Performance Trends", "Weekly performance over the selected period")}
              
              <Card>
                <CardHeader>
                  <CardTitle>Trend Analysis</CardTitle>
                  <CardDescription>
                    Weekly breakdown of key performance metrics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {trendData.map((data, index) => (
                      <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{data.period}</span>
                        </div>
                        <div className="flex items-center space-x-4">
                          <span className="font-semibold">{data.value}</span>
                          <div className="flex items-center space-x-1">
                            {data.change > 0 ? (
                              <TrendingUp className="h-3 w-3 text-green-500" />
                            ) : data.change < 0 ? (
                              <TrendingDown className="h-3 w-3 text-red-500" />
                            ) : (
                              <Activity className="h-3 w-3 text-gray-500" />
                            )}
                            <span className={cn(
                              "text-sm",
                              data.change > 0 ? "text-green-500" :
                              data.change < 0 ? "text-red-500" :
                              "text-gray-500"
                            )}>
                              {data.change > 0 ? "+" : ""}{data.change.toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Insights & Recommendations</CardTitle>
                  <CardDescription>
                    AI-powered insights based on your data trends
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-green-800">Strong Offensive Performance</div>
                        <div className="text-sm text-green-700">
                          Your teams are averaging 107.8 points per game, which is 12% above league average.
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <AlertCircle className="h-5 w-5 text-yellow-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-yellow-800">Inconsistent Performance</div>
                        <div className="text-sm text-yellow-700">
                          Performance has been variable over the last 4 weeks. Consider reviewing training consistency.
                        </div>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <Target className="h-5 w-5 text-blue-500 mt-0.5" />
                      <div>
                        <div className="font-medium text-blue-800">Player Development Opportunity</div>
                        <div className="text-sm text-blue-700">
                          89.5% player participation is good, but there&apos;s room to engage the remaining 10.5% more actively.
                        </div>
                      </div>
                    </div>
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