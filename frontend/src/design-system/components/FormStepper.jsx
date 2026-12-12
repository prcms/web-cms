export function FormStepper({ steps = [], currentStep = 1 }) {
  return (
    <nav aria-label="Form progress" className="w-full">
      <ol className="grid grid-cols-4 gap-2">
        {steps.map((label, idx) => {
          const stepNo = idx + 1;
          const isComplete = stepNo < currentStep;
          const isCurrent = stepNo === currentStep;
          return (
            <li
              key={label}
              aria-current={isCurrent ? 'step' : undefined}
              className="space-y-1"
            >
              <div
                className={`h-1.5 rounded-full ${
                  isComplete
                    ? 'bg-status-success'
                    : isCurrent
                      ? 'bg-primary'
                      : 'bg-slate-200'
                }`}
              />
              <span
                className={`block truncate text-xs ${
                  isCurrent ? 'font-semibold text-primary' : 'text-slate-600'
                }`}
              >
                {stepNo}. {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
