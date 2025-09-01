import { Tables } from '@/types/database'

export type SubscriptionTier = 'basic' | 'pro' | 'enterprise'

export interface FeatureLimits {
  leagues: number
  teams_per_league: number
  players_per_team: number
  games_per_season: number
  data_export: boolean
  advanced_analytics: boolean
  real_time_stats: boolean
  custom_reports: boolean
  api_access: boolean
  white_label: boolean
  priority_support: boolean
  data_retention_months: number
}

export const TIER_FEATURES: Record<SubscriptionTier, FeatureLimits> = {
  basic: {
    leagues: 1,
    teams_per_league: 8,
    players_per_team: 25,
    games_per_season: 50,
    data_export: false,
    advanced_analytics: false,
    real_time_stats: true,
    custom_reports: false,
    api_access: false,
    white_label: false,
    priority_support: false,
    data_retention_months: 12,
  },
  pro: {
    leagues: 5,
    teams_per_league: 20,
    players_per_team: 50,
    games_per_season: 200,
    data_export: true,
    advanced_analytics: true,
    real_time_stats: true,
    custom_reports: true,
    api_access: true,
    white_label: false,
    priority_support: true,
    data_retention_months: 24,
  },
  enterprise: {
    leagues: -1, // unlimited
    teams_per_league: -1, // unlimited
    players_per_team: -1, // unlimited
    games_per_season: -1, // unlimited
    data_export: true,
    advanced_analytics: true,
    real_time_stats: true,
    custom_reports: true,
    api_access: true,
    white_label: true,
    priority_support: true,
    data_retention_months: -1, // unlimited
  },
}

export interface FeatureGateResult {
  allowed: boolean
  reason?: string
  upgradeRequired?: SubscriptionTier
}

export class FeatureGate {
  constructor(private userTier: SubscriptionTier) {}

  checkFeature(feature: keyof FeatureLimits): FeatureGateResult {
    const tierLimits = TIER_FEATURES[this.userTier]
    if (!tierLimits) {
      return {
        allowed: false,
        reason: `Invalid subscription tier: ${this.userTier}`,
        upgradeRequired: 'basic'
      }
    }
    const featureValue = tierLimits[feature]

    if (typeof featureValue === 'boolean') {
      return {
        allowed: featureValue,
        reason: featureValue ? undefined : `${feature} is not available in ${this.userTier} tier`,
        upgradeRequired: featureValue ? undefined : this.getMinimumTierForFeature(feature),
      }
    }

    return { allowed: true }
  }

  checkLimit(feature: keyof FeatureLimits, currentUsage: number): FeatureGateResult {
    const tierLimits = TIER_FEATURES[this.userTier]
    if (!tierLimits) {
      return {
        allowed: false,
        reason: `Invalid subscription tier: ${this.userTier}`,
        upgradeRequired: 'basic'
      }
    }
    const limit = tierLimits[feature] as number

    if (limit === -1) {
      return { allowed: true }
    }

    const allowed = currentUsage < limit
    return {
      allowed,
      reason: allowed ? undefined : `${feature} limit reached (${limit})`,
      upgradeRequired: allowed ? undefined : this.getMinimumTierForLimit(feature, currentUsage + 1),
    }
  }

  private getMinimumTierForFeature(feature: keyof FeatureLimits): SubscriptionTier {
    const tiers: SubscriptionTier[] = ['basic', 'pro', 'enterprise']
    
    for (const tier of tiers) {
      const featureValue = TIER_FEATURES[tier][feature]
      if (typeof featureValue === 'boolean' && featureValue) {
        return tier
      }
    }
    
    return 'enterprise'
  }

  private getMinimumTierForLimit(feature: keyof FeatureLimits, requiredLimit: number): SubscriptionTier {
    const tiers: SubscriptionTier[] = ['basic', 'pro', 'enterprise']
    
    for (const tier of tiers) {
      const limit = TIER_FEATURES[tier][feature] as number
      if (limit === -1 || limit >= requiredLimit) {
        return tier
      }
    }
    
    return 'enterprise'
  }

  getTierLimits(): FeatureLimits {
    return TIER_FEATURES[this.userTier] || TIER_FEATURES.basic
  }
}

export function createFeatureGate(user: Tables<'users'> | null): FeatureGate {
  const tier = (user?.subscription_tier as SubscriptionTier) || 'basic'
  // Ensure the tier is valid
  const validTier = ['basic', 'pro', 'enterprise'].includes(tier) ? tier : 'basic'
  return new FeatureGate(validTier as SubscriptionTier)
}

export function isFeatureAvailable(
  userTier: SubscriptionTier,
  feature: keyof FeatureLimits
): boolean {
  const gate = new FeatureGate(userTier)
  return gate.checkFeature(feature).allowed
}

export function getFeatureLimit(
  userTier: SubscriptionTier,
  feature: keyof FeatureLimits
): number | boolean {
  return TIER_FEATURES[userTier][feature]
}