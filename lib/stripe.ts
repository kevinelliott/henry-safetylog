let stripeInstance: import('stripe').default | null = null

export function getStripe() {
  if (!stripeInstance) {
    const key = process.env.STRIPE_SECRET_KEY
    if (!key) {
      throw new Error('STRIPE_SECRET_KEY is not set')
    }
    // Dynamic import to avoid module-level init
    const Stripe = require('stripe')
    stripeInstance = new Stripe(key, { apiVersion: '2025-01-27.acacia' })
  }
  return stripeInstance
}

export const PLANS = {
  free: {
    name: 'Free',
    price: 0,
    worksites: 1,
    incidents_per_month: 10,
    osha_export: false,
    multi_user: false,
  },
  pro: {
    name: 'Pro',
    price: 29,
    priceId: process.env.STRIPE_PRO_PRICE_ID || '',
    worksites: 5,
    incidents_per_month: -1, // unlimited
    osha_export: true,
    multi_user: false,
  },
  enterprise: {
    name: 'Enterprise',
    price: 69,
    priceId: process.env.STRIPE_ENTERPRISE_PRICE_ID || '',
    worksites: -1, // unlimited
    incidents_per_month: -1,
    osha_export: true,
    multi_user: true,
    api_access: true,
  },
}
