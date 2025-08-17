import { z } from 'zod'

// User schemas
export const userSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(100),
  image: z.string().url().optional(),
})

// Baby schemas
export const babySchema = z.object({
  name: z.string().min(1).max(100),
  dateOfBirth: z.coerce.date(),
  gender: z.enum(['male', 'female', 'other']).optional(),
})

export const createBabySchema = babySchema
export const updateBabySchema = babySchema.partial()

// Feed schemas
export const feedSchema = z.object({
  timestamp: z.coerce.date(),
  amountMl: z.number().min(0).max(500),
  feedType: z.enum(['Breastmilk', 'Formula', 'Mixed']),
  method: z.enum(['Bottle', 'Direct breast', 'Syringe', 'Other']),
  handExpression: z.boolean().default(false),
  notes: z.string().max(500).optional(),
})

export const createFeedSchema = feedSchema.extend({
  babyId: z.string().min(1),
})
export const updateFeedSchema = feedSchema.partial()

// Diaper schemas
export const diaperSchema = z.object({
  timestamp: z.coerce.date(),
  type: z.enum(['pee', 'poop', 'both']),
  poopColor: z.string().optional(),
  consistency: z.string().optional(),
  amount: z.enum(['Small', 'Medium', 'Large']).optional(),
  urineColor: z.string().optional(),
  rash: z.boolean().default(false),
  mucusBlood: z.boolean().default(false),
  notes: z.string().max(500).optional(),
})

export const createDiaperSchema = diaperSchema.extend({
  babyId: z.string().min(1),
})
export const updateDiaperSchema = diaperSchema.partial()

// Checklist schemas
export const checklistItemSchema = z.object({
  text: z.string().min(1).max(200),
  daily: z.boolean().default(false),
  done: z.boolean().default(false),
})

export const createChecklistItemSchema = checklistItemSchema.extend({
  babyId: z.string().min(1),
})
export const updateChecklistItemSchema = checklistItemSchema.partial()

// Shopping schemas
export const shoppingItemSchema = z.object({
  name: z.string().min(1).max(200),
  quantity: z.number().int().min(1).default(1),
  estimate: z.number().min(0).optional(),
  store: z.string().max(100).optional(),
  purchased: z.boolean().default(false),
  category: z.string().max(50).optional(),
})

export const createShoppingItemSchema = shoppingItemSchema.extend({
  babyId: z.string().min(1),
})
export const updateShoppingItemSchema = shoppingItemSchema.partial()

// Appointment schemas
export const appointmentSchema = z.object({
  datetime: z.coerce.date(),
  title: z.string().min(1).max(200),
  type: z.enum(['Checkup', 'Vaccination', 'Lactation', 'Specialist', 'Other']),
  provider: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
  notesBefore: z.string().max(1000).optional(),
  notesAfter: z.string().max(1000).optional(),
  status: z.enum(['Upcoming', 'Done']).default('Upcoming'),
})

export const createAppointmentSchema = appointmentSchema.extend({
  babyId: z.string().min(1),
})
export const updateAppointmentSchema = appointmentSchema.partial()

// Baby access schemas
export const inviteBabyAccessSchema = z.object({
  email: z.string().email(),
  role: z.enum(['owner', 'editor', 'viewer']),
})

// Type exports
export type User = z.infer<typeof userSchema>
export type Baby = z.infer<typeof babySchema>
export type Feed = z.infer<typeof feedSchema>
export type Diaper = z.infer<typeof diaperSchema>
export type ChecklistItem = z.infer<typeof checklistItemSchema>
export type ShoppingItem = z.infer<typeof shoppingItemSchema>
export type Appointment = z.infer<typeof appointmentSchema>