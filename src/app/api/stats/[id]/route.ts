import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'
import { Tables } from '@/types/database'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: statId } = await params
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('player_stats')
      .select(`
        *,
        players(
          id,
          first_name,
          last_name,
          jersey_number,
          position,
          teams(
            id,
            name
          )
        ),
        games(
          id,
          scheduled_at,
          status,
          home_team:teams!games_home_team_id_fkey(
            id,
            name
          ),
          away_team:teams!games_away_team_id_fkey(
            id,
            name
          )
        )
      `)
      .eq('id', statId)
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
    const { id: statId } = await params
    const updates: Partial<Tables<'player_stats'>> = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('player_stats')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', statId)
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
    const { id: statId } = await params
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('player_stats')
      .delete()
      .eq('id', statId)
      .select()
    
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