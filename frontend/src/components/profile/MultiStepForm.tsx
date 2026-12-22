import { useState } from "react";
import { Button } from "@/components/ui/button";

interface MultiStepFormProps {
  children: React.ReactNode[];
}

const MultiStepForm = ({ children }: MultiStepFormProps) => {
  const [currentStep, setCurrentStep] = useState(0);

  const nextStep = () => {
    setCurrentStep((prev) => Math.min(prev + 1, children.length - 1));
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
  };

  return (
    <div className="w-full max-w-3xl space-y-5">
      <div className="segmented" role="tablist">
        {children.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === currentStep}
            onClick={() => setCurrentStep(i)}
            className="px-3 text-[13px] font-semibold"
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="py-2">{children[currentStep]}</div>
      <div className="flex justify-between border-t border-[var(--g-hair)] pt-4">
        {currentStep > 0 ? (
          <Button type="button" onClick={prevStep} className="btn-gl">
            Back
          </Button>
        ) : (
          <span />
        )}
        {currentStep < children.length - 1 && (
          <Button type="button" onClick={nextStep} className="btn-ink">
            Next
          </Button>
        )}
      </div>
    </div>
  );
};

export default MultiStepForm;
