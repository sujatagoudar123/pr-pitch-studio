import { z } from 'zod'

export const pitchFormSchema = z.object({
  journalistName: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(80, 'Name is too long')
    .regex(/^[a-zA-Z\s'\-\.]+$/, 'Name should only contain letters, spaces, hyphens, or apostrophes')
    .refine((v) => v.trim().includes(' '), 'Please enter a full name (first and last)'),

  journalistEmail: z
    .string()
    .email('Enter a valid email address')
    .max(120, 'Email is too long')
    .refine(
      (v) => {
        const domain = v.split('@')[1] || ''
        const blocked = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com']
        return !blocked.includes(domain.toLowerCase())
      },
      'Please use a professional/work email address, not a personal one'
    ),

  outlet: z
    .string()
    .min(2, 'Outlet name must be at least 2 characters')
    .max(80, 'Outlet name is too long'),

  journalistBeat: z
    .string()
    .min(5, 'Beat description must be at least 5 characters')
    .max(200, 'Beat description is too long')
    .refine(
      (v) => !/^(test|asdf|qwerty|abc|123|n\/a|na|none)$/i.test(v.trim()),
      'Please describe the journalist\'s actual beat'
    ),

  pressRelease: z
    .string()
    .min(150, 'Press release must be at least 150 characters for a quality pitch')
    .max(8000, 'Press release is too long — try pasting just the key sections')
    .refine(
      (v) => v.trim().split(/\s+/).length >= 30,
      'Press release seems too short — add more detail for a quality pitch'
    ),
})

export function validateField(field, value, allValues = {}) {
  try {
    const partial = { ...allValues, [field]: value }
    pitchFormSchema.pick({ [field]: true }).parse({ [field]: value })
    return null
  } catch (err) {
    if (err.errors?.[0]) return err.errors[0].message
    return 'Invalid value'
  }
}

export function validateAll(values) {
  try {
    pitchFormSchema.parse(values)
    return {}
  } catch (err) {
    const errors = {}
    if (err.errors) {
      for (const e of err.errors) {
        const key = e.path[0]
        if (key && !errors[key]) errors[key] = e.message
      }
    }
    return errors
  }
}
