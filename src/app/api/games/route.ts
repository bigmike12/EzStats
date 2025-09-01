import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const leagueId = searchParams.get('leagueId')
    const teamId = searchParams.get('teamId')
    const status = searchParams.get('status')
    
    const supabase = createRouteHandlerClient(request)
    let query = supabase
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
          logo_url
        ),
        away_team:teams!games_away_team_id_fkey(
          id,
          name,
          logo_url
        )
      `)
      .order('scheduled_at', { ascending: false })
    
    if (leagueId) {
      query = query.eq('league_id', leagueId)
    }
    
    if (teamId) {
      query = query.or(`home_team_id.eq.${teamId},away_team_id.eq.${teamId}`)
    }
    
    if (status) {
      query = query.eq('status', status)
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
    const gameData: {
      league_id: string
      home_team_id: string
      away_team_id: string
      scheduled_at: string
      location?: string
      status?: 'scheduled' | 'in_progress' | 'completed' | 'cancelled'
    } = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('games')
      .insert(gameData)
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