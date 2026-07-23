export function TextField({ label, onChange, placeholder, required = true, type = 'text', value }) {
  return (
    <label>
      {label}
      <span className="field">
        <input
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          required={required}
          type={type}
          value={value}
        />
      </span>
    </label>
  )
}
