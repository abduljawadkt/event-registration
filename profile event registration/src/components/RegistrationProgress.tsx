import { Check } from 'lucide-react';

interface ProgressStep {
  id: number;
  title: string;
  description: string;
}

interface RegistrationProgressProps {
  currentStep: number;
  steps: ProgressStep[];
}

export default function RegistrationProgress({ currentStep, steps }: RegistrationProgressProps) {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between relative">
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-slate-200">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-blue-700 transition-all duration-500"
            style={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
          />
        </div>

        {steps.map((step, index) => {
          const stepNumber = index + 1;
          const isCompleted = currentStep > stepNumber;
          const isCurrent = currentStep === stepNumber;

          return (
            <div key={step.id} className="flex flex-col items-center relative z-10 flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all duration-300 ${
                  isCompleted
                    ? 'bg-blue-600 text-white'
                    : isCurrent
                    ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                    : 'bg-white text-slate-400 border-2 border-slate-200'
                }`}
              >
                {isCompleted ? <Check className="w-5 h-5" /> : stepNumber}
              </div>
              <div className="mt-2 text-center hidden sm:block">
                <div
                  className={`text-xs font-semibold ${
                    isCurrent ? 'text-blue-700' : isCompleted ? 'text-blue-600' : 'text-slate-400'
                  }`}
                >
                  {step.title}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">{step.description}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 sm:hidden">
        <div className="text-center">
          <div className="text-sm font-semibold text-blue-700">
            {steps[currentStep - 1].title}
          </div>
          <div className="text-xs text-slate-500 mt-1">
            {steps[currentStep - 1].description}
          </div>
        </div>
      </div>
    </div>
  );
}
