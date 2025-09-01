import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const gameId = searchParams.get('gameId')
    const playerId = searchParams.get('playerId')
    const teamId = searchParams.get('teamId')
    const statType = searchParams.get('statType')
    
    const supabase = createRouteHandlerClient(request)
    let query = supabase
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
      .order('created_at', { ascending: false })
    
    if (gameId) {
      query = query.eq('game_id', gameId)
    }
    
    if (playerId) {
      query = query.eq('player_id', playerId)
    }
    
    if (teamId) {
      query = query.eq('players.team_id', teamId)
    }
    
    if (statType) {
      query = query.eq('stat_type', statType)
    }
    
    const { data, error } = await query
    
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

export async function POST(request: NextRequest) {
  try {
    const statData: {
      game_id: string
      player_id: string
      stat_type: string
      value: number
      quarter?: number
      time_remaining?: string
    } = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('player_stats')
      .insert(statData)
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