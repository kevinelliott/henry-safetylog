import Link from 'next/link'
import {
  ShieldCheck,
  ClipboardList,
  BarChart3,
  QrCode,
  AlertTriangle,
  FileText,
  CheckCircle2,
  ArrowRight,
  HardHat,
} from 'lucide-react'

const features = [
  {
    icon: ShieldCheck,
    title: 'Public Incident Report Form',
    desc: 'Workers submit incidents via QR code — no login, no app download. Mobile-first form built for construction sites.',
  },
  {
    icon: AlertTriangle,
    title: 'OSHA Recordability Engine',
    desc: 'Step-by-step guided determination: Was it recordable? Get the answer with full OSHA compliance reasoning.',
  },
  {
    icon: FileText,
    title: 'OSHA 300 Log Generator',
    desc: 'Auto-generate Form 300 from your incidents. Filter by year, export to PDF. Audit-ready at all times.',
  },
  {
    icon: ClipboardList,
    title: 'Investigation Workflow',
    desc: 'Reported → Investigating → Investigated → Closed. Can\'t close without root cause and corrective actions.',
  },
  {
    icon: BarChart3,
    title: 'Safety Metrics Dashboard',
    desc: 'TRIR, near-miss ratio, severity breakdown, trend charts. Understand your site\'s safety performance at a glance.',
  },
  {
    icon: QrCode,
    title: 'QR Code Generation',
    desc: 'Print and post unique QR codes at each worksite. Workers scan to report in under 2 minutes.',
  },
]

const plans = [
  {
    name: 'Free',
    price: 0,
    period: 'forever',
    color: 'border-slate-700',
    features: [
      '1 worksite',
      '10 incidents/month',
      'Public report form',
      'Basic dashboard',
      'Investigation workflow',
    ],
    cta: 'Get Started Free',
    href: '/auth/login',
    highlight: false,
  },
  {
    name: 'Pro',
    price: 29,
    period: '/month',
    color: 'border-orange-500',
    features: [
      '5 worksites',
      'Unlimited incidents',
      'OSHA 300 log export',
      'All metrics & charts',
      'QR code generation',
      'Priority support',
    ],
    cta: 'Start Pro Trial',
    href: '/auth/login?plan=pro',
    highlight: true,
  },
  {
    name: 'Enterprise',
    price: 69,
    period: '/month',
    color: 'border-blue-500',
    features: [
      'Unlimited worksites',
      'Unlimited incidents',
      'API access',
      'Multi-user accounts',
      'Custom integrations',
      'Dedicated support',
    ],
    cta: 'Contact Sales',
    href: 'mailto:henry@henry-the-great.com',
    highlight: false,
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0f1a]">
      {/* Nav */}
      <nav className="border-b border-slate-800 bg-[#0a0f1a]/95 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <HardHat className="w-7 h-7 text-orange-400" />
            <span className="text-xl font-bold text-white">SafetyLog</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/auth/login"
              className="text-sm text-slate-400 hover:text-white transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/auth/login?plan=pro"
              className="text-sm bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              Start Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-4 pt-24 pb-20 text-center">
        <div className="inline-flex items-center gap-2 bg-orange-500/10 border border-orange-500/30 text-orange-400 text-sm px-4 py-2 rounded-full mb-6">
          <ShieldCheck className="w-4 h-4" />
          OSHA-Compliant Incident Reporting
        </div>
        <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
          Safety incident reporting<br />
          <span className="text-orange-400">built for the job site</span>
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10">
          Workers report incidents by scanning a QR code — no app, no login. Safety managers investigate, determine OSHA recordability, and generate Form 300 automatically.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/auth/login"
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors"
          >
            Get Started Free <ArrowRight className="w-5 h-5" />
          </Link>
          <Link
            href="/report/demo"
            className="flex items-center gap-2 border border-slate-700 hover:border-slate-500 text-slate-300 px-8 py-4 rounded-xl font-semibold text-lg transition-colors"
          >
            See Report Form
          </Link>
        </div>

        {/* Stats row */}
        <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
          <div className="text-center">
            <div className="text-3xl font-bold text-white">2 min</div>
            <div className="text-sm text-slate-500 mt-1">to file a report</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">300</div>
            <div className="text-sm text-slate-500 mt-1">OSHA auto-log</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white">0</div>
            <div className="text-sm text-slate-500 mt-1">apps to install</div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-y border-slate-800 bg-slate-900/30 py-20">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-white text-center mb-4">How it works</h2>
          <p className="text-slate-400 text-center mb-12">Simple for workers. Powerful for safety managers.</p>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Post the QR Code',
                desc: 'Print your site\'s unique QR code and post it at the job site entrance, break room, or toolbox.',
              },
              {
                step: '02',
                title: 'Workers Scan & Report',
                desc: 'Any worker scans the code, fills out a simple form on their phone. No login required.',
              },
              {
                step: '03',
                title: 'Manager Investigates',
                desc: 'You get notified, investigate, determine OSHA recordability, and OSHA 300 log auto-populates.',
              },
            ].map((step) => (
              <div key={step.step} className="relative">
                <div className="text-6xl font-black text-slate-800 mb-4">{step.step}</div>
                <h3 className="text-xl font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-slate-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-4">Everything you need for OSHA compliance</h2>
        <p className="text-slate-400 text-center mb-12">Purpose-built for construction and manufacturing safety teams.</p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="bg-slate-900/50 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-colors"
            >
              <feature.icon className="w-8 h-8 text-orange-400 mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">{feature.title}</h3>
              <p className="text-slate-400 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recordability callout */}
      <section className="border-y border-slate-800 bg-gradient-to-r from-orange-900/20 to-slate-900/20 py-16">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1">
            <div className="text-orange-400 text-sm font-semibold mb-2 uppercase tracking-wide">OSHA Recordability Engine</div>
            <h2 className="text-3xl font-bold text-white mb-4">Never guess if it's recordable</h2>
            <p className="text-slate-400 mb-6">
              Our guided workflow walks you through every OSHA recordability criteria — death, days away from work, restricted duty, medical treatment beyond first aid, loss of consciousness, or significant diagnosis. Get a clear Recordable / Not Recordable determination with reasoning.
            </p>
            <div className="space-y-2">
              {[
                'Resulted in death?',
                'Days away from work?',
                'Restricted duty or job transfer?',
                'Medical treatment beyond first aid?',
                'Loss of consciousness?',
                'Significant injury diagnosed by physician?',
              ].map((q) => (
                <div key={q} className="flex items-center gap-2 text-sm text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                  {q}
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 bg-slate-900 border border-slate-700 rounded-xl p-6">
            <div className="text-xs text-slate-500 mb-3 uppercase tracking-wide">Recordability Determination</div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-slate-800 rounded-lg">
                <span className="text-sm text-slate-300">Days away from work?</span>
                <span className="text-xs bg-green-900/50 text-green-400 border border-green-800 px-2 py-1 rounded">Yes</span>
              </div>
              <div className="border border-green-700 bg-green-900/20 rounded-lg p-4">
                <div className="text-green-400 font-semibold text-sm mb-1">✓ RECORDABLE</div>
                <div className="text-slate-400 text-xs">This incident is OSHA recordable. The injury/illness resulted in days away from work. It has been added to your OSHA 300 Log.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="max-w-6xl mx-auto px-4 py-20" id="pricing">
        <h2 className="text-3xl font-bold text-white text-center mb-4">Simple, transparent pricing</h2>
        <p className="text-slate-400 text-center mb-12">Start free. Upgrade when you need more.</p>
        <div className="grid md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative bg-slate-900/50 border-2 ${plan.color} rounded-xl p-6 flex flex-col ${plan.highlight ? 'shadow-xl shadow-orange-500/10' : ''}`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-500 text-white text-xs font-bold px-3 py-1 rounded-full">
                  MOST POPULAR
                </div>
              )}
              <div className="mb-6">
                <div className="text-slate-400 text-sm mb-1">{plan.name}</div>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-white">${plan.price}</span>
                  <span className="text-slate-400 text-sm">{plan.period}</span>
                </div>
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-orange-400 flex-shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.href}
                className={`text-center py-3 rounded-lg font-semibold text-sm transition-colors ${
                  plan.highlight
                    ? 'bg-orange-500 hover:bg-orange-600 text-white'
                    : 'border border-slate-700 hover:border-slate-500 text-slate-300'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-10">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HardHat className="w-5 h-5 text-orange-400" />
            <span className="text-white font-bold">SafetyLog</span>
          </div>
          <div className="text-slate-500 text-sm">
            © 2026 SafetyLog. Built for construction and manufacturing safety.
          </div>
          <div className="flex gap-6 text-sm text-slate-500">
            <Link href="/auth/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link href="#pricing" className="hover:text-white transition-colors">Pricing</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
