import { DM_Mono, DM_Sans, Instrument_Serif } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { PageCurtain } from '@/components/motion/page-curtain'
import { EVENT } from '@/lib/site'

const sans = DM_Sans({ subsets: ['latin'], variable: '--font-sans' })
const display = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-display' })
const mono = DM_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' })

export const metadata = {
  title: { default: `${EVENT.name} ${EVENT.year}`, template: `%s | MUN ${EVENT.year}` },
  description: 'Represent a country, debate the questions that matter and write the resolution. Register for the Model United Nations conference.',
}

export const viewport = { themeColor: '#F5F0E8' }

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${display.variable} ${mono.variable} grain`}>
        <Providers>{children}</Providers>
        <PageCurtain />
      </body>
    </html>
  )
}
