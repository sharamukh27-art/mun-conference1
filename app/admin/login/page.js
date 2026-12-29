import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/admin/login-form'
import { isAdmin, isAdminConfigured } from '@/lib/session'

export const metadata = { title: 'Organiser sign-in', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function LoginPage() {
  if (await isAdmin()) redirect('/admin')
  return <LoginForm configured={isAdminConfigured()} />
}
