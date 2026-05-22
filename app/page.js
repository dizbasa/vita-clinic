'use client'
import { useState, useEffect } from 'react'

const theme = {
  cream: '#F5F0E8', darkGreen: '#1A3A2A', midGreen: '#2D5A3F',
  accentGreen: '#4A8C5C', lightGreen: '#B8D4BE', gold: '#C9A84C',
  lightGold: '#F0E4C0', text: '#1A1A1A', muted: '#6B7A6E',
}

const doctors = [
  { id: 1, name: 'Dr. Elena Morescu', specialty: 'Cardiologist', experience: '18 years', education: 'University of Medicine, Bucharest · Harvard Medical School', bio: 'Dr. Morescu specializes in advanced cardiac imaging and non-invasive cardiology. She leads the clinic\'s Heart Health Program and has published over 30 peer-reviewed articles on early-stage heart disease detection.', services: ['Echocardiography', 'Stress Testing', 'Holter Monitoring', 'Preventive Cardiology'], availability: 'Mon · Wed · Fri', initials: 'EM', color: '#2D5A3F' },
  { id: 2, name: 'Dr. Andrei Lupu', specialty: 'Orthopedic Surgeon', experience: '14 years', education: 'University of Medicine, Cluj · Karolinska Institute', bio: 'Dr. Lupu is renowned for his minimally invasive orthopedic techniques. His work in joint preservation surgery has helped over 2,000 patients return to active lives without prosthetics.', services: ['Joint Replacement', 'Sports Medicine', 'Spine Surgery', 'Arthroscopy'], availability: 'Tue · Thu · Sat', initials: 'AL', color: '#4A5C3F' },
  { id: 3, name: 'Dr. Ioana Vasile', specialty: 'Neurologist', experience: '11 years', education: 'University of Medicine, Timișoara · UCL London', bio: 'Dr. Vasile focuses on neurological disorders including migraines, epilepsy, and multiple sclerosis. She brings a patient-first approach and has pioneered local MS treatment protocols.', services: ['EEG / EMG', 'MS Management', 'Migraine Clinic', 'Neurocognitive Testing'], availability: 'Mon · Tue · Thu', initials: 'IV', color: '#3F4A5C' },
  { id: 4, name: 'Dr. Radu Popescu', specialty: 'General Practitioner', experience: '22 years', education: 'University of Medicine, Timișoara', bio: 'The backbone of our clinic, Dr. Popescu provides comprehensive primary care with an emphasis on preventive medicine and chronic disease management. His patients describe him as thorough and reassuring.', services: ['Annual Check-ups', 'Chronic Disease', 'Vaccinations', 'Health Screenings'], availability: 'Mon – Fri', initials: 'RP', color: '#5C3F3F' },
]

const clinicServices = [
  { icon: '♥', name: 'Cardiology', desc: 'Comprehensive heart health — from diagnostics to long-term management.', doctor: 'Dr. Morescu' },
  { icon: '⚕', name: 'Orthopedics', desc: 'Bone, joint, and muscle care. Sports injuries to complex reconstructions.', doctor: 'Dr. Lupu' },
  { icon: '◎', name: 'Neurology', desc: 'Diagnosis and treatment of brain and nervous system conditions.', doctor: 'Dr. Vasile' },
  { icon: '✚', name: 'General Medicine', desc: 'Your first port of call. Preventive care, check-ups, referrals.', doctor: 'Dr. Popescu' },
  { icon: '◈', name: 'Diagnostics Lab', desc: 'In-house blood work, imaging, and functional testing — same day results.', doctor: 'All doctors' },
  { icon: '◇', name: 'Wellness Program', desc: 'Personalised health plans, nutrition guidance, and lifestyle coaching.', doctor: 'All doctors' },
]

const timeSlots = ['09:00','09:30','10:00','10:30','11:00','11:30','14:00','14:30','15:00','15:30','16:00','16:30']
const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December']

function getDaysInMonth(year, month) {
  const days = []
  const firstDay = new Date(year, month, 1).getDay()
  const total = new Date(year, month + 1, 0).getDate()
  for (let i = 0; i < (firstDay === 0 ? 6 : firstDay - 1); i++) days.push(null)
  for (let d = 1; d <= total; d++) days.push(d)
  return days
}


export default function ClinicApp() {
  const [page, setPage] = useState('home')
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [calMonth, setCalMonth] = useState(new Date().getMonth())
  const [calYear] = useState(new Date().getFullYear())
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedSlot, setSelectedSlot] = useState(null)
  const [selectedDocFilter, setSelectedDocFilter] = useState('any')
  const [bookingForm, setBookingForm] = useState({ name: '', phone: '', reason: '' })
  const [bookingDone, setBookingDone] = useState(false)
  const [bookingError, setBookingError] = useState('')
  const [saving, setSaving] = useState(false)
  const [allBookings, setAllBookings] = useState([])
  const [loadingBookings, setLoadingBookings] = useState(false)

  // Medic login
  const [loggedInDoctor, setLoggedInDoctor] = useState(null)
  const [loginForm, setLoginForm] = useState({ name: '', password: '' })
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const today = new Date()
  const days = getDaysInMonth(calYear, calMonth)

  // Fetch all bookings from API
  const fetchBookings = async () => {
    setLoadingBookings(true)
    try {
      const res = await fetch('/api/bookings')
      const data = await res.json()
      setAllBookings(Array.isArray(data) ? data : [])
    } catch(e) { console.error(e) }
    setLoadingBookings(false)
  }

  useEffect(() => { fetchBookings() }, [])

  // Bookings as a map for calendar: { "2026-06-01": ["09:00"] }
  const bookingsMap = allBookings.reduce((acc, b) => {
    if (!acc[b.appointment_date]) acc[b.appointment_date] = []
    acc[b.appointment_date].push(b.appointment_time)
    return acc
  }, {})

  const dateKey = selectedDate
    ? `${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(selectedDate).padStart(2,'0')}`
    : null
  const takenSlots = dateKey ? (bookingsMap[dateKey] || []) : []

  const handleBook = async () => {
    if (!bookingForm.name || !bookingForm.phone || !selectedSlot || !dateKey) return
    setSaving(true); setBookingError('')
    try {
      const doctorName = selectedDocFilter === 'any'
        ? 'Any available doctor'
        : doctors.find(d => String(d.id) === String(selectedDocFilter))?.name || 'Any available doctor'
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patient_name: bookingForm.name, phone: bookingForm.phone, reason: bookingForm.reason, doctor: doctorName, appointment_date: dateKey, appointment_time: selectedSlot })
      })
      if (!res.ok) { const e = await res.json(); throw new Error(e.error) }
      await fetchBookings()
      setBookingDone(true)
    } catch(e) { setBookingError('Failed to save: ' + e.message) }
    setSaving(false)
  }

  const handleLogin = async () => {
    setLoggingIn(true); setLoginError('')
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      })
      if (!res.ok) throw new Error('Invalid name or password')
      const { doctor } = await res.json()
      setLoggedInDoctor(doctor)
      setLoginForm({ name: '', password: '' })
    } catch(e) { setLoginError(e.message) }
    setLoggingIn(false)
  }

  const myBookings = loggedInDoctor
    ? allBookings.filter(b => b.doctor === loggedInDoctor.name)
    : []

  const resetBooking = () => { setBookingDone(false); setSelectedDate(null); setSelectedSlot(null); setBookingForm({ name: '', phone: '', reason: '' }); setBookingError('') }
  const goToDoctor = (doc) => { setSelectedDoctor(doc); setPage('doctor') }
  const rule = <div style={{ width:48,height:2,background:theme.gold,margin:'16px 0 24px' }} />

  return (
    <div style={{ fontFamily:"'Georgia',serif", background:theme.cream, minHeight:'100vh', color:theme.text }}>
      

      {/* NAV */}
      <header style={{ background:theme.darkGreen, padding:'0 40px', display:'flex', alignItems:'center', justifyContent:'space-between', height:64, position:'sticky', top:0, zIndex:100, boxShadow:'0 2px 16px rgba(0,0,0,.18)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, cursor:'pointer' }} onClick={() => setPage('home')}>
          <div style={{ width:32,height:32,border:'2px solid '+theme.gold,display:'flex',alignItems:'center',justifyContent:'center',color:theme.gold,fontSize:16 }}>✚</div>
          <div>
            <div style={{ fontFamily:"'Cormorant Garamond',serif",color:theme.cream,fontSize:18,fontWeight:600,lineHeight:1.1 }}>Vita Clinic</div>
            <div style={{ fontFamily:"'DM Sans',sans-serif",color:theme.lightGreen,fontSize:10,letterSpacing:'0.18em',textTransform:'uppercase' }}>Timișoara</div>
          </div>
        </div>
        <nav style={{ display:'flex', gap:32, alignItems:'center' }}>
          {[['home','Services'],['team','Our Team'],['calendar','Appointments'],['medic','Medic Login']].map(([p,l]) => (
            <span key={p} className="nav-link"
              style={{ color: page===p||(page==='doctor'&&p==='team') ? theme.cream : theme.lightGreen, borderBottomColor: page===p||(page==='doctor'&&p==='team') ? theme.gold : 'transparent' }}
              onClick={() => { setPage(p); setSelectedDoctor(null) }}>{l}</span>
          ))}
          {loggedInDoctor && (
            <span style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,color:theme.lightGreen,background:'rgba(255,255,255,.1)',padding:'4px 10px',borderRadius:2 }}>
              {loggedInDoctor.initials} <span style={{ cursor:'pointer', color:theme.gold, marginLeft:6 }} onClick={() => setLoggedInDoctor(null)}>✕</span>
            </span>
          )}
        </nav>
      </header>

      {/* HOME */}
      {page === 'home' && (
        <div className="fade-in">
          <div style={{ background:theme.midGreen, padding:'80px 40px', position:'relative', overflow:'hidden' }}>
            <div style={{ position:'absolute',top:-60,right:-60,width:320,height:320,borderRadius:'50%',border:'60px solid rgba(201,168,76,.08)' }} />
            <div style={{ maxWidth:640, position:'relative' }}>
              <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.22em',textTransform:'uppercase',color:theme.lightGold,marginBottom:18 }}>Est. 2004 · Timișoara, Romania</div>
              <h1 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:'clamp(42px,6vw,68px)',fontWeight:300,color:theme.cream,lineHeight:1.1,marginBottom:20 }}>Medicine with<br /><em>precision & care</em></h1>
              <p style={{ fontFamily:"'DM Sans',sans-serif",color:theme.lightGreen,fontSize:16,lineHeight:1.7,marginBottom:32,maxWidth:480 }}>Vita Clinic brings together Timișoara's leading specialists under one roof — offering expert diagnostics, treatment, and ongoing care for the whole family.</p>
              <div style={{ display:'flex', gap:14 }}>
                <button className="btn-primary" onClick={() => setPage('calendar')}>Book Appointment</button>
                <button className="btn-outline" style={{ color:theme.lightGreen }} onClick={() => setPage('team')}>Meet Our Doctors</button>
              </div>
            </div>
          </div>
          <div style={{ background:theme.lightGold, display:'flex', justifyContent:'center' }}>
            {[['4','Specialists'],['20+','Years Experience'],['12,000+','Patients Treated'],['6','Services']].map(([n,l]) => (
              <div key={l} style={{ padding:'28px 48px', textAlign:'center', borderRight:'1px solid #DDD5B8' }}>
                <div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:32,fontWeight:600,color:theme.darkGreen }}>{n}</div>
                <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.12em',textTransform:'uppercase',color:theme.muted,marginTop:4 }}>{l}</div>
              </div>
            ))}
          </div>
          <div style={{ maxWidth:1100, margin:'0 auto', padding:'72px 40px' }}>
            <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.22em',textTransform:'uppercase',color:theme.muted }}>What We Offer</div>
            {rule}
            <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:38,fontWeight:300,color:theme.darkGreen,marginBottom:48 }}>Our Clinical Services</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:1, background:'#E5DFD3' }}>
              {clinicServices.map(s => (
                <div key={s.name} className="card" style={{ padding:'36px 32px' }}>
                  <div style={{ fontSize:28,color:theme.accentGreen,marginBottom:16 }}>{s.icon}</div>
                  <h3 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:600,color:theme.darkGreen,marginBottom:8 }}>{s.name}</h3>
                  <p style={{ fontFamily:"'DM Sans',sans-serif",fontSize:14,color:theme.muted,lineHeight:1.6,marginBottom:16 }}>{s.desc}</p>
                  <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:12,color:theme.accentGreen }}>→ {s.doctor}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background:theme.darkGreen, padding:'56px 40px', textAlign:'center' }}>
            <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:36,fontWeight:300,color:theme.cream,marginBottom:12 }}>Ready to take care of your health?</h2>
            <p style={{ fontFamily:"'DM Sans',sans-serif",color:theme.lightGreen,fontSize:15,marginBottom:28 }}>Schedule a consultation with one of our specialists today.</p>
            <button className="btn-primary" style={{ background:theme.gold, color:theme.darkGreen }} onClick={() => setPage('calendar')}>Schedule Now</button>
          </div>
        </div>
      )}

      {/* TEAM */}
      {page === 'team' && (
        <div className="fade-in" style={{ maxWidth:1100, margin:'0 auto', padding:'64px 40px' }}>
          <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.22em',textTransform:'uppercase',color:theme.muted }}>The People Behind Your Care</div>
          {rule}
          <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:42,fontWeight:300,color:theme.darkGreen,marginBottom:48 }}>Our Medical Team</h2>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:24 }}>
            {doctors.map(doc => (
              <div key={doc.id} className="card" style={{ padding:'40px 36px', cursor:'pointer' }} onClick={() => goToDoctor(doc)}>
                <div style={{ display:'flex', gap:20, alignItems:'flex-start', marginBottom:20 }}>
                  <div style={{ width:64,height:64,borderRadius:'50%',background:doc.color,display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontFamily:"'Cormorant Garamond',serif",fontSize:22,fontWeight:600,flexShrink:0 }}>{doc.initials}</div>
                  <div>
                    <h3 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:24,fontWeight:600,color:theme.darkGreen }}>{doc.name}</h3>
                    <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:12,color:theme.gold,letterSpacing:'0.1em',textTransform:'uppercase',marginTop:2 }}>{doc.specialty}</div>
                    <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:12,color:theme.muted,marginTop:4 }}>{doc.experience} experience</div>
                  </div>
                </div>
                <p style={{ fontFamily:"'DM Sans',sans-serif",fontSize:14,color:theme.muted,lineHeight:1.65,marginBottom:20 }}>{doc.bio.slice(0,120)}…</p>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                  <span style={{ fontFamily:"'DM Sans',sans-serif",fontSize:12,color:theme.muted }}>📅 {doc.availability}</span>
                  <span style={{ fontFamily:"'DM Sans',sans-serif",fontSize:12,color:theme.accentGreen }}>View Profile →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DOCTOR */}
      {page === 'doctor' && selectedDoctor && (
        <div className="fade-in">
          <div style={{ background:'#F0EBE0', borderBottom:'1px solid #E5DFD3', padding:'14px 40px' }}>
            <span style={{ fontFamily:"'DM Sans',sans-serif",fontSize:13,color:theme.muted,cursor:'pointer' }} onClick={() => setPage('team')}>← Back to Team</span>
          </div>
          <div style={{ background:selectedDoctor.color, padding:'64px 40px 48px' }}>
            <div style={{ maxWidth:860, margin:'0 auto', display:'flex', gap:36, alignItems:'flex-end' }}>
              <div style={{ width:100,height:100,borderRadius:'50%',background:'rgba(255,255,255,.15)',border:'3px solid rgba(255,255,255,.4)',display:'flex',alignItems:'center',justifyContent:'center',color:'#fff',fontFamily:"'Cormorant Garamond',serif",fontSize:36,fontWeight:600,flexShrink:0 }}>{selectedDoctor.initials}</div>
              <div>
                <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.2em',textTransform:'uppercase',color:'rgba(255,255,255,.6)',marginBottom:8 }}>Vita Clinic · {selectedDoctor.specialty}</div>
                <h1 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:48,fontWeight:300,color:'#fff',lineHeight:1 }}>{selectedDoctor.name}</h1>
                <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'rgba(255,255,255,.7)',marginTop:10 }}>{selectedDoctor.experience} of clinical experience</div>
              </div>
            </div>
          </div>
          <div style={{ maxWidth:860, margin:'0 auto', padding:'56px 40px' }}>
            {rule}
            <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:28,color:theme.darkGreen,marginBottom:16 }}>About</h2>
            <p style={{ fontFamily:"'DM Sans',sans-serif",fontSize:15,color:theme.muted,lineHeight:1.75,marginBottom:40 }}>{selectedDoctor.bio}</p>
            <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:28,color:theme.darkGreen,marginBottom:16 }}>Services Offered</h2>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, marginBottom:32 }}>
              {selectedDoctor.services.map(sv => (
                <div key={sv} style={{ padding:'14px 18px',background:'#fff',border:'1px solid #E5DFD3',fontFamily:"'DM Sans',sans-serif",fontSize:14,color:theme.darkGreen,display:'flex',alignItems:'center',gap:10 }}>
                  <span style={{ color:theme.gold }}>◈</span>{sv}
                </div>
              ))}
            </div>
            <button className="btn-primary" onClick={() => setPage('calendar')}>Book a Consultation</button>
          </div>
        </div>
      )}

      {/* CALENDAR / BOOKING */}
      {page === 'calendar' && (
        <div className="fade-in">
          <div style={{ background:theme.midGreen, padding:'56px 40px 40px' }}>
            <div style={{ maxWidth:940, margin:'0 auto' }}>
              <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.22em',textTransform:'uppercase',color:theme.lightGreen,marginBottom:12 }}>Vita Clinic</div>
              <h1 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:46,fontWeight:300,color:theme.cream }}>Book an Appointment</h1>
            </div>
          </div>
          <div style={{ maxWidth:940, margin:'0 auto', padding:'48px 40px', display:'grid', gridTemplateColumns:'1fr 1fr', gap:40 }}>
            <div>
              <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:26,color:theme.darkGreen,marginBottom:8 }}>Select a Date</h2>
              {rule}
              <div style={{ marginBottom:20 }}>
                <label style={{ fontFamily:"'DM Sans',sans-serif",fontSize:12,letterSpacing:'0.1em',textTransform:'uppercase',color:theme.muted,display:'block',marginBottom:8 }}>Filter by Doctor</label>
                <select className="input-field" value={selectedDocFilter} onChange={e => setSelectedDocFilter(e.target.value)}>
                  <option value="any">Any Available Doctor</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>)}
                </select>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
                <button style={{ background:'none',border:'none',cursor:'pointer',fontSize:18,color:theme.darkGreen }} onClick={() => setCalMonth(m => Math.max(0,m-1))}>‹</button>
                <div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:theme.darkGreen }}>{monthNames[calMonth]} {calYear}</div>
                <button style={{ background:'none',border:'none',cursor:'pointer',fontSize:18,color:theme.darkGreen }} onClick={() => setCalMonth(m => Math.min(11,m+1))}>›</button>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(7,36px)', gap:4 }}>
                {['M','T','W','T','F','S','S'].map((d,i) => (
                  <div key={i} style={{ width:36,height:28,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:"'DM Sans',sans-serif",fontSize:11,color:theme.muted }}>{d}</div>
                ))}
                {days.map((d,i) => {
                  const isToday = d && d===today.getDate() && calMonth===today.getMonth() && calYear===today.getFullYear()
                  const isPast = d && new Date(calYear,calMonth,d) < new Date(today.toDateString())
                  const isSel = d===selectedDate
                  return (
                    <div key={i} className={`cal-day${!d?' empty':''}${isPast?' past':''}${isSel?' selected':''}${isToday&&!isSel?' today':''}`}
                      onClick={() => { if(d && !isPast){ setSelectedDate(d); setSelectedSlot(null) } }}>
                      {d||''}
                    </div>
                  )
                })}
              </div>
              {selectedDate && (
                <div style={{ marginTop:28 }}>
                  <h3 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:20,color:theme.darkGreen,marginBottom:14 }}>
                    {monthNames[calMonth]} {selectedDate} — Available Times
                    {loadingBookings && <span style={{ fontFamily:"'DM Sans',sans-serif",fontSize:12,color:theme.muted,marginLeft:10 }}>Loading…</span>}
                  </h3>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                    {timeSlots.map(t => (
                      <div key={t} className={`slot${takenSlots.includes(t)?' taken':''}${selectedSlot===t?' selected':''}`}
                        onClick={() => { if(!takenSlots.includes(t)) setSelectedSlot(t) }}>{t}</div>
                    ))}
                  </div>
                  <div style={{ marginTop:10,fontFamily:"'DM Sans',sans-serif",fontSize:11,color:theme.muted }}>Strikethrough = already booked</div>
                </div>
              )}
            </div>
            <div>
              <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:26,color:theme.darkGreen,marginBottom:8 }}>Your Details</h2>
              {rule}
              {bookingDone ? (
                <div style={{ background:'#EAF5EC',border:'1px solid #A8D4AD',padding:'32px 28px',textAlign:'center' }}>
                  <div style={{ fontSize:40,marginBottom:12 }}>✓</div>
                  <h3 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:26,color:theme.darkGreen,marginBottom:8 }}>Appointment Confirmed</h3>
                  <p style={{ fontFamily:"'DM Sans',sans-serif",fontSize:14,color:theme.muted,marginBottom:4 }}>{monthNames[calMonth]} {selectedDate}, {calYear} at {selectedSlot}</p>
                  <p style={{ fontFamily:"'DM Sans',sans-serif",fontSize:13,color:theme.accentGreen,marginBottom:4 }}>✓ Saved to database</p>
                  <button className="btn-primary" style={{ marginTop:24 }} onClick={resetBooking}>Book Another</button>
                </div>
              ) : (
                <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                  {selectedDate && selectedSlot && (
                    <div style={{ background:theme.lightGold,border:'1px solid #DDD5B8',padding:'14px 18px' }}>
                      <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:13,color:theme.darkGreen }}>📅 {monthNames[calMonth]} {selectedDate}, {calYear} · ⏰ {selectedSlot}</div>
                    </div>
                  )}
                  {['Full Name *','Phone Number *','Reason for Visit'].map((label, i) => (
                    <div key={label}>
                      <label style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.1em',textTransform:'uppercase',color:theme.muted,display:'block',marginBottom:6 }}>{label}</label>
                      {i < 2
                        ? <input className="input-field" placeholder={i===0?'e.g. Maria Ionescu':'+40 7XX XXX XXX'} value={i===0?bookingForm.name:bookingForm.phone} onChange={e => setBookingForm(f => i===0?{...f,name:e.target.value}:{...f,phone:e.target.value})} />
                        : <textarea className="input-field" rows={3} style={{ resize:'vertical' }} value={bookingForm.reason} onChange={e => setBookingForm(f=>({...f,reason:e.target.value}))} />
                      }
                    </div>
                  ))}
                  {bookingError && <div style={{ background:'#FFF3E0',border:'1px solid #FFCC80',padding:'10px 14px',fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'#E65100' }}>{bookingError}</div>}
                  <button className="btn-primary" style={{ display:'flex',alignItems:'center',justifyContent:'center',gap:10 }}
                    onClick={handleBook} disabled={!selectedDate||!selectedSlot||!bookingForm.name||!bookingForm.phone||saving}>
                    {saving ? <><span className="spinner" /> Saving…</> : !selectedDate ? 'Select a date first' : !selectedSlot ? 'Select a time slot' : 'Confirm Appointment'}
                  </button>
                </div>
              )}
              <div style={{ marginTop:36,padding:'28px 24px',background:'#fff',border:'1px solid #E5DFD3' }}>
                <h3 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:22,color:theme.darkGreen,marginBottom:16 }}>Contact & Location</h3>
                {[['📍','Str. Memorandumului 12, Timișoara 300114'],['📞','+40 256 123 456'],['✉','contact@vitaclinic.ro'],['🕐','Mon–Fri: 08:00–20:00 · Sat: 09:00–14:00']].map(([icon,text]) => (
                  <div key={text} style={{ display:'flex',gap:12,marginBottom:12,fontFamily:"'DM Sans',sans-serif",fontSize:13,color:theme.muted,lineHeight:1.5 }}><span>{icon}</span><span>{text}</span></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MEDIC LOGIN / DASHBOARD */}
      {page === 'medic' && (
        <div className="fade-in">
          {!loggedInDoctor ? (
            <div style={{ maxWidth:440, margin:'80px auto', padding:'0 40px' }}>
              <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.22em',textTransform:'uppercase',color:theme.muted }}>Staff Access</div>
              {rule}
              <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:36,color:theme.darkGreen,marginBottom:32 }}>Medic Login</h2>
              <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
                <div>
                  <label style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.1em',textTransform:'uppercase',color:theme.muted,display:'block',marginBottom:6 }}>Select Doctor</label>
                  <select className="input-field" value={loginForm.name} onChange={e => setLoginForm(f=>({...f,name:e.target.value}))}>
                    <option value="">— Choose your name —</option>
                    {doctors.map(d => <option key={d.id} value={d.name}>{d.name} — {d.specialty}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.1em',textTransform:'uppercase',color:theme.muted,display:'block',marginBottom:6 }}>Password</label>
                  <input className="input-field" type="password" placeholder="Enter your password" value={loginForm.password} onChange={e => setLoginForm(f=>({...f,password:e.target.value}))}
                    onKeyDown={e => e.key==='Enter' && handleLogin()} />
                </div>
                {loginError && <div style={{ background:'#FFF3E0',border:'1px solid #FFCC80',padding:'10px 14px',fontFamily:"'DM Sans',sans-serif",fontSize:13,color:'#E65100' }}>{loginError}</div>}
                <button className="btn-primary" style={{ display:'flex',alignItems:'center',justifyContent:'center',gap:10 }}
                  onClick={handleLogin} disabled={!loginForm.name||!loginForm.password||loggingIn}>
                  {loggingIn ? <><span className="spinner" /> Signing in…</> : 'Sign In'}
                </button>
              </div>
              <div style={{ marginTop:32,padding:'16px 20px',background:theme.lightGold,border:'1px solid #DDD5B8',fontFamily:"'DM Sans',sans-serif",fontSize:12,color:theme.muted }}>
                <strong>Default passwords:</strong> lastname + 2026<br />e.g. Dr. Morescu → <code>morescu2026</code>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth:1000, margin:'0 auto', padding:'56px 40px' }}>
              {/* Dashboard header */}
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:40 }}>
                <div>
                  <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:11,letterSpacing:'0.22em',textTransform:'uppercase',color:theme.muted }}>My Appointments</div>
                  {rule}
                  <h2 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:38,color:theme.darkGreen }}>Welcome, {loggedInDoctor.name}</h2>
                  <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:14,color:theme.muted,marginTop:6 }}>{loggedInDoctor.specialty} · {loggedInDoctor.availability}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:48,color:theme.darkGreen,fontWeight:600 }}>{myBookings.length}</div>
                  <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:12,color:theme.muted,letterSpacing:'0.08em' }}>Total bookings</div>
                </div>
              </div>

              {/* Upcoming vs past */}
              {['Upcoming','Past'].map(section => {
                const todayStr = today.toISOString().split('T')[0]
                const filtered = myBookings.filter(b => section==='Upcoming' ? b.appointment_date >= todayStr : b.appointment_date < todayStr)
                  .sort((a,b) => section==='Upcoming' ? a.appointment_date.localeCompare(b.appointment_date) : b.appointment_date.localeCompare(a.appointment_date))
                return (
                  <div key={section} style={{ marginBottom:40 }}>
                    <h3 style={{ fontFamily:"'Cormorant Garamond',serif",fontSize:24,color:theme.darkGreen,marginBottom:16 }}>
                      {section} <span style={{ fontFamily:"'DM Sans',sans-serif",fontSize:14,color:theme.muted,fontWeight:400 }}>({filtered.length})</span>
                    </h3>
                    {filtered.length === 0 ? (
                      <div style={{ fontFamily:"'DM Sans',sans-serif",fontSize:14,color:theme.muted,padding:'24px 20px',background:'#fff',border:'1px solid #E5DFD3' }}>No {section.toLowerCase()} appointments.</div>
                    ) : (
                      <div style={{ background:'#fff', border:'1px solid #E5DFD3' }}>
                        <div className="appt-row" style={{ background:theme.lightGold, fontWeight:500, fontSize:11, letterSpacing:'0.08em', textTransform:'uppercase', color:theme.muted }}>
                          <span>Date</span><span>Time</span><span>Patient</span><span>Reason</span>
                        </div>
                        {filtered.map(b => (
                          <div key={b.id} className="appt-row">
                            <span style={{ color:theme.darkGreen, fontWeight:500 }}>{b.appointment_date}</span>
                            <span style={{ background:theme.lightGold, padding:'2px 8px', fontSize:12 }}>{b.appointment_time}</span>
                            <div>
                              <div style={{ fontWeight:500, color:theme.darkGreen }}>{b.patient_name}</div>
                              <div style={{ fontSize:12, color:theme.muted }}>{b.phone}</div>
                            </div>
                            <span style={{ color:theme.muted, fontSize:12 }}>{b.reason || '—'}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}

              <button className="btn-outline" style={{ color:theme.darkGreen }} onClick={() => { setLoggedInDoctor(null); setPage('home') }}>Sign Out</button>
            </div>
          )}
        </div>
      )}

      <footer style={{ background:theme.darkGreen, padding:'32px 40px', display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:40 }}>
        <div style={{ fontFamily:"'Cormorant Garamond',serif",color:theme.lightGreen,fontSize:16 }}>Vita Clinic · Timișoara</div>
        <div style={{ fontFamily:"'DM Sans',sans-serif",color:theme.muted,fontSize:12 }}>© 2026 Vita Clinic. All rights reserved.</div>
      </footer>
    </div>
  )
}
