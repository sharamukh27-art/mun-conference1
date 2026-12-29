'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowRight, Loader2 } from 'lucide-react'
import { Words } from '@/components/motion'
import { Globe } from '@/components/motion/globe'
import { request } from '@/lib/client'

export function LoginForm({ configured }) {
  const [password, setPassword] = useState('')
  const login = useMutation({
    mutationFn: () => request('/api/session', { json: { password } }),
    onSuccess: () => window.location.assign('/admin'),
  })
  return (
    <main className="on-dark relative grid min-h-screen overflow-hidden bg-espresso text-ivory lg:grid-cols-2">
      <div className="absolute -left-[22vw] top-1/2 w-[72vw] -translate-y-1/2 opacity-25 lg:opacity-80">
        <Globe ink="#D9C9B5" accent="#D08A6E" label={false} />
      </div>
      <div className="relative flex flex-col justify-center px-[clamp(1.5rem,6vw,7rem)] py-20 lg:col-start-2">
        <Words as="h1" onLoad text="Organisers only." className="display text-[clamp(3rem,5.6vw,6rem)]" />
        <motion.form
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="mt-10 max-w-md"
          onSubmit={(event) => { event.preventDefault(); login.mutate() }}
        >
          <label htmlFor="password" className="text-sm text-taupe">Password</label>
          <motion.div key={login.failureCount + login.submittedAt} animate={login.isError ? { x: [0, -9, 8, -5, 3, 0] } : undefined} transition={{ duration: 0.4 }}>
            <input id="password" type="password" autoComplete="current-password" required autoFocus value={password} onChange={(e) => setPassword(e.target.value)} className="field text-ivory" aria-invalid={login.isError} aria-describedby="login-error" />
          </motion.div>
          <p id="login-error" role="alert" className="min-h-[3.5rem] pt-3 text-sm text-[#E7A98F]">
            {login.isError ? login.error.message : !configured && 'Sign-in is not set up yet. Add ADMIN_PASSWORD, at least 10 characters, to the .env file and restart.'}
          </p>
          <div className="flex items-center gap-6">
            <button className="btn btn-light" disabled={login.isPending || login.isSuccess}>
              Sign in {login.isPending || login.isSuccess ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="arrow h-4 w-4" />}
            </button>
            <Link href="/" className="underline-draw text-beige">Back to the site</Link>
          </div>
        </motion.form>
      </div>
    </main>
  )
}
