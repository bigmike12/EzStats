import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 })
    }

    const supabase = createRouteHandlerClient(request)
    
    // Get organizations where user is a member
    const { data: membershipData, error: membershipError } = await supabase
      .from('organization_members')
      .select('organization_id, role')
      .eq('user_id', userId)
    
    if (membershipError) {
      return NextResponse.json({ error: membershipError.message }, { status: 500 })
    }
    
    // Get organizations where user is the owner
    const { data: ownedOrgs, error: ownedError } = await supabase
      .from('organizations')
      .select('*')
      .eq('owner_id', userId)
    
    if (ownedError) {
      return NextResponse.json({ error: ownedError.message }, { status: 500 })
    }
    
    // Get organizations where user is a member (not owner)
    let memberOrgs = []
    if (membershipData && membershipData.length > 0) {
      const organizationIds = membershipData.map(m => m.organization_id)
      
      const { data: memberOrgsData, error: memberOrgsError } = await supabase
        .from('organizations')
        .select('*')
        .in('id', organizationIds)
      
      if (memberOrgsError) {
        return NextResponse.json({ error: memberOrgsError.message }, { status: 500 })
      }
      
      memberOrgs = memberOrgsData || []
    }
    
    // Combine owned and member organizations
    const allOrgs = [...(ownedOrgs || []), ...memberOrgs]
    const data = allOrgs
    
    // Combine the data with role information
    const result = data?.map(org => {
      const membership = membershipData?.find(m => m.organization_id === org.id)
      const isOwner = org.owner_id === userId
      return {
        ...org,
        organization_members: [{
          user_id: userId,
          role: isOwner ? 'admin' : (membership?.role || 'player')
        }]
      }
    }) || []
    
    return NextResponse.json(result)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const orgData: {
      name: string
      description?: string
      owner_id: string
    } = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('organizations')
      .insert(orgData)
      .select()
      .single()
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    // Create membership record for the owner
    const { error: membershipError } = await supabase
      .from('organization_members')
      .insert({
        organization_id: data.id,
        user_id: orgData.owner_id,
        role: 'admin'
      })
    
    if (membershipError) {
      return NextResponse.json({ error: membershipError.message }, { status: 500 })
    }
    
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}