import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Magnetic, Words } from '@/components/motion'
import { EVENT, TBA } from '@/lib/site'

export function SiteFooter({ invite = true }) {
  return (
    <footer className="on-dark relative overflow-hidden bg-espresso text-ivory">
      {invite && (
        <div className="wrap grid items-end gap-10 pb-24 pt-28 lg:grid-cols-[1fr_auto] lg:pt-40">
          <Words as="h2" text="Your country has the floor." className="display text-[clamp(3rem,8.4vw,9rem)]" />
          <Magnetic className="lg:mb-6">
            <Link href="/register" className="btn btn-light min-h-[4rem] px-9 text-lg">
              Register as a delegate <ArrowRight className="arrow h-5 w-5" />
            </Link>
          </Magnetic>
        </div>
      )}
      <div className="wrap grid gap-8 border-t border-[#5e4a3f] py-10 sm:grid-cols-2 lg:grid-cols-4">
        <Detail label="When" value={EVENT.dates || TBA} />
        <Detail label="Where" value={EVENT.venue || TBA} />
        <Detail
          label="Contact"
          value={EVENT.email ? <a className="underline-draw" href={`mailto:${EVENT.email}`}>{EVENT.email}</a> : TBA}
        />
        <Detail label="Organisers" value={<Link className="underline-draw" href="/admin">Sign in to manage</Link>} />
      </div>
      <p aria-hidden="true" className="display pointer-events-none select-none pt-6 whitespace-nowrap text-center text-[15.2vw] leading-[0.95] text-[#4a392f]">
        United Nations
      </p>
    </footer>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <p className="text-sm text-taupe">{label}</p>
      <p className="mt-1 text-lg">{value}</p>
    </div>
  )
}
