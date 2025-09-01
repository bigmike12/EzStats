import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: leagueId } = await params
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('league_teams')
      .select(`
        *,
        teams(
          id,
          name,
          logo_url,
          description,
          coach_id,
          season,
          is_active,
          organizations(
            id,
            name
          ),
          players(
            id,
            first_name,
            last_name,
            is_active
          )
        )
      `)
      .eq('league_id', leagueId)
      .eq('teams.is_active', true)
    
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

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: leagueId } = await params
    const { teamId }: { teamId: string } = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('league_teams')
      .insert({ league_id: leagueId, team_id: teamId })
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
    const { id: leagueId } = await params
    const { teamId }: { teamId: string } = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('league_teams')
      .delete()
      .eq('league_id', leagueId)
      .eq('team_id', teamId)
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