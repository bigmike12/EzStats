import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function POST(request: NextRequest) {
  try {
    const supabase = createRouteHandlerClient(request)
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    const { email, full_name, organization_id, role } = await request.json()
    
    if (!email || !full_name || !organization_id || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }
    
    // Check if user has permission to invite coaches to this organization
    const { data: membership, error: membershipError } = await supabase
      .from('organization_members')
      .select('role')
      .eq('user_id', user.id)
      .eq('organization_id', organization_id)
      .single()
    
    if (membershipError || !membership || !['admin', 'super_admin'].includes(membership.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    
    // Check if user already exists
    const { data: existingUser, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single()
    
    let userId: string
    
    if (existingUser) {
      userId = existingUser.id
      
      // Check if user is already a member of this organization
      const { data: existingMembership } = await supabase
        .from('organization_members')
        .select('id')
        .eq('user_id', userId)
        .eq('organization_id', organization_id)
        .single()
      
      if (existingMembership) {
        return NextResponse.json({ error: 'User is already a member of this organization' }, { status: 400 })
      }
    } else {
      // Create new user record
      const { data: newUser, error: createUserError } = await supabase
        .from('users')
        .insert({
          email,
          full_name,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select('id')
        .single()
      
      if (createUserError || !newUser) {
        return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
      }
      
      userId = newUser.id
    }
    
    // Add user to organization
    const { data: newMembership, error: membershipCreateError } = await supabase
      .from('organization_members')
      .insert({
        user_id: userId,
        organization_id,
        role,
        joined_at: new Date().toISOString()
      })
      .select(`
        *,
        users!inner (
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
      .single()
    
    if (membershipCreateError) {
      return NextResponse.json({ error: 'Failed to add user to organization' }, { status: 500 })
    }
    
    // Transform the response
    const transformedMembership = {
      id: newMembership.id,
      user_id: newMembership.user_id,
      organization_id: newMembership.organization_id,
      role: newMembership.role,
      joined_at: newMembership.joined_at,
      email: newMembership.users?.email,
      full_name: newMembership.users?.full_name,
      avatar_url: newMembership.users?.avatar_url,
      organization_name: newMembership.organizations?.name
    }
    
    return NextResponse.json(transformedMembership)
  } catch (error) {
    console.error('Error in coaches invite POST:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}