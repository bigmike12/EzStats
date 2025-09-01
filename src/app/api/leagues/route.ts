import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const organizationId = searchParams.get('organizationId')
    
    const supabase = createRouteHandlerClient(request)
    let query = supabase
      .from('leagues')
      .select(`
        *,
        organizations(
          id,
          name,
          sport_type
        ),
        league_teams(
          team_id,
          teams(
            id,
            name,
            is_active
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
    const leagueData: {
      name: string
      organization_id: string
      sport_type: 'Basketball' | 'Football' | 'Flag Football' | 'Soccer' | 'Baseball' | 'Hockey' | 'Volleyball' | 'Tennis' | 'Other'
      created_by: string
      description?: string
      season?: string
      start_date?: string
      end_date?: string
    } = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('leagues')
      .insert(leagueData)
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