// components/common/Field.jsx: a label + any input + its error message.
// Usage:
//   <Field label="Email" error={errors.email}>
//     <input className="input" ... />
//   </Field>
export default function Field({ label, error, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {error ? (
        <span className="mt-1 block text-xs text-red-600">{error}</span>
      ) : (
        hint && <span className="mt-1 block text-xs text-ink/50">{hint}</span>
      )}
    </label>
  );
}
