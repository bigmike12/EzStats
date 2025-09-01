import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient(request)
    
    const { searchParams } = new URL(request.url)
    const organizationId = searchParams.get('organizationId')
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    let query = supabase
      .from('organization_members')
      .select(`
        id,
        user_id,
        organization_id,
        role,
        joined_at,
        users!organization_members_user_id_fkey!inner (
          id,
          email,
          full_name,
          avatar_url
        ),
        organizations!inner (
          id,
          name
        )
      `)
      .in('role', ['coach', 'admin'])
    
    if (organizationId) {
      query = query.eq('organization_id', organizationId)
    }
    
    const { data: coaches, error } = await query
    
    if (error) {
      console.error('Error fetching coaches:', error)
      return NextResponse.json({ error: 'Failed to fetch coaches' }, { status: 500 })
    }
    
    // Transform the data to match the expected format
    const transformedCoaches = coaches?.map((coach: any) => ({
      id: coach.id,
      user_id: coach.user_id,
      organization_id: coach.organization_id,
      role: coach.role,
      joined_at: coach.joined_at,
      email: coach.users?.email,
      full_name: coach.users?.full_name,
      avatar_url: coach.users?.avatar_url,
      organization_name: coach.organizations?.name
    })) || []
    
    return NextResponse.json(transformedCoaches)
  } catch (error) {
    console.error('Error in coaches GET:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}