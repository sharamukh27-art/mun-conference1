import { About } from '@/components/site/about'
import { Committees } from '@/components/site/committees'
import { SiteFooter } from '@/components/site/footer'
import { Hero } from '@/components/site/hero'
import { Placards } from '@/components/site/placards'
import { Session } from '@/components/site/session'

export default function HomePage() {
  return (
    <>
      <main>
        <Hero />
        <Placards />
        <About />
        <Session />
        <Committees />
      </main>
      <SiteFooter />
    </>
  )
}
