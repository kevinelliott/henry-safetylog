import Link from "next/link"
import { Shield, AlertTriangle, FileText, ClipboardCheck, Users, CheckCircle, XCircle, ArrowRight, Building2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-slate-800/50 bg-slate-900/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="text-lg font-bold">SafetyLog</span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-slate-400 hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="text-sm text-slate-400 hover:text-white transition-colors">Pricing</a>
              <a href="#pain-points" className="text-sm text-slate-400 hover:text-white transition-colors">Why SafetyLog</a>
            </div>
            <div className="flex items-center gap-3">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="text-slate-300 hover:text-white">
                  Log In
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-500">
                  Start Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-sm text-blue-400 mb-8">
            <AlertTriangle className="h-3.5 w-3.5" />
            OSHA fines increased 40% in 2024. Are you protected?
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
            Stop OSHA Violations
            <span className="block text-blue-400">Before They Happen</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-3xl mx-auto mb-10">
            SafetyLog helps construction and manufacturing companies log incidents, generate OSHA 300 logs automatically,
            and build a culture of safety — before inspectors show up.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white px-8 h-12 text-base">
                Start Free 14-Day Trial
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline" className="border-slate-600 text-slate-300 hover:text-white hover:bg-slate-800 px-8 h-12 text-base">
                View Live Demo
              </Button>
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate-500">No credit card required. Cancel anytime.</p>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="border-y border-slate-800 bg-slate-900/50 py-10 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-red-400 mb-1">$16,131</div>
            <div className="text-sm text-slate-400">Per serious OSHA violation</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-red-400 mb-1">$161,323</div>
            <div className="text-sm text-slate-400">Per willful/repeat violation</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-red-400 mb-1">2.8M</div>
            <div className="text-sm text-slate-400">Workplace injuries per year in the US</div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Everything You Need for OSHA Compliance</h2>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Built by safety professionals, for safety professionals. Every feature designed to reduce your risk.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: AlertTriangle,
                title: "Incident Reporting",
                description:
                  "Log incidents from any device in under 2 minutes. Attach photo evidence, capture GPS location, and auto-classify OSHA recordability.",
                color: "text-orange-400",
                bg: "bg-orange-500/10",
              },
              {
                icon: FileText,
                title: "OSHA 300 Log",
                description:
                  "Auto-generated, always up-to-date OSHA 300/300A forms. Export to PDF or CSV for inspection readiness in one click.",
                color: "text-blue-400",
                bg: "bg-blue-500/10",
              },
              {
                icon: ClipboardCheck,
                title: "Safety Inspections",
                description:
                  "Run jobsite inspections with customizable checklists. Track corrective actions to closure and never miss a follow-up.",
                color: "text-green-400",
                bg: "bg-green-500/10",
              },
              {
                icon: Users,
                title: "Worker Portal",
                description:
                  "Workers report incidents via a unique URL — no login needed. Anonymous reporting builds a culture of honest safety feedback.",
                color: "text-purple-400",
                bg: "bg-purple-500/10",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 hover:border-slate-700 transition-colors"
              >
                <div className={`inline-flex h-12 w-12 items-center justify-center rounded-lg ${feature.bg} mb-4`}>
                  <feature.icon className={`h-6 w-6 ${feature.color}`} />
                </div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pain Points - Before / After */}
      <section id="pain-points" className="py-24 px-4 sm:px-6 lg:px-8 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">From Chaos to Compliance</h2>
            <p className="text-lg text-slate-400">See how SafetyLog transforms your safety program</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Before */}
            <div className="rounded-xl border border-red-900/50 bg-red-950/20 p-8">
              <div className="flex items-center gap-2 mb-6">
                <XCircle className="h-5 w-5 text-red-400" />
                <h3 className="text-lg font-semibold text-red-400">Before SafetyLog</h3>
              </div>
              <ul className="space-y-4">
                {[
                  "OSHA 300 log lives in an Excel spreadsheet nobody updates",
                  "Incidents reported verbally or via text — easy to forget",
                  "Audit arrives and you scramble for 3 days to compile records",
                  "No way to track corrective action follow-through",
                  "Workers afraid to report — no anonymous option",
                  "Fines for missing or incomplete recordkeeping",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-400">
                    <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            {/* After */}
            <div className="rounded-xl border border-green-900/50 bg-green-950/20 p-8">
              <div className="flex items-center gap-2 mb-6">
                <CheckCircle className="h-5 w-5 text-green-400" />
                <h3 className="text-lg font-semibold text-green-400">After SafetyLog</h3>
              </div>
              <ul className="space-y-4">
                {[
                  "OSHA 300 log auto-updated with every incident logged",
                  "Mobile-friendly incident forms submitted in 2 minutes",
                  "Audit-ready export in one click, any time",
                  "Corrective actions tracked with due dates and accountability",
                  "Anonymous worker portal builds trust and honest reporting",
                  "Sleep well knowing you're always in compliance",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-400">
                    <CheckCircle className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Simple, Transparent Pricing</h2>
            <p className="text-lg text-slate-400">Less than one OSHA fine pays for years of SafetyLog</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                name: "Starter",
                price: "$49",
                period: "/month",
                description: "For small contractors and single-site operations",
                features: [
                  "Up to 25 workers",
                  "1 jobsite",
                  "Incident logging",
                  "OSHA 300 log",
                  "Worker portal",
                  "CSV export",
                ],
                cta: "Start Free Trial",
                highlighted: false,
              },
              {
                name: "Professional",
                price: "$149",
                period: "/month",
                description: "For growing companies with multiple jobsites",
                features: [
                  "Up to 150 workers",
                  "10 jobsites",
                  "Everything in Starter",
                  "Safety inspections",
                  "Corrective action tracking",
                  "PDF export",
                  "Email notifications",
                  "Priority support",
                ],
                cta: "Start Free Trial",
                highlighted: true,
              },
              {
                name: "Enterprise",
                price: "$399",
                period: "/month",
                description: "For large operations needing full control",
                features: [
                  "Unlimited workers",
                  "Unlimited jobsites",
                  "Everything in Professional",
                  "Custom branding",
                  "API access",
                  "SSO/SAML",
                  "Dedicated CSM",
                  "SLA guarantee",
                ],
                cta: "Contact Sales",
                highlighted: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`rounded-xl border p-8 relative ${
                  plan.highlighted
                    ? "border-blue-500 bg-blue-950/30"
                    : "border-slate-800 bg-slate-900/50"
                }`}
              >
                {plan.highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-blue-600 px-4 py-1 text-xs font-semibold text-white">
                      Most Popular
                    </span>
                  </div>
                )}
                <h3 className="text-xl font-bold mb-1">{plan.name}</h3>
                <p className="text-sm text-slate-400 mb-4">{plan.description}</p>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-slate-400">{plan.period}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-center gap-2 text-sm text-slate-300">
                      <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link href="/signup">
                  <Button
                    className={`w-full ${plan.highlighted ? "bg-blue-600 hover:bg-blue-500" : "bg-slate-700 hover:bg-slate-600"}`}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <div>
                <span className="font-bold text-white">SafetyLog</span>
                <p className="text-xs text-slate-500">OSHA Compliance Made Simple</p>
              </div>
            </div>
            <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-500">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <Link href="/login" className="hover:text-white transition-colors">Login</Link>
              <Link href="/signup" className="hover:text-white transition-colors">Sign Up</Link>
            </div>
            <p className="text-sm text-slate-600">
              &copy; {new Date().getFullYear()} SafetyLog. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
