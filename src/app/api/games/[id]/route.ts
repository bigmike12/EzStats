import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'
import { Tables } from '@/types/database'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: gameId } = await params
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('games')
      .select(`
        *,
        leagues(
          id,
          name
        ),
        home_team:teams!games_home_team_id_fkey(
          id,
          name,
          logo_url,
          players(
            id,
            first_name,
            last_name,
            jersey_number,
            position
          )
        ),
        away_team:teams!games_away_team_id_fkey(
          id,
          name,
          logo_url,
          players(
            id,
            first_name,
            last_name,
            jersey_number,
            position
          )
        )
      `)
      .eq('id', gameId)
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
    const { id: gameId } = await params
    const updates: Partial<Tables<'games'>> = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('games')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', gameId)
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
    const { id: gameId } = await params
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('games')
      .delete()
      .eq('id', gameId)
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