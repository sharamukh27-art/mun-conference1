import { z } from 'zod'
import { COMMITTEE_IDS } from './committees'
import { COUNTRIES } from './countries'

export const YEARS = { 1: 'First year', 2: 'Second year', 3: 'Third year', 4: 'Fourth year', other: 'Other' }
export const EXPERIENCE = {
  none: 'This is my first',
  beginner: 'One or two conferences',
  intermediate: 'Three to five conferences',
  advanced: 'More than five conferences',
}
export const STATUSES = ['pending', 'approved', 'rejected']

const text = (label, max) =>
  z.string({ required_error: `Enter your ${label}` }).trim().min(1, `Enter your ${label}`).max(max, `Keep your ${label} under ${max} characters`)
const choice = (values, message) => z.enum(values, { errorMap: () => ({ message }) })

const isLinkedIn = (value) => {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && /(^|\.)linkedin\.com$/.test(url.hostname)
  } catch {
    return false
  }
}

/** One set of rules, used by the form as people type and by the server before saving. */
export const RegistrationSchema = z.object({
  name: text('full name', 80),
  email: z.string().trim().toLowerCase().max(120).email('Enter an email address like name@example.com'),
  phone: z.string().trim().regex(/^\+?[0-9][0-9 ()-]{6,18}$/, 'Enter a phone number with 7 to 15 digits'),
  city: text('city', 80),
  college: text('school or college', 120),
  course: text('course', 80),
  year: choice(Object.keys(YEARS), 'Choose your year'),
  experience: choice(Object.keys(EXPERIENCE), 'Choose your experience'),
  committee1: choice(COMMITTEE_IDS, 'Choose a committee'),
  country: choice(COUNTRIES, 'Choose a country from the list'),
  linkedin: z.string().trim().max(200).refine((v) => !v || isLinkedIn(v), 'Enter a link that starts with https://www.linkedin.com').default(''),
  requirements: z.string().trim().max(500, 'Keep this under 500 characters').default(''),
})

export const UpdateSchema = z.object({
  id: z.string().min(1, 'Missing registration ID'),
  status: choice(STATUSES, 'Status must be pending, approved or rejected'),
})
