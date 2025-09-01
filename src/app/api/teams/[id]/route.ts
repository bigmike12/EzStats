import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'
import { Tables } from '@/types/database'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: teamId } = await params
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('teams')
      .select(`
        *,
        organizations(
          id,
          name
        ),
        leagues(
          id,
          name,
          sport_type
        ),
        players(
          id,
          first_name,
          last_name,
          jersey_number,
          position,
          height_cm,
          weight_kg,
          date_of_birth,
          is_active
        ),
        coach:users(
          id,
          full_name,
          email,
          avatar_url
        )
      `)
      .eq('id', teamId)
      .single()
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: teamId } = await params
    const updates: Partial<Tables<'teams'>> = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('teams')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', teamId)
      .select()
      .single()
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: teamId } = await params
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('teams')
      .delete()
      .eq('id', teamId)
      .select()
      .single()
    
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }
    
    return NextResponse.json({ message: 'Team deleted successfully', data })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}