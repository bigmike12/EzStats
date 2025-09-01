'use client'

import { useMemo } from 'react'
import { useAuth } from '@/contexts/auth-context'
import { createFeatureGate, type FeatureLimits, type FeatureGateResult } from '@/lib/feature-gates'

export function useFeatureGate() {
  const { userProfile } = useAuth()
  
  const featureGate = useMemo(() => {
    return createFeatureGate(userProfile)
  }, [userProfile])

  const checkFeature = (feature: keyof FeatureLimits): FeatureGateResult => {
    return featureGate.checkFeature(feature)
  }

  const checkLimit = (feature: keyof FeatureLimits, currentUsage: number): FeatureGateResult => {
    return featureGate.checkLimit(feature, currentUsage)
  }

  const getTierLimits = (): FeatureLimits => {
    return featureGate.getTierLimits()
  }

  const isAllowed = (feature: keyof FeatureLimits): boolean => {
    return featureGate.checkFeature(feature).allowed
  }

  const canCreateMore = (feature: keyof FeatureLimits, currentUsage: number): boolean => {
    return featureGate.checkLimit(feature, currentUsage).allowed
  }

  return {
    checkFeature,
    checkLimit,
    getTierLimits,
    isAllowed,
    canCreateMore,
    userTier: userProfile?.subscription_tier || 'basic',
  }
}

export function useFeatureCheck(feature: keyof FeatureLimits) {
  const { checkFeature } = useFeatureGate()
  return checkFeature(feature)
}

export function useLimitCheck(feature: keyof FeatureLimits, currentUsage: number) {
  const { checkLimit } = useFeatureGate()
  return checkLimit(feature, currentUsage)
}