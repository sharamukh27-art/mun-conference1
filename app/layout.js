import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'MUN 2026 - Model United Nations Conference',
  description: 'Join the most prestigious Model United Nations conference of 2026. Experience world-class diplomacy, debate, and leadership.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
