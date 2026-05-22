import './globals.css'

export const metadata = { title: 'Vita Clinic', description: 'Timișoara Medical Clinic' }

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
