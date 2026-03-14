'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase'
import { HardHat, Github, Chrome } from 'lucide-react'
import Link from 'next/link'

export default function LoginPage() {
  const [loading, setLoading] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleOAuth = async (provider: 'github' | 'google') => {
    setLoading(provider)
    setError(null)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (error) throw error
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Sign in failed')
      setLoading(null)
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 text-white">
            <HardHat className="w-8 h-8 text-orange-400" />
            <span className="text-2xl font-bold">SafetyLog</span>
          </Link>
          <p className="text-slate-400 mt-2">Sign in to your safety dashboard</p>
        </div>

        {/* Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <h1 className="text-xl font-bold text-white mb-6 text-center">Welcome back</h1>

          {error && (
            <div className="bg-red-900/30 border border-red-800 text-red-400 text-sm rounded-lg p-3 mb-4">
              {error}
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={() => handleOAuth('google')}
              disabled={!!loading}
              className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-900 font-medium py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
            >
              <Chrome className="w-5 h-5" />
              {loading === 'google' ? 'Connecting...' : 'Continue with Google'}
            </button>

            <button
              onClick={() => handleOAuth('github')}
              disabled={!!loading}
              className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 text-white font-medium py-3 px-4 rounded-xl transition-colors border border-slate-700 disabled:opacity-50"
            >
              <Github className="w-5 h-5" />
              {loading === 'github' ? 'Connecting...' : 'Continue with GitHub'}
            </button>
          </div>

          <div className="mt-6 pt-6 border-t border-slate-800 text-center">
            <p className="text-xs text-slate-500">
              By signing in, you agree to our Terms of Service and Privacy Policy.
              Your account will be created if you don&apos;t have one.
            </p>
          </div>
        </div>

        <p className="text-center mt-6 text-slate-500 text-sm">
          Need to file an incident report?{' '}
          <Link href="/report/demo" className="text-orange-400 hover:text-orange-300">
            Use the public form
          </Link>
        </p>
      </div>
    </div>
  )
}
