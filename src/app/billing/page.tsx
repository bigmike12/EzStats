'use client'

import { useState, useEffect } from 'react'
import { MainLayout } from '@/components/layout/main-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  CreditCard, 
  Download, 
  Calendar, 
  DollarSign, 
  AlertCircle, 
  CheckCircle, 
  Clock,
  ExternalLink,
  Receipt,
  Settings
} from 'lucide-react'
import { toast } from 'sonner'

interface SubscriptionPlan {
  id: string
  name: string
  price: number
  interval: 'monthly' | 'yearly'
  features: string[]
  limits: {
    leagues: number
    teams: number
    players: number
    games: number
  }
}

interface PaymentHistory {
  id: string
  date: string
  amount: number
  status: 'paid' | 'pending' | 'failed'
  description: string
  invoiceUrl?: string
}

interface UsageData {
  leagues: { used: number; limit: number }
  teams: { used: number; limit: number }
  players: { used: number; limit: number }
  games: { used: number; limit: number }
}

export default function BillingPage() {
  const [currentPlan, setCurrentPlan] = useState<SubscriptionPlan>({
    id: 'basic',
    name: 'Basic',
    price: 0,
    interval: 'monthly',
    features: [
      '1 League',
      '5 Teams per league',
      '25 Players per team',
      '50 Games per season',
      'Basic analytics',
      '6 months data retention'
    ],
    limits: {
      leagues: 1,
      teams: 5,
      players: 25,
      games: 50
    }
  })

  const [paymentHistory, setPaymentHistory] = useState<PaymentHistory[]>([
    {
      id: '1',
      date: '2024-01-15',
      amount: 29.00,
      status: 'paid',
      description: 'Pro Plan - Monthly',
      invoiceUrl: '#'
    },
    {
      id: '2',
      date: '2023-12-15',
      amount: 29.00,
      status: 'paid',
      description: 'Pro Plan - Monthly',
      invoiceUrl: '#'
    },
    {
      id: '3',
      date: '2023-11-15',
      amount: 29.00,
      status: 'paid',
      description: 'Pro Plan - Monthly',
      invoiceUrl: '#'
    }
  ])

  const [usage, setUsage] = useState<UsageData>({
    leagues: { used: 2, limit: 5 },
    teams: { used: 8, limit: 20 },
    players: { used: 45, limit: 50 },
    games: { used: 120, limit: 200 }
  })

  const [nextBillingDate] = useState('2024-02-15')
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly')

  const availablePlans: SubscriptionPlan[] = [
    {
      id: 'basic',
      name: 'Basic',
      price: 0,
      interval: 'monthly',
      features: [
        '1 League',
        '5 Teams per league',
        '25 Players per team',
        '50 Games per season',
        'Basic analytics',
        '6 months data retention'
      ],
      limits: {
        leagues: 1,
        teams: 5,
        players: 25,
        games: 50
      }
    },
    {
      id: 'pro',
      name: 'Pro',
      price: billingCycle === 'monthly' ? 29 : 290,
      interval: billingCycle,
      features: [
        '5 Leagues',
        '20 Teams per league',
        '50 Players per team',
        '200 Games per season',
        'Advanced analytics',
        'Data export',
        'Custom reports',
        'API access',
        'Priority support',
        '24 months data retention'
      ],
      limits: {
        leagues: 5,
        teams: 20,
        players: 50,
        games: 200
      }
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: billingCycle === 'monthly' ? 99 : 990,
      interval: billingCycle,
      features: [
        'Unlimited leagues',
        'Unlimited teams',
        'Unlimited players',
        'Unlimited games',
        'White-label solution',
        'Custom integrations',
        'Dedicated support',
        'Unlimited data retention'
      ],
      limits: {
        leagues: -1, // -1 means unlimited
        teams: -1,
        players: -1,
        games: -1
      }
    }
  ]

  const handlePlanChange = async (planId: string) => {
    try {
      // In a real app, this would call the subscription API
      toast.success('Plan change initiated. You will be redirected to payment.')
      console.log('Changing to plan:', planId)
    } catch (error) {
      toast.error('Failed to change plan')
    }
  }

  const handleManageBilling = () => {
    // In a real app, this would redirect to Stripe Customer Portal
    toast.info('Redirecting to billing portal...')
    console.log('Opening billing portal')
  }

  const handleDownloadInvoice = (invoiceUrl: string) => {
    // In a real app, this would download the actual invoice
    toast.success('Invoice download started')
    console.log('Downloading invoice:', invoiceUrl)
  }

  const getUsagePercentage = (used: number, limit: number) => {
    if (limit === -1) return 0 // Unlimited
    return Math.min((used / limit) * 100, 100)
  }

  const getUsageColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 75) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const formatPrice = (price: number, interval: string) => {
    if (price === 0) return 'Free'
    return `$${price}/${interval === 'yearly' ? 'year' : 'month'}`
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Billing & Subscription</h1>
            <p className="text-muted-foreground">
              Manage your subscription, view usage, and billing history
            </p>
          </div>
          <Button onClick={handleManageBilling} variant="outline">
            <Settings className="mr-2 h-4 w-4" />
            Manage Billing
          </Button>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="plans">Plans</TabsTrigger>
            <TabsTrigger value="usage">Usage</TabsTrigger>
            <TabsTrigger value="history">Payment History</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Current Plan */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CreditCard className="mr-2 h-5 w-5" />
                  Current Plan
                </CardTitle>
                <CardDescription>
                  Your active subscription details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <h3 className="text-2xl font-bold">{currentPlan.name}</h3>
                      <Badge variant={currentPlan.id === 'basic' ? 'secondary' : 'default'}>
                        {currentPlan.id === 'basic' ? 'Free' : 'Paid'}
                      </Badge>
                    </div>
                    <p className="text-3xl font-bold">
                      {formatPrice(currentPlan.price, currentPlan.interval)}
                    </p>
                    {currentPlan.id !== 'basic' && (
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="mr-1 h-4 w-4" />
                        Next billing: {nextBillingDate}
                      </div>
                    )}
                  </div>
                  <div className="text-right space-y-2">
                    <Button onClick={() => handlePlanChange('pro')} size="sm">
                      {currentPlan.id === 'basic' ? 'Upgrade Plan' : 'Change Plan'}
                    </Button>
                    {currentPlan.id !== 'basic' && (
                      <p className="text-sm text-muted-foreground">
                        Billed {currentPlan.interval}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Usage Overview */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {Object.entries(usage).map(([key, data]) => {
                const percentage = getUsagePercentage(data.used, data.limit)
                return (
                  <Card key={key}>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium capitalize">{key}</p>
                          <Badge variant="outline" className="text-xs">
                            {data.limit === -1 ? 'Unlimited' : `${data.used}/${data.limit}`}
                          </Badge>
                        </div>
                        {data.limit !== -1 && (
                          <Progress 
                            value={percentage} 
                            className="h-2"
                          />
                        )}
                        {percentage >= 90 && data.limit !== -1 && (
                          <div className="flex items-center text-xs text-red-600">
                            <AlertCircle className="mr-1 h-3 w-3" />
                            Near limit
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>

            {/* Recent Payments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Receipt className="mr-2 h-5 w-5" />
                  Recent Payments
                </CardTitle>
                <CardDescription>
                  Your latest billing transactions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {paymentHistory.slice(0, 3).map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-green-100">
                          {payment.status === 'paid' && <CheckCircle className="h-4 w-4 text-green-600" />}
                          {payment.status === 'pending' && <Clock className="h-4 w-4 text-yellow-600" />}
                          {payment.status === 'failed' && <AlertCircle className="h-4 w-4 text-red-600" />}
                        </div>
                        <div>
                          <p className="font-medium">{payment.description}</p>
                          <p className="text-sm text-muted-foreground">{payment.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">${payment.amount.toFixed(2)}</span>
                        {payment.invoiceUrl && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleDownloadInvoice(payment.invoiceUrl!)}
                          >
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Plans Tab */}
          <TabsContent value="plans" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Choose Your Plan</h2>
              <div className="flex items-center space-x-2">
                <span className={billingCycle === 'monthly' ? 'font-medium' : 'text-muted-foreground'}>
                  Monthly
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                >
                  {billingCycle === 'monthly' ? 'Switch to Yearly' : 'Switch to Monthly'}
                </Button>
                <span className={billingCycle === 'yearly' ? 'font-medium' : 'text-muted-foreground'}>
                  Yearly
                </span>
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {availablePlans.map((plan) => (
                <Card key={plan.id} className={`relative ${currentPlan.id === plan.id ? 'ring-2 ring-primary' : ''}`}>
                  {plan.id === 'pro' && (
                    <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                      Most Popular
                    </Badge>
                  )}
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      {plan.name}
                      {currentPlan.id === plan.id && (
                        <Badge variant="secondary">Current</Badge>
                      )}
                    </CardTitle>
                    <CardDescription>
                      <span className="text-3xl font-bold">
                        {formatPrice(plan.price, plan.interval)}
                      </span>
                      {plan.price > 0 && billingCycle === 'yearly' && (
                        <span className="text-sm text-green-600 ml-2">
                          Save {Math.round((1 - (plan.price / 12) / (plan.price === 290 ? 29 : 99)) * 100)}%
                        </span>
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <ul className="space-y-2">
                      {plan.features.map((feature, index) => (
                        <li key={index} className="flex items-center text-sm">
                          <CheckCircle className="mr-2 h-4 w-4 text-green-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Button 
                      className="w-full" 
                      variant={currentPlan.id === plan.id ? 'secondary' : 'default'}
                      onClick={() => handlePlanChange(plan.id)}
                      disabled={currentPlan.id === plan.id}
                    >
                      {currentPlan.id === plan.id ? 'Current Plan' : 
                       plan.id === 'basic' ? 'Downgrade' : 'Upgrade'}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Usage Tab */}
          <TabsContent value="usage" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Usage Details</CardTitle>
                <CardDescription>
                  Monitor your current usage against plan limits
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {Object.entries(usage).map(([key, data]) => {
                    const percentage = getUsagePercentage(data.used, data.limit)
                    return (
                      <div key={key} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium capitalize">{key}</h4>
                          <span className="text-sm text-muted-foreground">
                            {data.limit === -1 ? `${data.used} (Unlimited)` : `${data.used} / ${data.limit}`}
                          </span>
                        </div>
                        {data.limit !== -1 && (
                          <div className="space-y-1">
                            <Progress value={percentage} className="h-3" />
                            <div className="flex justify-between text-xs text-muted-foreground">
                              <span>0</span>
                              <span>{data.limit}</span>
                            </div>
                          </div>
                        )}
                        {percentage >= 90 && data.limit !== -1 && (
                          <div className="flex items-center text-sm text-red-600">
                            <AlertCircle className="mr-1 h-4 w-4" />
                            You're approaching your {key} limit. Consider upgrading your plan.
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment History Tab */}
          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
                <CardDescription>
                  View all your past transactions and download invoices
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {paymentHistory.map((payment) => (
                    <div key={payment.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-100">
                          {payment.status === 'paid' && <CheckCircle className="h-5 w-5 text-green-600" />}
                          {payment.status === 'pending' && <Clock className="h-5 w-5 text-yellow-600" />}
                          {payment.status === 'failed' && <AlertCircle className="h-5 w-5 text-red-600" />}
                        </div>
                        <div>
                          <p className="font-medium">{payment.description}</p>
                          <p className="text-sm text-muted-foreground">{payment.date}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-4">
                        <div className="text-right">
                          <p className="font-medium">${payment.amount.toFixed(2)}</p>
                          <Badge 
                            variant={payment.status === 'paid' ? 'default' : 
                                   payment.status === 'pending' ? 'secondary' : 'destructive'}
                          >
                            {payment.status}
                          </Badge>
                        </div>
                        {payment.invoiceUrl && payment.status === 'paid' && (
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDownloadInvoice(payment.invoiceUrl!)}
                          >
                            <Download className="mr-2 h-4 w-4" />
                            Invoice
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}