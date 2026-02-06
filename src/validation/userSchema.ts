/**
 * Re-export from single source of truth (config/userFields).
 * Prefer importing from '@/config/userFields' for new code.
 */
export {
  userFormSchema as userSchema,
  type UserFormData,
} from '../config/userFields'
