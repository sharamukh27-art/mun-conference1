import { redirect } from 'next/navigation'
import { AdminShell } from '@/components/admin/shell'
import { isAdmin } from '@/lib/session'

export const metadata = { title: 'Organisers', robots: { index: false } }
export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }) {
  if (!(await isAdmin())) redirect('/admin/login')
  return <AdminShell>{children}</AdminShell>
}
