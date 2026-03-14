import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'SafetyLog — OSHA Incident Reporting for Construction & Manufacturing',
  description: 'Simple, powerful workplace safety incident reporting. OSHA 300 log generation, near-miss tracking, and investigation workflows for construction and manufacturing teams.',
  keywords: 'OSHA, safety incident reporting, workplace safety, OSHA 300 log, near-miss reporting, construction safety',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#0a0f1a] text-slate-100 antialiased">
        {children}
      </body>
    </html>
  )
}
