import { useEffect, useRef, useState } from 'react'
import {
  Phone,
  ArrowRight,
  ArrowLeft,
  ArrowDown,
  BrickWall,
  Mountain,
  Grid2x2,
  Waves,
  Sprout,
  PencilRuler,
  HelpCircle,
  Check,
  Star,
  Zap,
  CalendarDays,
  CalendarClock,
  Compass,
} from 'lucide-react'
import { GoogleReviews } from '../App.jsx'

/* ----------------------------------------------------------------
   Google Ads landing page: Bespoke Structural Landscaping, Sydney.
   Built to convert paid clicks: the phone call is the primary action,
   a three-step quote form sits lower down, Google reviews close it out.
   No site navigation on purpose, so visitors aren't pulled away.
---------------------------------------------------------------- */

const PHONE_DISPLAY = '0428 978 887'
const PHONE_HREF = 'tel:+61428978887'

const SERVICES = [
  { title: 'Retaining walls', text: 'Engineered sandstone, block and sleeper walls that hold the slope and look the part.', image: '/images/stone-retaining-wall-steps.webp', alt: 'Sandstone retaining wall with stone steps' },
  { title: 'Stone masonry', text: 'Hand-laid sandstone walls, steps, cladding and crazy paving.', image: '/images/sandstone-wall-crazy-paving.webp', alt: 'Sandstone wall with crazy paving' },
  { title: 'Paving & tiling', text: 'Natural stone and porcelain paving for terraces, paths and entertaining areas.', image: '/images/sandstone-pavers-bench.webp', alt: 'Sandstone pavers with a timber bench' },
  { title: 'Pools & surrounds', text: 'Pool renovations, coping, terraces and the landscape around them.', image: '/images/neutral-bay-pool-tiers.webp', alt: 'Tiered pool terraces, Neutral Bay' },
  { title: 'Excavation & concrete', text: 'Site preparation, drainage, slabs, driveways and the groundwork behind every build.', image: '/images/excavation-site-prep.webp', alt: 'Excavation and site preparation' },
  { title: 'Garden design & planting', text: 'Considered planting plans and horticulture that suit the site and the people using it.', image: '/images/plant-photo.webp', alt: 'Layered garden planting' },
]

const PROJECTS = [
  { image: '/images/project-roseville-sandstone-pool.webp', title: 'Sandstone walls & pool', location: 'Roseville' },
  { image: '/images/project-mosman-pavements.webp', title: 'Stone pavement & planting', location: 'Mosman' },
  { image: '/images/project-hunters-hill-pool-terrace.webp', title: 'Pool & stone terrace', location: 'Hunters Hill' },
  { image: '/images/project-double-bay-poolside.webp', title: 'Poolside terrace', location: 'Double Bay' },
  { image: '/images/project-elizabeth-bay-courtyard.webp', title: 'Tropical courtyard', location: 'Elizabeth Bay' },
  { image: '/images/project-lavender-bay-rooftop.webp', title: 'Rooftop planters', location: 'Lavender Bay' },
]

const PROJECT_TYPES = [
  { value: 'Retaining walls & structural', icon: BrickWall },
  { value: 'Stone masonry', icon: Mountain },
  { value: 'Paving & tiling', icon: Grid2x2 },
  { value: 'Pool renovation & surrounds', icon: Waves },
  { value: 'Full garden design & build', icon: PencilRuler },
  { value: 'Planting & garden design', icon: Sprout },
  { value: 'Something else', icon: HelpCircle },
]

const TIMELINES = [
  { value: 'As soon as possible', icon: Zap },
  { value: 'Within 1 to 3 months', icon: CalendarDays },
  { value: 'In 3 to 6 months', icon: CalendarClock },
  { value: 'Just planning for now', icon: Compass },
]

function track(event, detail = {}) {
  try {
    window.dataLayer = window.dataLayer || []
    window.dataLayer.push({ event, ...detail })
  } catch {
    // tracking must never break the page
  }
}

function CallButton({ className = '', size = 'lg', label }) {
  const sizes = {
    lg: 'px-8 py-5 text-lg sm:text-xl gap-3',
    md: 'px-6 py-3.5 text-base gap-2.5',
    sm: 'px-4 py-2.5 text-sm gap-2',
  }
  return (
    <a
      href={PHONE_HREF}
      onClick={() => track('lp_call_click')}
      className={`inline-flex items-center justify-center rounded-full font-semibold transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98] ${sizes[size]} ${className}`}
    >
      <Phone className={size === 'lg' ? 'h-6 w-6' : 'h-4 w-4'} strokeWidth={2.2} />
      {label || `Call ${PHONE_DISPLAY}`}
    </a>
  )
}

/* ---------------- validation (same rules as a careful site form) ---------------- */
function isValidAuPhone(value) {
  let digits = value.replace(/[\s\-().]/g, '')
  if (digits.startsWith('+61')) digits = '0' + digits.slice(3)
  else if (digits.startsWith('61') && digits.length === 11) digits = '0' + digits.slice(2)
  if (!/^\d+$/.test(digits)) return false
  if (/^0\d(\d)\1{7}$/.test(digits) || digits === '0412345678') return false
  return /^0[23478]\d{8}$/.test(digits) || /^1[38]00\d{6}$/.test(digits) || /^13\d{4}$/.test(digits)
}

function validateContact(c) {
  const errors = {}
  if (!c.firstName.trim()) errors.firstName = 'Please enter your first name.'
  if (!c.phone.trim()) errors.phone = 'Please enter your phone number.'
  else if (!isValidAuPhone(c.phone)) errors.phone = 'Please enter a valid Australian number, like 0412 345 678.'
  if (!c.email.trim()) errors.email = 'Please enter your email address.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.email.trim())) errors.email = 'Please enter a valid email address.'
  return errors
}

/* ---------------- three-step quote form ---------------- */
function QuoteForm() {
  const [step, setStep] = useState(0) // 0 project, 1 timeline, 2 contact
  const [projectType, setProjectType] = useState('')
  const [timeline, setTimeline] = useState('')
  const [contact, setContact] = useState({ firstName: '', lastName: '', phone: '', email: '', suburb: '', notes: '' })
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const honeypot = useRef(null)
  const attribution = useRef({})

  // Keep ad attribution (gclid, utm_*) so GHL knows which ad the lead came from
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const keep = {}
    ;['gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => {
      if (params.get(k)) keep[k] = params.get(k)
    })
    attribution.current = { ...keep, landing_page: window.location.href, referrer: document.referrer || '' }
  }, [])

  const choose = (setter, value, next) => {
    setter(value)
    track('lp_form_step', { step: next })
    setTimeout(() => setStep(next), 180)
  }

  const update = (patch) => {
    const next = { ...contact, ...patch }
    setContact(next)
    if (Object.keys(errors).length) setErrors(validateContact(next))
  }

  const submit = async (e) => {
    e.preventDefault()
    if (status === 'sending') return
    const errs = validateContact(contact)
    setErrors(errs)
    if (Object.keys(errs).length) {
      const first = ['firstName', 'phone', 'email'].find((k) => errs[k])
      document.getElementById(`lp-${first}`)?.focus()
      return
    }
    setStatus('sending')
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: contact.firstName.trim(),
          last_name: contact.lastName.trim(),
          phone: contact.phone.trim(),
          email: contact.email.trim(),
          suburb: contact.suburb.trim(),
          notes: contact.notes.trim(),
          project_type: projectType,
          timeline,
          company: honeypot.current?.value || '',
          ...attribution.current,
        }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      track('lp_lead_submit', { project_type: projectType, timeline })
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  const progress = status === 'sent' ? 100 : ((step + 1) / 3) * 100

  if (status === 'sent') {
    return (
      <div className="text-center py-10 px-2">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-primary/15">
          <Check className="h-8 w-8 text-primary-dark" strokeWidth={2.5} />
        </div>
        <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[0.12em] text-ink">
          Thanks, {contact.firstName.trim()}
        </h3>
        <p className="mt-3 text-muted max-w-sm mx-auto leading-relaxed">
          We've got your details. Angus will be in touch shortly to talk through your project.
        </p>
        <CallButton size="md" label={`Can't wait? Call ${PHONE_DISPLAY}`} className="mt-7 bg-primary text-white shadow-lg shadow-primary/30" />
      </div>
    )
  }

  const optionClass = (active) =>
    `group flex w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200 ${
      active
        ? 'border-primary bg-primary text-white shadow-lg shadow-primary/20'
        : 'border-divider bg-background/60 text-ink hover:border-primary/60 hover:bg-white'
    }`

  return (
    <div>
      {/* progress */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted">Step {step + 1} of 3</span>
        {step > 0 && (
          <button type="button" onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink transition">
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
        )}
      </div>
      <div className="h-1.5 rounded-full bg-background overflow-hidden mb-7">
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {step === 0 && (
        <fieldset>
          <legend className="font-display text-lg sm:text-xl font-semibold tracking-[0.08em] text-ink mb-5">
            What kind of project are you after?
          </legend>
          <div className="grid sm:grid-cols-2 gap-3">
            {PROJECT_TYPES.map(({ value, icon: Icon }) => (
              <button key={value} type="button" onClick={() => choose(setProjectType, value, 1)} className={optionClass(projectType === value)}>
                <Icon className={`h-5 w-5 shrink-0 ${projectType === value ? 'text-white' : 'text-primary-dark'}`} />
                <span className="text-[15px] font-medium leading-snug">{value}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 1 && (
        <fieldset>
          <legend className="font-display text-lg sm:text-xl font-semibold tracking-[0.08em] text-ink mb-5">
            When are you looking to start?
          </legend>
          <div className="grid gap-3">
            {TIMELINES.map(({ value, icon: Icon }) => (
              <button key={value} type="button" onClick={() => choose(setTimeline, value, 2)} className={optionClass(timeline === value)}>
                <Icon className={`h-5 w-5 shrink-0 ${timeline === value ? 'text-white' : 'text-primary-dark'}`} />
                <span className="text-[15px] font-medium">{value}</span>
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {step === 2 && (
        <form onSubmit={submit} noValidate>
          <p className="font-display text-lg sm:text-xl font-semibold tracking-[0.08em] text-ink mb-1.5">
            Where should we send your quote?
          </p>
          <p className="text-sm text-muted mb-5">
            {projectType} · {timeline}
          </p>
          <div className="grid sm:grid-cols-2 gap-4">
            <LpField id="firstName" label="First name *" autoComplete="given-name" value={contact.firstName} onChange={(v) => update({ firstName: v })} error={errors.firstName} />
            <LpField id="lastName" label="Last name" autoComplete="family-name" value={contact.lastName} onChange={(v) => update({ lastName: v })} />
            <LpField id="phone" label="Phone *" type="tel" autoComplete="tel" value={contact.phone} onChange={(v) => update({ phone: v })} error={errors.phone} />
            <LpField id="email" label="Email *" type="email" autoComplete="email" value={contact.email} onChange={(v) => update({ email: v })} error={errors.email} />
            <div className="sm:col-span-2">
              <LpField id="suburb" label="Suburb" autoComplete="address-level2" value={contact.suburb} onChange={(v) => update({ suburb: v })} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="lp-notes" className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted mb-2 block">Anything else? (optional)</label>
              <textarea
                id="lp-notes"
                rows={3}
                value={contact.notes}
                onChange={(e) => update({ notes: e.target.value })}
                placeholder="Size of the area, what's there now, ideas..."
                className="w-full bg-background border border-divider rounded-2xl px-4 py-3 text-ink placeholder-muted/60 focus:border-primary focus:ring-4 focus:ring-primary/15 outline-none transition resize-none"
              />
            </div>
          </div>
          {/* spam trap: real people never see or fill this */}
          <input ref={honeypot} type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

          {status === 'error' && (
            <div role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm">
              <p className="font-semibold text-red-800">Sorry, that didn't send.</p>
              <p className="mt-1 text-muted">
                Please call Angus on{' '}
                <a href={PHONE_HREF} className="font-semibold text-primary-dark underline underline-offset-2">{PHONE_DISPLAY}</a>{' '}
                or try again.
              </p>
            </div>
          )}

          <button
            type="submit"
            disabled={status === 'sending'}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-lg shadow-primary/30 transition-transform duration-300 hover:scale-[1.02] disabled:opacity-60"
          >
            {status === 'sending' ? 'Sending...' : 'Request my consultation'}
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-3 text-center text-xs text-muted">
            No obligation. We'll only use your details to respond to your enquiry.
          </p>
        </form>
      )}
    </div>
  )
}

function LpField({ id, label, type = 'text', value, onChange, error, autoComplete }) {
  return (
    <div>
      <label htmlFor={`lp-${id}`} className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted mb-2 block">{label}</label>
      <input
        id={`lp-${id}`}
        type={type}
        value={value}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `lp-${id}-error` : undefined}
        className={`w-full bg-background border rounded-2xl px-4 py-3 text-ink outline-none transition ${
          error ? 'border-red-600 focus:ring-4 focus:ring-red-600/15' : 'border-divider focus:border-primary focus:ring-4 focus:ring-primary/15'
        }`}
      />
      {error && <p id={`lp-${id}-error`} className="mt-1.5 text-xs text-red-700">{error}</p>}
    </div>
  )
}

/* ---------------- page ---------------- */
export default function LandingPage() {
  useEffect(() => {
    document.title = 'Bespoke Structural Landscaping Sydney | Ground Up'
    window.scrollTo(0, 0)
  }, [])

  const toQuote = (e) => {
    e?.preventDefault()
    document.getElementById('quote')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="bg-background text-ink font-body pb-20 md:pb-0">
      {/* Urgency bar */}
      <div className="relative z-30 bg-primary-dark text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center sm:justify-between gap-4 px-4 sm:px-8 py-2.5 text-[11px] sm:text-xs">
          <p className="flex items-center gap-2.5 tracking-[0.12em] uppercase font-mono">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#9BC4A7] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#9BC4A7]" />
            </span>
            <span className="sm:hidden">Limited summer spots</span>
            <span className="hidden sm:inline">Now booking summer projects · Limited spots</span>
          </p>
          <a href={PHONE_HREF} onClick={() => track('lp_call_click', { where: 'topbar' })} className="hidden sm:inline-flex items-center gap-2 font-semibold hover:text-accent transition">
            <Phone className="h-3.5 w-3.5" /> {PHONE_DISPLAY}
          </a>
        </div>
      </div>

      {/* Hero */}
      <section className="relative min-h-[88svh] sm:min-h-[90vh] flex flex-col overflow-hidden">
        <img src="/images/hero-pool-retaining-wall.webp" alt="Sandstone retaining walls and pool built by Ground Up" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-r from-deep/85 via-deep/55 to-deep/10" />
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-deep/60 to-transparent" />

        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 sm:px-8 py-5">
          <img src="/brand/GroundUp_Logo_White_Spaced.png" alt="Ground Up" className="h-3 sm:h-5 w-auto" />
          <a
            href={PHONE_HREF}
            onClick={() => track('lp_call_click', { where: 'header' })}
            aria-label={`Call ${PHONE_DISPLAY}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/[0.12] px-3 py-3 sm:px-4 sm:py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden sm:inline">{PHONE_DISPLAY}</span>
          </a>
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-5 sm:px-8 pb-14 pt-6">
          <div className="max-w-2xl text-white">
            <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.3em] text-white/80">Lower North Shore · Sydney</p>
            <h1 className="font-display mt-5 text-[2rem] leading-[1.12] sm:text-5xl lg:text-6xl font-semibold tracking-[0.06em] sm:tracking-[0.08em] [text-wrap:balance]">
              Bespoke Structural Landscaping, Sydney
            </h1>
            <p className="mt-6 max-w-xl text-base sm:text-lg text-white/90 leading-relaxed">
              Retaining walls, stonework, paving, pools and complete garden builds, designed and constructed by one experienced team.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row sm:items-start gap-5 sm:gap-6">
              <div className="flex flex-col">
                <CallButton className="bg-white text-primary-dark shadow-2xl shadow-black/30 w-full sm:w-auto" />
                <p className="mt-3 text-xs text-white/70 text-center sm:text-left">Speak directly with Angus, the owner.</p>
              </div>
              <a href="#quote" onClick={toQuote} className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-white/90 hover:text-white transition sm:mt-5">
                Or get a quote online <ArrowDown className="h-4 w-4" />
              </a>
            </div>

            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-[13px] text-white/85">
              <li className="flex items-center gap-2">
                <span className="flex text-[#F4C542]">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-3.5 w-3.5 fill-current" />)}</span>
                Google reviews
              </li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#9BC4A7]" /> Design &amp; build, one team</li>
              <li className="flex items-center gap-2"><Check className="h-4 w-4 text-[#9BC4A7]" /> Award-winning gardens</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="px-5 sm:px-8 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-2xl">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ What we build</p>
            <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink">Structural work done properly</h2>
            <p className="mt-5 text-muted text-lg leading-relaxed">
              From the excavation and walls that hold a site together to the stone, planting and finishes you see every day.
            </p>
          </div>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <article key={s.title} className="group overflow-hidden rounded-4xl bg-surface border border-divider">
                <div className="aspect-[4/3] overflow-hidden">
                  <img src={s.image} alt={s.alt} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                </div>
                <div className="p-6">
                  <h3 className="font-display text-base font-semibold tracking-[0.14em] text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm text-muted leading-relaxed">{s.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Why Ground Up */}
      <section className="bg-primary-dark text-white px-5 sm:px-8 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/60">╱ Why Ground Up</p>
            <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em]">One team from first sketch to final stone</h2>
            <p className="mt-5 text-white/75 leading-relaxed">
              Our team of designers, builders and horticulturists work on every project together, so the garden that gets designed is the garden that gets built.
            </p>
            <CallButton size="md" className="mt-8 bg-white text-primary-dark" />
          </div>
          <div className="lg:col-span-7 grid gap-5 sm:grid-cols-3">
            {[
              ['01', 'Design & concept', 'We walk the site with you, understand your needs and share initial ideas.'],
              ['02', 'Plan & documentation', 'A concept plan covering layout, materials and plants, refined with you.'],
              ['03', 'Build & finish', 'Our own crew builds it, from groundwork and walls through to planting.'],
            ].map(([n, t, d]) => (
              <div key={n} className="rounded-4xl border border-white/15 bg-white/[0.04] p-6">
                <span className="font-display text-2xl font-medium text-white/50">{n}</span>
                <h3 className="font-display mt-4 text-sm font-semibold tracking-[0.14em]">{t}</h3>
                <p className="mt-2 text-sm text-white/70 leading-relaxed">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section className="px-5 sm:px-8 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ Recent work</p>
              <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink">Built across Sydney</h2>
            </div>
            <a href="#quote" onClick={toQuote} className="inline-flex items-center gap-2 text-sm font-semibold text-primary-dark hover:text-primary transition">
              Start your project <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {PROJECTS.map((p) => (
              <figure key={p.image} className="group relative overflow-hidden rounded-3xl sm:rounded-4xl aspect-[4/5] sm:aspect-[4/3]">
                <img src={p.image} alt={`${p.title}, ${p.location}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-deep/75 via-transparent to-transparent" />
                <figcaption className="absolute bottom-0 left-0 p-4 sm:p-5 text-white">
                  <span className="block font-mono text-[10px] uppercase tracking-[0.25em] text-white/75">{p.location}</span>
                  <span className="block mt-1 text-sm sm:text-base font-semibold">{p.title}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Quote form */}
      <section id="quote" className="scroll-mt-4 px-5 sm:px-8 pb-20 sm:pb-28">
        <div className="mx-auto max-w-7xl grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ Get a quote</p>
            <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink">Tell us about your project</h2>
            <p className="mt-5 text-muted text-lg leading-relaxed">Three quick questions, under a minute. Angus will call you back to talk it through.</p>

            <div className="mt-10 rounded-4xl bg-primary-dark p-7 text-white">
              <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-white/60">Prefer to talk?</p>
              <p className="mt-3 text-lg leading-snug">Call Angus directly and get your project booked in.</p>
              <CallButton size="md" className="mt-6 w-full bg-white text-primary-dark" />
              <p className="mt-4 flex items-center gap-2 text-xs text-white/60">
                <span className="h-1.5 w-1.5 rounded-full bg-[#9BC4A7]" /> Limited summer spots remaining
              </p>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="relative rounded-5xl border border-divider bg-surface p-6 sm:p-10 shadow-xl shadow-primary/5">
              <QuoteForm />
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="bg-surface px-5 sm:px-8 py-20 sm:py-24 border-y border-divider">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ Reviews</p>
            <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink">What our clients say</h2>
          </div>
          <GoogleReviews className="mt-10" />
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden px-5 sm:px-8 py-20 sm:py-24 text-white">
        <img src="/images/project-hunters-hill-pool-terrace.webp" alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-deep/80" />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/70">Limited summer spots</p>
          <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] [text-wrap:balance]">Let's get your project booked in</h2>
          <p className="mt-5 text-white/80 text-lg">Talk to Angus about your site, your ideas and your timing.</p>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <CallButton className="bg-white text-primary-dark w-full sm:w-auto" />
            <a href="#quote" onClick={toQuote} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-4 font-semibold hover:bg-white/10 transition w-full sm:w-auto justify-center">
              Get a quote online
            </a>
          </div>
        </div>
      </section>

      {/* Minimal footer */}
      <footer className="bg-deep text-white/60 px-5 sm:px-8 py-10 text-xs">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <img src="/brand/GroundUp_Logo_White_Spaced.png" alt="Ground Up" className="h-3.5 w-auto opacity-80" />
          <p>Sydney, Australia · ABN 70 624 068 257 · <a href="/privacy" className="hover:text-white">Privacy</a> · <a href="/terms" className="hover:text-white">Terms</a></p>
        </div>
      </footer>

      {/* Sticky mobile call bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-divider bg-surface/95 backdrop-blur-md px-3 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <div className="flex gap-2.5">
          <CallButton size="md" label="Call now" className="flex-[2] bg-primary text-white shadow-lg shadow-primary/30" />
          <a href="#quote" onClick={toQuote} className="flex-1 inline-flex items-center justify-center rounded-full border border-primary/40 text-primary-dark font-semibold text-sm">
            Get quote
          </a>
        </div>
      </div>
    </div>
  )
}
