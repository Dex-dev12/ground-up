import { useEffect } from 'react'
import { Phone, Check, ArrowUpRight } from 'lucide-react'

/* ----------------------------------------------------------------
   Thank-you page (/thank-you). The landing page's GHL form redirects
   here after a successful submit, so Google Ads can count a lead
   every time this page loads (URL-based conversion, no label needed).
   Hidden from Google (noindex) and not linked from anywhere.
---------------------------------------------------------------- */

const PHONE_DISPLAY = '0428 978 887'
const PHONE_HREF = 'tel:+61428978887'
const INSTAGRAM_URL = 'https://www.instagram.com/groundup.com.co/'

const STEPS = [
  { title: 'Angus gives you a call', body: 'Usually within one business day, to learn a little about your project and find a time that suits.' },
  { title: 'Free on-site consultation', body: 'Angus visits your property to look at the site, levels and access, and talk through ideas.' },
  { title: 'Design and quote', body: 'You receive a clear plan and a detailed quote, with no obligation to go ahead.' },
]

function track(event, detail = {}) {
  window.dataLayer = window.dataLayer || []
  window.dataLayer.push({ event, ...detail })
}

export default function ThankYouPage() {
  useEffect(() => {
    document.title = 'Thank you | Ground Up Landscaping'
    track('lp_form_submit')
  }, [])

  return (
    <div className="relative min-h-[100svh] bg-deep text-white font-body flex flex-col">
      {/* Background photo */}
      <picture>
        <source media="(max-width: 767px)" srcSet="/images/pool-sandstone-surrounds-mobile.webp" />
        <img
          src="/images/pool-sandstone-surrounds-desktop.webp"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <div className="absolute inset-0 bg-deep/85" />

      <header className="relative px-5 sm:px-8 pt-8 sm:pt-10">
        <div className="mx-auto max-w-5xl">
          <a href="/" aria-label="Ground Up home">
            <img src="/brand/GroundUp_Logo_White_Spaced.png" alt="Ground Up" className="h-3 sm:h-4 w-auto" />
          </a>
        </div>
      </header>

      <main className="relative flex-1 px-5 sm:px-8 py-14 sm:py-20">
        <div className="mx-auto max-w-3xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary ring-8 ring-primary/25">
            <Check className="h-8 w-8" strokeWidth={2.5} />
          </span>
          <p className="mt-8 font-mono text-xs uppercase tracking-[0.25em] text-white/70">Request received</p>
          <h1 className="font-display mt-4 text-3xl sm:text-5xl font-semibold tracking-[0.1em] [text-wrap:balance]">
            Thanks, we&rsquo;ve got your details
          </h1>
          <p className="mt-6 text-lg text-white/80 [text-wrap:balance]">
            Angus, the owner, will be in touch shortly to book your free on-site consultation.
          </p>
        </div>

        {/* What happens next */}
        <div className="mx-auto mt-14 max-w-5xl">
          <h2 className="text-center font-mono text-xs uppercase tracking-[0.25em] text-white/70">What happens next</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur-sm p-6 text-left">
                <span className="font-mono text-sm text-white/60">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/75">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Call sooner */}
        <div className="mx-auto mt-14 max-w-3xl text-center">
          <p className="text-white/80">Prefer to talk now?</p>
          <a
            href={PHONE_HREF}
            onClick={() => track('lp_call_click', { page: 'thank-you' })}
            className="mt-4 inline-flex items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-lg font-semibold text-primary-dark transition-transform duration-300 hover:scale-[1.03] active:scale-[0.98]"
          >
            <Phone className="h-5 w-5" strokeWidth={2.2} />
            Call {PHONE_DISPLAY}
          </a>
          <p className="mt-6">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm text-white/70 underline-offset-4 hover:text-white hover:underline"
            >
              See more of our work on Instagram <ArrowUpRight className="h-4 w-4" />
            </a>
          </p>
        </div>
      </main>

      <footer className="relative px-5 sm:px-8 py-8 text-xs text-white/55">
        <p className="mx-auto max-w-5xl text-center">
          Bespoke landscaping across Sydney&rsquo;s Lower North Shore · ABN 70 624 068 257 · <a href="/privacy" className="hover:text-white">Privacy</a>
        </p>
      </footer>
    </div>
  )
}
