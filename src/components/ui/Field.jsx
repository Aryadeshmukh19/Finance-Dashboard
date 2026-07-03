let idCounter = 0;
const nextId = () => `field-${++idCounter}`;

export function Field({ label, children }) {
  return (
    <div className="field">
      <label className="field-label">{label}</label>
      {children}
    </div>
  );
}

export function TextInput({ label, id, ...props }) {
  const fieldId = id || nextId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={fieldId}>
        {label}
      </label>
      <input id={fieldId} className="input" {...props} />
    </div>
  );
}

export function SelectInput({ label, id, children, ...props }) {
  const fieldId = id || nextId();
  return (
    <div className="field">
      <label className="field-label" htmlFor={fieldId}>
        {label}
      </label>
      <select id={fieldId} className="select" {...props}>
        {children}
      </select>
    </div>
  );
}
