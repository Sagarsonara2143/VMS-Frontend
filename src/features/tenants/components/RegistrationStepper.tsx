import { Check } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

type RegistrationStepperProps = {
  labels: string[]
  currentStep: number
}

export function RegistrationStepper({ labels, currentStep }: RegistrationStepperProps) {
  return (
    <ol aria-label="Registration progress" className="m-0 flex list-none justify-between gap-2 p-0">
      {labels.map((label, index) => {
        const isCurrent = currentStep === index
        const isComplete = index < currentStep
        const isLast = index === labels.length - 1

        return (
          <li
            key={label}
            aria-current={isCurrent ? 'step' : undefined}
            className={cn(
              'relative flex flex-1 flex-col gap-2 text-xs font-medium text-muted-foreground sm:text-[0.8rem]',
              (isCurrent || isComplete) && 'text-primary',
              !isLast &&
                'after:absolute after:top-4 after:right-0.5 after:left-10 after:h-0.5 after:bg-border',
              !isLast && isComplete && 'after:bg-primary',
            )}
          >
            <span
              className={cn(
                'grid size-8 place-items-center rounded-full border border-border',
                isCurrent && 'border-primary bg-primary text-primary-foreground',
                isComplete && 'border-(--mint) bg-(--mint) text-[#0c4039]',
              )}
            >
              {isComplete ? <Check aria-hidden="true" className="size-4" /> : index + 1}
            </span>
            {label}
          </li>
        )
      })}
    </ol>
  )
}
