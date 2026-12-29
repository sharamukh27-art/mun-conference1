import { Suspense } from 'react'
import { RegisterForm } from '@/components/site/register-form'
import { SiteFooter } from '@/components/site/footer'

export const metadata = { title: 'Register' }

export default function RegisterPage() {
  return (
    <>
      <main><Suspense fallback={<div className="min-h-screen" />}><RegisterForm /></Suspense></main>
      <SiteFooter invite={false} />
    </>
  )
}
