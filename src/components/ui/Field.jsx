// Label + input shell. `icon` sits at the leading edge, `trailing` holds things
// like the show-password toggle. Focus styling lives on .field so the ring wraps
// the icon too, not just the <input>.
export function Field({ className, icon, label, trailing, ...inputProps }) {
  return (
    <label className={['field-label', className].filter(Boolean).join(' ')}>
      {label}
      <span className="field">
        {icon}
        <input {...inputProps} />
        {trailing}
      </span>
    </label>
  )
}
