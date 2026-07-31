export default function StepIndicator({ steps, activeIndex }) {
  return (
    <div className="step-indicator">
      {steps.map((label, idx) => (
        <div className="step-item" key={label}>
          <div className={`step-dot ${idx < activeIndex ? 'step-done' : ''} ${idx === activeIndex ? 'step-active' : ''}`}>
            {idx < activeIndex ? '✓' : idx + 1}
          </div>
          <span className={`step-label ${idx === activeIndex ? 'step-label-active' : ''}`}>{label}</span>
          {idx < steps.length - 1 && <span className={`step-line ${idx < activeIndex ? 'step-line-done' : ''}`} />}
        </div>
      ))}
    </div>
  );
}
