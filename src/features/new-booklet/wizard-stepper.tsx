const steps = [
  "بيانات المشروع",
  "أسئلة المساعد",
  "جدول الكميات",
  "نطاق العمل",
  "مكتبة البنود",
  "التكلفة التقديرية",
  "الكراسة الكاملة",
  "المراجعة والإرسال",
];

export function WizardStepper({ currentStep }: { currentStep: number }) {
  return (
    <ol className="stepper" aria-label="مراحل إنشاء الكراسة">
      {steps.map((step, index) => {
        const stepNumber = index + 1;
        const state = stepNumber < currentStep ? "complete" : stepNumber === currentStep ? "current" : "";
        return (
          <li className={state} key={step}>
            <span className="step-number">{stepNumber < currentStep ? "✓" : stepNumber}</span>
            <span>{step}</span>
          </li>
        );
      })}
    </ol>
  );
}
