import { z } from 'zod'

/**
 * USER FIELDS – SINGLE SOURCE OF TRUTH
 * ====================================
 * This file is the only place to add or change user fields. No UI or backend logic
 * needs to be updated when you add a field (e.g. "Date of Birth", "Address").
 *
 * HOW TO ADD A NEW FIELD:
 * 1. Add one object to USER_FIELD_DEFINITIONS below with: key, label, type, required,
 *    placeholder (optional), validation (Zod), and showInTable (optional, default true).
 * 2. For new input kinds (e.g. "number", "select"), add the type to FormFieldType
 *    and handle it in UserForm.tsx (one switch case or if).
 *
 * That's it. The form, table, validation, and TypeScript types update automatically.
 * Backend (e.g. json-server) is schema-less and accepts any JSON; no API changes needed.
 */

/**
 * Supported input types for form rendering.
 * Add a new type here and handle it in UserForm when you need new kinds of inputs.
 */
export type FormFieldType = 'text' | 'email' | 'tel' | 'date' | 'textarea'

/**
 * Single source of truth for a user field.
 * Add one entry here to add the field to: form, table, validation, and types.
 */
export interface UserFieldDefinition {
  /** Unique key (used as property name in User and form state) */
  key: string
  /** Label in form and table header */
  label: string
  /** Input type for the form */
  type: FormFieldType
  /** Whether the field is required */
  required: boolean
  /** Placeholder for the input */
  placeholder?: string
  /** Zod schema for this field (used to build the full form schema) */
  validation: z.ZodType<unknown>
  /** Whether to show this field as a table column (default true) */
  showInTable?: boolean
}

/** Hardcoded form fields – always shown (First Name, Last Name, Email, Phone). */
export const STATIC_FIELDS: UserFieldDefinition[] = [
  {
    key: 'firstName',
    label: 'First Name',
    type: 'text',
    required: true,
    placeholder: 'John',
    showInTable: true,
    validation: z
      .string()
      .min(1, 'First name is required')
      .max(100, 'First name must be at most 100 characters'),
  },
  {
    key: 'lastName',
    label: 'Last Name',
    type: 'text',
    required: true,
    placeholder: 'Doe',
    showInTable: true,
    validation: z
      .string()
      .min(1, 'Last name is required')
      .max(100, 'Last name must be at most 100 characters'),
  },
  {
    key: 'email',
    label: 'Email Address',
    type: 'email',
    required: true,
    placeholder: 'john.doe@example.com',
    showInTable: true,
    validation: z
      .string()
      .min(1, 'Email is required')
      .email('Please enter a valid email address'),
  },
  {
    key: 'phoneNumber',
    label: 'Phone Number',
    type: 'tel',
    required: true,
    placeholder: '+1 (555) 000-0000',
    showInTable: true,
    validation: z
      .string()
      .min(1, 'Phone number is required')
      .regex(
        /^[\d\s\-\+\(\)]{10,20}$/,
        'Please enter a valid phone number (10–20 digits/symbols)'
      ),
  },
]

/** Dynamic optional fields – user adds via "Add field" (Date of Birth = date, Address = textarea). */
export type DynamicFieldKey = 'dateOfBirth' | 'address'

export const DYNAMIC_FIELD_DEFINITIONS: UserFieldDefinition[] = [
  {
    key: 'dateOfBirth',
    label: 'Date of Birth',
    type: 'date',
    required: false,
    placeholder: 'YYYY-MM-DD',
    showInTable: true,
    validation: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val),
        'Use format YYYY-MM-DD'
      ),
  },
  {
    key: 'address',
    label: 'Address',
    type: 'textarea',
    required: false,
    placeholder: 'Street, City, Country',
    showInTable: true,
    validation: z.string().max(500, 'Address must be at most 500 characters').optional(),
  },
]

/** All user field definitions (static + dynamic) – for schema, table, and defaultValues. */
export const USER_FIELD_DEFINITIONS: UserFieldDefinition[] = [
  ...STATIC_FIELDS,
  ...DYNAMIC_FIELD_DEFINITIONS,
]

/** Build the full Zod schema from field definitions (for form validation) */
function buildUserFormSchema(): z.ZodType<Record<string, string | undefined>> {
  const shape = USER_FIELD_DEFINITIONS.reduce<Record<string, z.ZodType<unknown>>>(
    (acc, field) => {
      acc[field.key] = field.validation
      return acc
    },
    {}
  )
  return z.object(shape) as z.ZodType<Record<string, string | undefined>>
}

/** Form/create/update payload schema – add new fields only in USER_FIELD_DEFINITIONS */
export const userFormSchema = buildUserFormSchema()

/** Inferred type for form data and for User (without id). Keys come from config. */
export type UserFormData = z.infer<typeof userFormSchema>

/** Fields to show in the table, in definition order */
export const TABLE_FIELDS = USER_FIELD_DEFINITIONS.filter(
  (f) => f.showInTable !== false
)

/** Fields to render in the form, in definition order */
export const FORM_FIELDS = USER_FIELD_DEFINITIONS

/**
 * Display name for a user (e.g. in delete confirm and aria-labels).
 * Uses the first two form fields so labels stay correct when fields change.
 */
export function getUserDisplayName(user: Record<string, unknown>): string {
  const first = FORM_FIELDS[0] ? String(user[FORM_FIELDS[0].key] ?? '').trim() : ''
  const second = FORM_FIELDS[1] ? String(user[FORM_FIELDS[1].key] ?? '').trim() : ''
  const name = [first, second].filter(Boolean).join(' ')
  return name || String(user.id ?? 'User')
}
