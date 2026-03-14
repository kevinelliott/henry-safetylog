import { clsx, type ClassValue } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function calculateTRIR(recordableIncidents: number, hoursWorked: number): number {
  if (hoursWorked === 0) return 0
  return (recordableIncidents * 200000) / hoursWorked
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export function severityColor(severity: string): string {
  switch (severity) {
    case 'fatal': return 'text-red-400 bg-red-900/30 border-red-800'
    case 'serious': return 'text-orange-400 bg-orange-900/30 border-orange-800'
    case 'moderate': return 'text-yellow-400 bg-yellow-900/30 border-yellow-800'
    case 'minor': return 'text-green-400 bg-green-900/30 border-green-800'
    default: return 'text-gray-400 bg-gray-800 border-gray-700'
  }
}

export function statusColor(status: string): string {
  switch (status) {
    case 'reported': return 'text-blue-400 bg-blue-900/30 border-blue-800'
    case 'investigating': return 'text-yellow-400 bg-yellow-900/30 border-yellow-800'
    case 'investigated': return 'text-purple-400 bg-purple-900/30 border-purple-800'
    case 'closed': return 'text-gray-400 bg-gray-800 border-gray-700'
    default: return 'text-gray-400 bg-gray-800 border-gray-700'
  }
}

export function typeLabel(type: string): string {
  switch (type) {
    case 'injury': return 'Injury'
    case 'near-miss': return 'Near Miss'
    case 'property-damage': return 'Property Damage'
    case 'environmental': return 'Environmental'
    default: return type
  }
}
