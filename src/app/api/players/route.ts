import { NextRequest, NextResponse } from 'next/server'
import { createRouteHandlerClient } from '@/lib/supabase-server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const teamId = searchParams.get('teamId')
    
    const supabase = createRouteHandlerClient(request)
    let query = supabase
      .from('players')
      .select(`
        *,
        teams(
          id,
          name,
          organizations(
            id,
            name
          )
        )
      `)
      .eq('is_active', true)
      .order('jersey_number', { ascending: true })
    
    if (teamId) {
      query = query.eq('team_id', teamId)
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
    const playerData: {
      team_id: string
      first_name: string
      last_name: string
      jersey_number?: number
      position?: string
      height_cm?: number
      weight_kg?: number
      date_of_birth?: string
      user_id?: string
      photo_url?: string
    } = await request.json()
    
    const supabase = createRouteHandlerClient(request)
    const { data, error } = await supabase
      .from('players')
      .insert(playerData)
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