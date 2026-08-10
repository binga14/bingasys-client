import { Field } from './ui/Field'

// Value-based onChange wrapper over the Field primitive. Kept so existing call
// sites (AccountSettings) do not have to reach into the event.
export function TextField({ label, onChange, placeholder, required = true, type = 'text', value }) {
  return (
    <Field
      label={label}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      required={required}
      type={type}
      value={value}
    />
  )
}
