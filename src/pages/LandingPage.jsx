import { useEffect, useRef, useState } from 'react'
import {
  Phone,
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  Check,
  Star,
} from 'lucide-react'
import { Ruler, Award, Handshake, Gem } from 'lucide-react'
import { GoogleReviews, loadGhlEmbedScript, ServicesGrid } from '../App.jsx'
import { PROJECTS } from './SitePages.jsx'

/* ----------------------------------------------------------------
   Google Ads landing page (/landscaping-north-shore): Bespoke Structural Landscaping, Mosman.
   Built to convert paid clicks: the phone call is the primary action,
   a three-step quote form sits lower down, Google reviews close it out.
   No site navigation on purpose, so visitors aren't pulled away.
---------------------------------------------------------------- */

// GHL tracking number: forwards to Angus (0428 978 887) and logs ad calls in the CRM.
// Only used on this landing page; the main site and Google profile keep 0428 978 887.
const PHONE_DISPLAY = '0485 073 164'
const PHONE_HREF = 'tel:+61485073164'

// Google rating as shown on the reviews widget (update when it changes)
const RATING = '5.0'
const REVIEW_COUNT = 14

// Header slideshow: real project photos crossfading with a slow zoom.
// Phones get smaller portrait-cropped copies; index.html preloads slide 1.
const HERO_SLIDES = [
  { src: '/images/pool-sandstone-surrounds-desktop.webp', mobile: '/images/pool-sandstone-surrounds-mobile.webp', alt: 'Tiered sandstone retaining walls and paving around a pool, a Ground Up project' },
  { src: '/images/pool-boulder-garden-bed.webp', mobile: '/images/pool-boulder-garden-bed-mobile.webp', alt: 'Sandstone boulders, new garden beds and a paved path beside a pool, a Ground Up project' },
  { src: '/images/pool-lawn-glass-fence-desktop.webp', mobile: '/images/pool-lawn-glass-fence-mobile.webp', alt: 'Pool with stone coping, glass fencing and a new lawn, a Ground Up project' },
]
const SLIDE_MS = 6000

const INSTAGRAM_URL = 'https://www.instagram.com/groundup.com.co/'

// Project photos that have a 600px copy for phones
const HAS_SM = new Set([
  '/images/project-hunters-hill-best-view.webp',
  '/images/project-roseville-sandstone-pool.webp',
  '/images/project-hunters-hill-pool-terrace.webp',
  '/images/project-taronga-zoo.webp',
])
const smSrc = (src) => src.replace('.webp', '-sm.webp')

// Project photo that opens Ground Up's Instagram in a new tab
function InstaTile({ project, className = '', big = false }) {
  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track('lp_instagram_click', { project: project.title })}
      aria-label={`${project.title}, ${project.location}. See more on Instagram`}
      className={`group relative block overflow-hidden ${className}`}
    >
      <img
        src={project.image}
        srcSet={HAS_SM.has(project.image) ? `${smSrc(project.image)} 600w, ${project.image} 1024w` : undefined}
        sizes="(min-width: 1024px) 33vw, 50vw"
        alt={project.alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-deep/75 via-transparent to-transparent" />
      <span className={`absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-deep/55 backdrop-blur-md text-white font-semibold transition group-hover:bg-deep/80 ${big ? 'px-4 py-2 text-xs sm:text-sm' : 'px-2.5 py-1.5 text-[10px] sm:text-[11px]'}`}>
        Instagram <ArrowUpRight className={big ? 'h-4 w-4' : 'h-3 w-3'} />
      </span>
      <span className={`absolute bottom-0 left-0 text-white ${big ? 'p-6 sm:p-8' : 'p-4'}`}>
        <span className={`block font-mono uppercase tracking-[0.25em] text-white/75 ${big ? 'text-[11px]' : 'text-[10px]'}`}>{project.location}</span>
        <span className={`block font-semibold leading-snug ${big ? 'mt-1.5 text-lg sm:text-xl' : 'mt-1 text-sm'}`}>{project.title}</span>
      </span>
    </a>
  )
}

// North Shore projects lead; the rest of Sydney sits underneath
const NORTH_SHORE_ORDER = [
  '/images/project-hunters-hill-best-view.webp',
  '/images/project-mosman-pavements.webp',
  '/images/project-roseville-sandstone-pool.webp',
  '/images/project-lavender-bay-rooftop.webp',
  '/images/project-hunters-hill-pool-terrace.webp',
  '/images/project-taronga-zoo.webp',
]
const NORTH_SHORE_PROJECTS = NORTH_SHORE_ORDER.map((img) => PROJECTS.find((p) => p.image === img)).filter(Boolean)

const WHY_US = [
  { icon: Ruler, title: 'Built around your property', text: 'Every project starts with a walk of your site, so the landscape is tailored to your home, your block and how you live outdoors.' },
  { icon: Award, title: 'Quality workmanship', text: 'Stone masons, builders and horticulturists who take care over every wall, step and plant. Our work won Best Landscape Garden from Hunters Hill Council.' },
  { icon: Handshake, title: 'Professional, start to finish', text: 'One team designs and builds, with Angus as your point of contact from the first site visit to the final handover.' },
  { icon: Gem, title: 'Truly bespoke', text: 'No templates. Layout, materials and planting are chosen for your property, never copied from the last job.' },
]

const FAQS = [
  {
    q: 'Which areas do you service?',
    a: 'We service Mosman, Cremorne, Neutral Bay, Hunters Hill, Cammeray, North Sydney, Willoughby and the surrounding Lower North Shore suburbs. Angus will come out to see your site in person.',
  },
  {
    q: 'Can you build on steep or sloping blocks?',
    a: 'Yes, that is our specialty. Many Lower North Shore homes sit on sloping, sandstone sites, and we handle the structural side: excavation, retaining walls, drainage, steps and stone work, so the garden is built to last.',
  },
  {
    q: 'Do you design the garden as well as build it?',
    a: 'Yes. Design and build is done by one team, so the people planning your landscape are the same team building it. No handover gaps and one point of contact from start to finish.',
  },
  {
    q: 'How does the free consultation work?',
    a: 'Send the form or call Angus on 0485 073 164. He will talk through your ideas, visit your site for a free on-site consultation, then put together a clear written quote for your project.',
  },
]

function HeroSlides() {
  const [active, setActive] = useState(0)
  const [prev, setPrev] = useState(null)
  // Slides 2 and 3 only start downloading after the page has loaded, so the
  // first photo, the form and the rest of the page get the bandwidth first.
  const [loadRest, setLoadRest] = useState(false)

  useEffect(() => {
    let timer
    const go = () => {
      timer = setTimeout(() => setLoadRest(true), 500)
    }
    if (document.readyState === 'complete') go()
    else window.addEventListener('load', go, { once: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', go)
    }
  }, [])

  useEffect(() => {
    if (!loadRest) return undefined
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    const id = setInterval(() => {
      setActive((a) => {
        setPrev(a)
        return (a + 1) % HERO_SLIDES.length
      })
    }, SLIDE_MS)
    return () => clearInterval(id)
  }, [loadRest])

  return (
    <div className="absolute inset-0 overflow-hidden">
      {HERO_SLIDES.map((s, i) => (i === 0 || loadRest) && (
        <picture key={s.src}>
          <source media="(max-width: 767px)" srcSet={s.mobile} />
          <img
            src={s.src}
            alt={i === active ? s.alt : ''}
            aria-hidden={i !== active}
            fetchPriority={i === 0 ? 'high' : 'low'}
            decoding="async"
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1500ms] ease-in-out ${i === active || i === prev ? 'lp-zoom' : ''}`}
            style={{ opacity: i === active ? 1 : 0 }}
          />
        </picture>
      ))}
    </div>
  )
}

// Renders its children only once they're close to the screen, so heavy
// third-party widgets don't slow down the first load of the page.
function NearView({ children, minHeight = 320 }) {
  const ref = useRef(null)
  const [show, setShow] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShow(true)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShow(true)
          io.disconnect()
        }
      },
      { rootMargin: '800px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} style={{ minHeight: show ? undefined : minHeight }}>{show && children}</div>
}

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

// Native GHL form for the landing page. Every GHL form runs Cloudflare's
// invisible spam check, which is heavy on phones, so the form starts loading
// just after the page has painted (or straight away if it scrolls into view
// first). It sits below the full-screen header, so it's ready before people
// reach it; a skeleton covers it until then.
const LP_FORM_ID = 'qGj45jP4ZLum8Mm6p9ou'

function LandingGhlForm() {
  const [start, setStart] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    let timer
    const go = () => setStart(true)
    const afterLoad = () => {
      timer = setTimeout(go, 300)
    }
    if (document.readyState === 'complete') afterLoad()
    else window.addEventListener('load', afterLoad, { once: true })
    let io
    if (wrapRef.current && typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && go(), { rootMargin: '300px 0px' })
      io.observe(wrapRef.current)
    }
    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', afterLoad)
      io?.disconnect()
    }
  }, [])

  useEffect(() => {
    if (start) loadGhlEmbedScript()
  }, [start])

  return (
    <div ref={wrapRef} className="relative" style={start ? undefined : { minHeight: 660 }}>
      {!loaded && (
        <div aria-hidden="true" className="absolute inset-0 p-4 animate-pulse">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="mb-6">
              <div className="h-2.5 w-24 rounded bg-divider/70 mb-2.5" />
              <div className="h-11 rounded-full bg-background" />
            </div>
          ))}
          <div className="mt-8 ml-auto h-14 w-44 rounded-full bg-divider/70" />
        </div>
      )}
      {start && <iframe
        src={`https://links.versflows.com/widget/form/${LP_FORM_ID}`}
        id={`inline-${LP_FORM_ID}`}
        data-layout="{'id':'INLINE'}"
        data-trigger-type="alwaysShow"
        data-trigger-value=""
        data-activation-type="alwaysActivated"
        data-activation-value=""
        data-deactivation-type="neverDeactivate"
        data-deactivation-value=""
        data-height="660"
        data-layout-iframe-id={`inline-${LP_FORM_ID}`}
        data-form-id={LP_FORM_ID}
        data-cookie-consent="true"
        data-cookie-consent-provider="auto"
        title="Get a quote from Ground Up"
        onLoad={() => {
          setLoaded(true)
          track('lp_form_loaded')
        }}
        className={`relative block w-full border-0 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        style={{ minHeight: loaded ? 0 : 660, borderRadius: 8 }}
      />}
    </div>
  )
}

/* ---------------- page ---------------- */
export default function LandingPage() {
  useEffect(() => {
    document.title = "Bespoke Landscaping, Sydney's Lower North Shore | Ground Up"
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
        <div className="mx-auto flex max-w-7xl items-center justify-center px-4 sm:px-8 py-2.5 text-[11px] sm:text-xs">
          <p className="flex items-center gap-2.5 tracking-[0.12em] uppercase font-mono">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#9BC4A7] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#9BC4A7]" />
            </span>
            <span className="sm:hidden">Limited summer spots</span>
            <span className="hidden sm:inline">Now booking summer projects · Limited spots</span>
          </p>
        </div>
      </div>

      {/* Hero: rotating project photos with a slow zoom and crossfade */}
      <section className="relative min-h-[92svh] sm:min-h-[100dvh] flex flex-col overflow-hidden bg-deep">
        <HeroSlides />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />

        <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-5 sm:px-8 py-5 [filter:drop-shadow(0_1px_8px_rgba(16,20,15,0.55))]">
          <img src="/brand/GroundUp_Logo_White_Spaced.png" alt="Ground Up" className="h-3 sm:h-5 w-auto" />
          <a
            href={PHONE_HREF}
            onClick={() => track('lp_call_click', { where: 'header' })}
            aria-label={`Call ${PHONE_DISPLAY}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-deep/55 px-3 py-3 sm:px-4 sm:py-2.5 text-sm font-semibold text-white backdrop-blur-md transition hover:border-accent"
          >
            <Phone className="h-4 w-4" />
            <span className="hidden sm:inline">{PHONE_DISPLAY}</span>
          </a>
        </header>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center px-5 sm:px-8 pb-16 pt-2 [text-shadow:0_1px_12px_rgba(16,20,15,0.5)]">
          <div className="max-w-5xl">
            <div className="mx-auto mb-6 sm:mb-8 h-20 w-20 sm:h-28 sm:w-28">
              <img src="/brand/stamp-white.png" alt="Constructing sustainable landscapes" className="stamp-spin h-full w-full [filter:drop-shadow(0_1px_6px_rgba(16,20,15,0.6))]" />
            </div>
            <h1 className="text-white [text-shadow:0_2px_18px_rgba(16,20,15,0.6)] [text-wrap:balance]">
              <span className="block font-display font-semibold text-[1.75rem] sm:text-5xl lg:text-6xl tracking-[0.08em]" style={{ lineHeight: '1.1' }}>
                Bespoke Landscaping
              </span>
              <span className="block font-display font-semibold text-[1.35rem] sm:text-3xl lg:text-[2.6rem] tracking-[0.1em] mt-2 sm:mt-3" style={{ lineHeight: '1.2' }}>
                Sydney&rsquo;s Lower North Shore
              </span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-white [text-wrap:balance]">
              Book your free on-site consultation to build a professionally designed and constructed landscape tailored to your home and lifestyle. Servicing Mosman, Cremorne, Hunters Hill, Cammeray and surrounding areas.
            </p>

            <div className="mt-9 flex flex-col items-center gap-4">
              <CallButton className="bg-white text-primary-dark shadow-2xl shadow-black/30 w-full sm:w-auto [text-shadow:none]" />
              <p className="text-xs sm:text-sm font-medium text-white">Speak directly with Angus, the owner.</p>
              <a href="#quote" onClick={toQuote} className="mt-1 inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-deep/55 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md transition hover:border-accent [text-shadow:none]">
                Book free consultation <ArrowDown className="h-4 w-4" />
              </a>
            </div>

          </div>
        </div>
      </section>

      {/* Trust strip */}
      <div className="border-b border-divider bg-surface px-5 py-6 sm:py-8">
        <div className="mx-auto flex max-w-6xl flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-x-14 gap-y-5 text-[15px] sm:text-base font-medium text-ink">
          <div className="flex items-center gap-3">
            <span className="font-display text-3xl sm:text-4xl font-semibold leading-none text-ink">{RATING}</span>
            <span className="flex flex-col items-start gap-1">
              <span className="flex text-[#E8B12E]">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="h-5 w-5 fill-current" />)}</span>
              <span className="text-sm text-muted">{REVIEW_COUNT} five-star Google reviews</span>
            </span>
          </div>
          <ul className="flex flex-col sm:flex-row items-start sm:items-center gap-x-14 gap-y-2.5">
            <li className="flex items-center gap-2.5"><Check className="h-5 w-5 text-primary" strokeWidth={2.5} /> Design &amp; build, one team</li>
            <li className="flex items-center gap-2.5"><Check className="h-5 w-5 text-primary" strokeWidth={2.5} /> Award-winning gardens</li>
            <li className="flex items-center gap-2.5"><Check className="h-5 w-5 text-primary" strokeWidth={2.5} /> Local to the Lower North Shore</li>
          </ul>
        </div>
      </div>

      {/* Quote form */}
      <section id="quote" className="scroll-mt-4 px-5 sm:px-8 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ Free on-site consultation</p>
            <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink">Tell us about your project</h2>
            <p className="mt-5 text-ink/75 text-lg leading-relaxed">Takes under a minute. Angus will call you back to book your free on-site consultation.</p>
          </div>
          <div className="lg:col-span-7">
            <div className="relative rounded-5xl border border-divider bg-surface px-2 py-4 sm:p-6 shadow-xl shadow-primary/5 overflow-hidden">
              <LandingGhlForm />
            </div>
          </div>
        </div>
      </section>

      {/* Services: the same section as the website (tiles don't link off the page here) */}
      <ServicesGrid linkTiles={false} animate={false} eyebrow="What we do" title="Our landscaping" accentTitle="services." />

      {/* Recent work: North Shore projects only */}
      <section className="px-5 sm:px-8 py-20 sm:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ Recent work</p>
              <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink [text-wrap:balance]">See our recent work across the Lower North Shore</h2>
            </div>
            <a href="#quote" onClick={toQuote} className="inline-flex flex-none items-center gap-2 text-sm font-semibold text-primary-dark hover:text-primary transition">
              Book free consultation <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <div className="mt-10 grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
            {NORTH_SHORE_PROJECTS.map((p) => (
              <InstaTile key={p.image} project={p} className="rounded-3xl sm:rounded-4xl aspect-[4/5] sm:aspect-[4/3]" />
            ))}
          </div>
        </div>
      </section>

      {/* Why choose us + construction photo */}
      <section className="bg-surface border-y border-divider px-5 sm:px-8 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ Why choose us</p>
            <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink">Landscapes built around your property</h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              {WHY_US.map((w) => (
                <div key={w.title}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white">
                    <w.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-ink">{w.title}</h3>
                  <p className="mt-2 text-muted leading-relaxed">{w.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full overflow-hidden rounded-4xl shadow-xl shadow-primary/10">
              <img src="/images/ground-up-workers.webp" srcSet="/images/ground-up-workers-sm.webp 600w, /images/ground-up-workers.webp 858w" sizes="(min-width: 1024px) 40vw, 100vw" decoding="async" alt="The Ground Up team building stone steps and gabion walls on site" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="px-5 sm:px-8 py-20 sm:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="text-center max-w-2xl mx-auto">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ {RATING} from {REVIEW_COUNT} Google reviews</p>
            <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink">Why trust us</h2>
          </div>
          <NearView minHeight={420}>
            <GoogleReviews className="mt-10" />
          </NearView>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-surface border-t border-divider px-5 sm:px-8 py-20 sm:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary-dark">╱ FAQ</p>
            <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] text-ink">Common questions</h2>
          </div>
          <div className="mt-10 divide-y divide-divider border-y border-divider">
            {FAQS.map((f, i) => (
              <details key={f.q} className="group py-2" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-left text-base sm:text-lg font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="relative flex h-8 w-8 flex-none items-center justify-center rounded-full border border-divider text-primary-dark transition-transform duration-300 group-open:rotate-45">
                    <span className="absolute h-px w-3.5 bg-current" />
                    <span className="absolute h-3.5 w-px bg-current" />
                  </span>
                </summary>
                <p className="pb-5 pr-12 text-muted leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden px-5 sm:px-8 py-20 sm:py-24 text-white">
        <img src="/images/project-hunters-hill-pool-terrace.webp" alt="" className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        <div className="absolute inset-0 bg-deep/80" />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/70">Lower North Shore · Limited summer spots</p>
          <h2 className="font-display mt-4 text-2xl sm:text-4xl font-semibold tracking-[0.12em] [text-wrap:balance]">Ready to transform your outdoor space?</h2>
          <p className="mt-5 text-white/80 text-lg [text-wrap:balance]">Discuss your landscaping project with Angus and request your free on-site consultation.</p>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <CallButton className="bg-white text-primary-dark w-full sm:w-auto" />
            <a href="#quote" onClick={toQuote} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-7 py-4 font-semibold hover:bg-white/10 transition w-full sm:w-auto justify-center">
              Request a consultation
            </a>
          </div>
        </div>
      </section>

      {/* Minimal footer */}
      <footer className="bg-deep text-white/60 px-5 sm:px-8 py-10 text-xs">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <img src="/brand/GroundUp_Logo_White_Spaced.png" alt="Ground Up" className="h-3.5 w-auto opacity-80" />
          <p>Bespoke landscaping across Sydney&rsquo;s Lower North Shore · ABN 70 624 068 257 · <a href="/privacy" className="hover:text-white">Privacy</a> · <a href="/terms" className="hover:text-white">Terms</a></p>
        </div>
      </footer>

      {/* Sticky mobile call bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 md:hidden border-t border-divider bg-surface/95 backdrop-blur-md px-3 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
        <CallButton size="md" label={`Call now · ${PHONE_DISPLAY}`} className="w-full bg-primary text-white shadow-lg shadow-primary/30" />
      </div>
    </div>
  )
}
