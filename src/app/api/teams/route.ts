import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'
import { Tables } from '@/types/database'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const organizationId = searchParams.get('organizationId')
    
    const supabase = createRouteHandlerClient(request)
    let query = supabase
      .from('teams')
      .select(`
        *,
        organizations(
          id,
          name
        ),
        players(
          id,
          first_name,
          last_name,
          jersey_number,
          position,
          is_active
        ),
        coach:users(
          id,
          full_name,
          email
        ),
        league_teams(
          leagues(
            id,
            name
          )
        )
      `)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
    
    if (organizationId) {
      query = query.eq('organization_id', organizationId)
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
    const teamData: {
      name: string
      organization_id: string
      league_id?: string
      description?: string
      coach_id?: string
      season?: string
    } = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    
    // Insert team first
    const { data: team, error: teamError } = await supabase
      .from('teams')
      .insert(teamData)
      .select()
      .single()
    
    if (teamError) {
      return NextResponse.json({ error: teamError.message }, { status: 500 })
    }
    
    // If league_id is provided, also insert into league_teams junction table
    if (teamData.league_id && team) {
      const { error: junctionError } = await supabase
        .from('league_teams')
        .insert({
          league_id: teamData.league_id,
          team_id: team.id
        })
      
      if (junctionError) {
        // If junction insert fails, we should rollback the team creation
        // For now, we'll log the error but still return the team
        console.error('Failed to link team to league:', junctionError)
      }
    }
    
    return NextResponse.json(team)
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}