import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { UserFormData } from '../../config/userFields'
import {
  userFormSchema,
  STATIC_FIELDS,
  DYNAMIC_FIELD_DEFINITIONS,
  type UserFieldDefinition,
  type DynamicFieldKey,
} from '../../config/userFields'
import styles from './UserForm.module.css'

export interface UserFormProps {
  defaultValues?: Partial<UserFormData>
  onSubmit: (data: UserFormData) => void
  onCancel?: () => void
  submitLabel?: string
  isSubmitting?: boolean
}

function getInitialAddedDynamicFields(defaultValues?: Partial<UserFormData>): DynamicFieldKey[] {
  const added: DynamicFieldKey[] = []
  if (defaultValues && 'dateOfBirth' in defaultValues) added.push('dateOfBirth')
  if (defaultValues && 'address' in defaultValues) added.push('address')
  return added
}

function renderField(
  field: UserFieldDefinition,
  register: ReturnType<typeof useForm<UserFormData>>['register'],
  errors: ReturnType<typeof useForm<UserFormData>>['formState']['errors'],
  isSubmitting: boolean,
  styles: Record<string, string>,
  onRemove?: () => void
) {
  return (
    <div key={field.key} className={styles.field}>
      <div className={styles.fieldLabelRow}>
        <label htmlFor={field.key} className={styles.label}>
          {field.label}
          {field.required && <span className={styles.required}> *</span>}
        </label>
        {onRemove && (
          <button
            type="button"
            className={styles.removeField}
            onClick={onRemove}
            disabled={isSubmitting}
            aria-label={`Remove ${field.label}`}
          >
            Remove
          </button>
        )}
      </div>
      {field.type === 'textarea' ? (
        <textarea
          id={field.key}
          placeholder={field.placeholder}
          rows={3}
          disabled={isSubmitting}
          className={errors[field.key as keyof UserFormData] ? styles.inputError : styles.input}
          {...register(field.key as keyof UserFormData)}
        />
      ) : (
        <input
          id={field.key}
          type={field.type}
          placeholder={field.placeholder}
          required={field.required}
          disabled={isSubmitting}
          className={errors[field.key as keyof UserFormData] ? styles.inputError : styles.input}
          {...register(field.key as keyof UserFormData)}
        />
      )}
      {errors[field.key as keyof UserFormData]?.message && (
        <p className={styles.error} role="alert">
          {errors[field.key as keyof UserFormData]?.message as string}
        </p>
      )}
    </div>
  )
}

export function UserForm({
  defaultValues,
  onSubmit,
  onCancel,
  submitLabel = 'Save',
  isSubmitting = false,
}: UserFormProps) {
  const initialDynamic = useMemo(
    () => getInitialAddedDynamicFields(defaultValues),
    [defaultValues]
  )
  const [addedDynamicFields, setAddedDynamicFields] = useState<DynamicFieldKey[]>(initialDynamic)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<UserFormData>({
    resolver: zodResolver(userFormSchema),
    defaultValues: defaultValues ?? undefined,
  })

  const availableToAdd = DYNAMIC_FIELD_DEFINITIONS.filter(
    (f) => !addedDynamicFields.includes(f.key as DynamicFieldKey)
  )

  const addField = (key: DynamicFieldKey) => {
    setAddedDynamicFields((prev) => (prev.includes(key) ? prev : [...prev, key]))
  }

  const removeField = (key: DynamicFieldKey) => {
    setValue(key, '')
    setAddedDynamicFields((prev) => prev.filter((k) => k !== key))
  }

  return (
    <form
      className={styles.form}
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      {STATIC_FIELDS.map((field: UserFieldDefinition) =>
        renderField(field, register, errors, isSubmitting, styles)
      )}

      {addedDynamicFields.map((key) => {
        const field = DYNAMIC_FIELD_DEFINITIONS.find((f) => f.key === key)
        return field
          ? renderField(field, register, errors, isSubmitting, styles, () => removeField(key))
          : null
      })}

      {availableToAdd.length > 0 && (
        <div className={styles.addFieldSection}>
          <span className={styles.addFieldLabel}>Add optional field:</span>
          <div className={styles.addFieldButtons}>
            {availableToAdd.map((field) => (
              <button
                key={field.key}
                type="button"
                className={styles.addFieldBtn}
                onClick={() => addField(field.key as DynamicFieldKey)}
              >
                + {field.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className={styles.actions}>
        {onCancel && (
          <button
            type="button"
            className={styles.cancel}
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className={styles.submit}
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  )
}
