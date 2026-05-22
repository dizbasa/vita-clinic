import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export async function GET() {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('appointment_date', { ascending: true })
    .order('appointment_time', { ascending: true })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(request) {
  const body = await request.json()
  const { patient_name, phone, reason, doctor, appointment_date, appointment_time } = body
  if (!patient_name || !phone || !appointment_date || !appointment_time || !doctor)
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  const { data, error } = await supabase
    .from('bookings')
    .insert([{ patient_name, phone, reason, doctor, appointment_date, appointment_time }])
    .select()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data[0], { status: 201 })
}
