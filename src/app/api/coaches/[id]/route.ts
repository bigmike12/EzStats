import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: coachId } = await params
    const supabase = createRouteHandlerClient(request)
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    
    // Get the coach membership record
    const { data: coachMembership, error: coachError } = await supabase
      .from('organization_members')
      .select('user_id, organization_id, role')
      .eq('id', coachId)
      .single()
    
    if (coachError || !coachMembership) {
      return NextResponse.json({ error: 'Coach not found' }, { status: 404 })
    }
    
    // Check if current user has permission to remove coaches from this organization
    const { data: userMembership, error: membershipError } = await supabase
      .from('organization_members')
      .select('role')
      .eq('user_id', user.id)
      .eq('organization_id', coachMembership.organization_id)
      .single()
    
    if (membershipError || !userMembership || !['admin', 'super_admin'].includes(userMembership.role)) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 })
    }
    
    // Don't allow removing super_admin users
    if (coachMembership.role === 'super_admin') {
      return NextResponse.json({ error: 'Cannot remove super admin users' }, { status: 403 })
    }
    
    // Remove the coach from the organization
    const { error: deleteError } = await supabase
      .from('organization_members')
      .delete()
      .eq('id', coachId)
    
    if (deleteError) {
      return NextResponse.json({ error: 'Failed to remove coach' }, { status: 500 })
    }
    
    return NextResponse.json({ message: 'Coach removed successfully' })
  } catch (error) {
    console.error('Error in coaches DELETE:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}