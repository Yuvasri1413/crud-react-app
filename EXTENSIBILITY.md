# Extensibility Guide

This application is designed so that **adding a new user field requires minimal code changes** and no backend or UI rewrites.

## Adding a New Field (e.g. "Date of Birth", "Address")

### Single place to change: `src/config/userFields.ts`

1. **Add one entry** to the `USER_FIELD_DEFINITIONS` array:

```ts
{
  key: 'dateOfBirth',           // property name in API and state
  label: 'Date of Birth',      // form label and table header
  type: 'date',                // 'text' | 'email' | 'tel' | 'date' | 'textarea'
  required: false,
  placeholder: 'YYYY-MM-DD',
  showInTable: true,           // set false to hide from table
  validation: z.string().optional().refine(/* ... */),
}
```

2. **If you need a new input type** (e.g. number, select):
   - Add it to `FormFieldType` in `userFields.ts`
   - Add a branch in `UserForm.tsx` to render that input (e.g. `<input type="number" />` or a select)

**No other changes are required.** The form, table, validation, TypeScript types, and API payloads all derive from this config.

## What Updates Automatically

| Concern        | Driven by config |
|----------------|------------------|
| Form fields    | Yes – `FORM_FIELDS` |
| Table columns  | Yes – `TABLE_FIELDS` (use `showInTable: false` to hide) |
| Validation     | Yes – Zod schema built from `USER_FIELD_DEFINITIONS` |
| TypeScript     | Yes – `UserFormData` and `User` inferred from schema |
| API create/update | Yes – same payload shape; backend is schema-less |
| Display names | Yes – `getUserDisplayName(user)` uses first two fields |

## Backend

The API (e.g. json-server) stores JSON. New properties are accepted without code changes. No API or server logic rewrites are needed when you add a field.
