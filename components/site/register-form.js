'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Loader2 } from 'lucide-react'
import { Magnetic, Words } from '@/components/motion'
import { Emblem } from './emblem'
import { useAvailability } from './committees'
import { COMMITTEES, committeeById } from '@/lib/committees'
import { COUNTRIES } from '@/lib/countries'
import { request } from '@/lib/client'
import { EASE, SPRING } from '@/lib/motion'
import { EXPERIENCE, RegistrationSchema, YEARS } from '@/lib/registration'
import { cn } from '@/lib/utils'

const EMPTY = {
  name: '', email: '', phone: '', city: '', college: '', course: '', year: '', experience: '',
  committee1: '', country: '', linkedin: '', requirements: '', website: '',
}
const STEPS = [
  { title: 'About you', fields: ['name', 'email', 'phone', 'city'] },
  { title: 'Your studies', fields: ['college', 'course', 'year', 'experience'] },
  { title: 'Your seat', fields: ['committee1', 'country'] },
  { title: 'Final details', fields: ['linkedin', 'requirements'] },
]

export function RegisterForm() {
  const params = useSearchParams()
  const queryClient = useQueryClient()
  const { data: availability } = useAvailability()
  const [form, setForm] = useState(() => ({ ...EMPTY, committee1: committeeById(params.get('committee'))?.id ?? '' }))
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const panel = useRef(null)
  const moved = useRef(false)

  const submit = useMutation({
    mutationFn: () => request('/api/registrations', { json: form }).then((r) => r.registration),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['availability'] })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    onError: (error) => {
      const target = STEPS.findIndex((s) => s.fields.includes(error.field))
      if (target < 0) return
      setErrors({ [error.field]: error.message })
      go(target)
    },
  })

  const check = (fields) => {
    const result = RegistrationSchema.safeParse(form)
    const found = {}
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0]
        if (fields.includes(field) && !found[field]) found[field] = issue.message
      }
    }
    setErrors(found)
    const first = fields.find((field) => found[field])
    if (first) requestAnimationFrame(() => document.getElementById(first)?.focus())
    return !first
  }

  const go = (next) => {
    moved.current = true
    setDirection(next > step ? 1 : -1)
    setStep(next)
  }

  // Move the reader to the new step, without stealing focus when the page first opens.
  useEffect(() => {
    if (!moved.current) return
    panel.current.querySelector('h2')?.focus({ preventScroll: true })
    const top = panel.current.getBoundingClientRect().top
    if (top < 110) window.scrollTo({ top: window.scrollY + top - 190, behavior: 'smooth' })
  }, [step])

  const set = (field) => (event) => {
    const value = event.target.value
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current))
  }
  const field = (name) => ({
    id: name, name, value: form[name], onChange: set(name),
    'aria-invalid': Boolean(errors[name]), 'aria-describedby': errors[name] ? `${name}-error` : undefined,
  })

  const taken = useMemo(
    () => new Set(availability?.[form.committee1]?.countries ?? []),
    [availability, form.committee1]
  )

  if (submit.isSuccess) return <Confirmed registration={submit.data} />

  return (
    <div className="wrap grid gap-14 pb-28 pt-36 lg:min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(22rem,34rem)] lg:gap-24 lg:pt-44">
      <div>
        <Words as="h1" onLoad text="Take your seat." className="display text-[clamp(3.4rem,8vw,8rem)]" />
        <ol className="mt-12 grid grid-cols-4 gap-3" aria-label="Progress">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <button
                type="button"
                disabled={i > step}
                aria-current={i === step ? 'step' : undefined}
                onClick={() => go(i)}
                className="group block w-full text-left disabled:cursor-default"
              >
                <span className="block h-[3px] overflow-hidden bg-beige">
                  <motion.span className="block h-full origin-left bg-rust" initial={false} animate={{ scaleX: i <= step ? 1 : 0 }} transition={{ duration: 0.6, ease: EASE }} />
                </span>
                <span className={cn('mt-3 block text-sm transition-colors', i === step ? 'text-espresso' : 'text-umber', i !== step && 'max-sm:sr-only')}>{s.title}</span>
              </button>
            </li>
          ))}
        </ol>

        <form
          noValidate
          className="mt-12"
          onSubmit={(event) => {
            event.preventDefault()
            if (!check(STEPS[step].fields)) return
            if (step < STEPS.length - 1) go(step + 1)
            else submit.mutate()
          }}
        >
          <div className="absolute -left-[9999px]" aria-hidden="true">
            <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
          </div>
          <div ref={panel} className="overflow-hidden px-1 pb-1">
            <AnimatePresence mode="wait" custom={direction} initial={false}>
              <motion.fieldset
                key={step}
                custom={direction}
                variants={{ enter: (d) => ({ opacity: 0, x: 60 * d }), rest: { opacity: 1, x: 0 }, leave: (d) => ({ opacity: 0, x: -60 * d }) }}
                initial="enter" animate="rest" exit="leave"
                transition={{ duration: 0.36, ease: EASE }}
              >
                <h2 tabIndex={-1} className="display mb-9 text-4xl outline-none">{STEPS[step].title}</h2>
                {step === 0 && (
                  <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                    <Field label="Full name" name="name" error={errors.name}><input className="field" autoComplete="name" {...field('name')} /></Field>
                    <Field label="Email" name="email" error={errors.email}><input className="field" type="email" autoComplete="email" {...field('email')} /></Field>
                    <Field label="Phone" name="phone" error={errors.phone}><input className="field" type="tel" autoComplete="tel" {...field('phone')} /></Field>
                    <Field label="City" name="city" error={errors.city}><input className="field" autoComplete="address-level2" {...field('city')} /></Field>
                  </div>
                )}
                {step === 1 && (
                  <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
                    <Field label="School or college" name="college" error={errors.college}><input className="field" autoComplete="organization" {...field('college')} /></Field>
                    <Field label="Course" name="course" error={errors.course}><input className="field" {...field('course')} /></Field>
                    <Field label="Year" name="year" error={errors.year}>
                      <select className="field" {...field('year')}>
                        <option value="" disabled>Choose</option>
                        {Object.entries(YEARS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </Field>
                    <Field label="Conferences attended" name="experience" error={errors.experience}>
                      <select className="field" {...field('experience')}>
                        <option value="" disabled>Choose</option>
                        {Object.entries(EXPERIENCE).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                    </Field>
                  </div>
                )}
                {step === 2 && (
                  <div className="space-y-10">
                    <div role="radiogroup" aria-label="Committee" className="grid gap-3 sm:grid-cols-2">
                      {COMMITTEES.map((c, i) => {
                        const chosen = form.committee1 === c.id
                        return (
                          <label key={c.id} className="relative flex cursor-pointer items-center gap-4 border border-taupe p-4 transition-colors hover:border-espresso has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-rust">
                            <input id={i === 0 ? 'committee1' : undefined} type="radio" name="committee1" value={c.id} checked={chosen} onChange={set('committee1')} className="sr-only" />
                            {chosen && <motion.span layoutId="committee-choice" className="absolute inset-0" style={{ background: c.paper }} transition={SPRING} />}
                            <span className="relative flex min-w-0 flex-1 items-center gap-4 transition-colors duration-300" style={chosen ? { color: c.ink } : undefined}>
                              <Emblem id={c.id} className="h-10 w-10 flex-none" />
                              <span className="min-w-0">
                                <span className="block font-medium leading-tight">{c.name}</span>
                                <span className="mt-1 block text-sm opacity-80">{c.level}</span>
                              </span>
                            </span>
                          </label>
                        )
                      })}
                    </div>
                    <ErrorText name="committee1" error={errors.committee1} />
                    <Field label="Country you would like to represent" name="country" error={errors.country}>
                      <input className="field" list="countries" autoComplete="off" placeholder="Start typing" {...field('country')} />
                      <datalist id="countries">{COUNTRIES.map((c) => <option key={c} value={c} />)}</datalist>
                    </Field>
                    {taken.has(form.country) && (
                      <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="border-l-2 border-terracotta pl-4 text-brown" role="status">
                        Another delegate has already asked for {form.country} in this committee. You can still request it, and the
                        organisers will decide.
                      </motion.p>
                    )}
                  </div>
                )}
                {step === 3 && (
                  <div className="space-y-8">
                    <Field label="LinkedIn profile, if you have one" name="linkedin" error={errors.linkedin}><input className="field" type="url" placeholder="https://www.linkedin.com/in/" {...field('linkedin')} /></Field>
                    <Field label="Anything we should prepare for, such as food or access needs" name="requirements" error={errors.requirements}>
                      <textarea className="field resize-none" rows={3} {...field('requirements')} />
                    </Field>
                    <p className="max-w-xl text-sm leading-relaxed text-umber">
                      Your details go to the conference organisers only, and are used to arrange your place.
                    </p>
                  </div>
                )}
              </motion.fieldset>
            </AnimatePresence>
          </div>

          {submit.isError && !STEPS.some((s) => s.fields.includes(submit.error.field)) && (
            <p role="alert" className="mt-8 border-l-2 border-rust pl-4 text-rust">{submit.error.message}</p>
          )}
          <div className="mt-12 flex items-center gap-4">
            {step > 0 && (
              <button type="button" className="btn btn-line px-5" onClick={() => go(step - 1)}><ArrowLeft className="h-4 w-4" /> Back</button>
            )}
            <Magnetic>
              <button className="btn" disabled={submit.isPending}>
                {step < STEPS.length - 1 ? 'Continue' : submit.isPending ? 'Sending' : 'Send registration'}
                {submit.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="arrow h-4 w-4" />}
              </button>
            </Magnetic>
          </div>
        </form>
      </div>
      <Seat form={form} />
    </div>
  )
}

function Field({ label, name, error, children }) {
  return (
    <div>
      <label htmlFor={name} className="text-sm text-umber">{label}</label>
      {children}
      <ErrorText name={name} error={error} />
    </div>
  )
}

function ErrorText({ name, error }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.p id={`${name}-error`} role="alert" className="overflow-hidden text-sm text-rust" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
          <span className="block pt-2">{error}</span>
        </motion.p>
      )}
    </AnimatePresence>
  )
}

/** The delegate's desk. The placard fills in as the form does. */
function Seat({ form }) {
  const committee = committeeById(form.committee1)
  const country = form.country.trim()
  const known = COUNTRIES.includes(country)
  return (
    <aside className="hidden lg:block" aria-hidden="true">
      <div className="sticky top-32">
        <motion.div className="relative overflow-hidden px-9 pt-10" animate={{ backgroundColor: committee?.paper ?? '#E6DACA', color: committee?.ink ?? '#382A23' }} transition={{ duration: 0.7, ease: EASE }}>
          <div className="flex min-h-[6.5rem] items-start justify-between gap-6">
            <AnimatePresence mode="wait">
              <motion.p key={form.committee1 || 'none'} className="display max-w-[12ch] text-3xl" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }}>
                {committee?.name ?? 'Your committee'}
              </motion.p>
            </AnimatePresence>
            {committee && <Emblem key={committee.id} id={committee.id} className="h-24 w-24 flex-none" />}
          </div>
          <div className="relative mt-14 h-[17rem]">
            <motion.div
              className="placard absolute inset-x-0 bottom-12 mx-auto h-40 w-[92%] text-center !whitespace-normal shadow-[0_30px_40px_-24px_rgba(0,0,0,0.55)]"
              animate={{ y: known ? 0 : 30, rotate: known ? 0 : -1.5 }}
              transition={{ type: 'spring', stiffness: 170, damping: 17 }}
              style={{ fontSize: country.length > 22 ? '1.9rem' : country.length > 12 ? '2.7rem' : '3.7rem' }}
            >
              {country || <span className="opacity-40">Country</span>}
            </motion.div>
            <div className="absolute inset-x-[-2.25rem] bottom-0 h-14 border-t border-[#2a1f19] bg-brown" />
          </div>
        </motion.div>
        <dl className="paper grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 px-9 py-7">
          <dt className="text-umber">Delegate</dt><dd className="truncate">{form.name || '…'}</dd>
          <dt className="text-umber">From</dt><dd className="truncate">{[form.college, form.city].filter(Boolean).join(', ') || '…'}</dd>
        </dl>
      </div>
    </aside>
  )
}

function Confirmed({ registration }) {
  const committee = committeeById(registration.committee1)
  return (
    <div className="wrap flex min-h-screen flex-col justify-center pb-24 pt-36">
      <div className="grid items-center gap-14 lg:grid-cols-[1fr_minmax(20rem,33rem)]">
        <div>
          <Words as="h1" onLoad text="Your request is in." className="display text-[clamp(3.4rem,8.2vw,8.6rem)]" />
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="mt-8 max-w-lg text-xl leading-relaxed text-brown">
            Thank you, {registration.name.split(' ')[0]}. The organisers will review it and contact you at {registration.email}.
            Keep the reference below in case you need to ask about it.
          </motion.p>
          <Link href="/" className="btn mt-10">Back to the start <ArrowRight className="arrow h-4 w-4" /></Link>
        </div>
        <motion.div
          initial={{ opacity: 0, y: 90, rotate: 5 }} animate={{ opacity: 1, y: 0, rotate: -1.5 }} transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.3 }}
          className="paper relative"
        >
          <div className="flex items-center justify-between p-8" style={{ background: committee.paper, color: committee.ink }}>
            <p className="display max-w-[12ch] text-3xl">{committee.name}</p><Emblem id={committee.id} className="h-20 w-20" />
          </div>
          <div className="p-8">
            <p className="text-sm text-umber">Requested country</p>
            <p className="display mt-1 text-5xl">{registration.country}</p>
            <p className="mt-8 text-sm text-umber">Reference</p>
            <p className="mono mt-1 text-lg">{registration.id.slice(0, 8).toUpperCase()}</p>
          </div>
          <motion.span
            initial={{ scale: 2.4, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: -12 }} transition={{ delay: 1.05, type: 'spring', stiffness: 260, damping: 18 }}
            className="absolute bottom-9 right-8 flex items-center gap-2 border-2 border-rust px-4 py-2 text-lg font-medium text-rust"
          >
            <Check className="h-5 w-5" /> Received
          </motion.span>
        </motion.div>
      </div>
    </div>
  )
}
