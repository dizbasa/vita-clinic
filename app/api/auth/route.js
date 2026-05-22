import { NextResponse } from 'next/server'

const doctors = [
  { id: 1, name: 'Dr. Elena Morescu', specialty: 'Cardiologist',        initials: 'EM', color: '#2D5A3F', password: 'morescu2026', availability: 'Mon · Wed · Fri' },
  { id: 2, name: 'Dr. Andrei Lupu',   specialty: 'Orthopedic Surgeon',  initials: 'AL', color: '#4A5C3F', password: 'lupu2026',    availability: 'Tue · Thu · Sat' },
  { id: 3, name: 'Dr. Ioana Vasile',  specialty: 'Neurologist',         initials: 'IV', color: '#3F4A5C', password: 'vasile2026',  availability: 'Mon · Tue · Thu' },
  { id: 4, name: 'Dr. Radu Popescu',  specialty: 'General Practitioner',initials: 'RP', color: '#5C3F3F', password: 'popescu2026', availability: 'Mon – Fri' },
]

export async function POST(request) {
  const { name, password } = await request.json()
  const doctor = doctors.find(d => d.name === name && d.password === password)
  if (!doctor) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
  const { password: _, ...safeDoctor } = doctor
  return NextResponse.json({ doctor: safeDoctor })
}
