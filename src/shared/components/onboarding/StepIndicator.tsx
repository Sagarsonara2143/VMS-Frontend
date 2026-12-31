import { Check } from 'lucide-react'
import { cn } from '@/shared/utils/cn'

type StepIndicatorProps = {
  labels: string[]
  currentStep: number
}

export function StepIndicator({ labels, currentStep }: StepIndicatorProps) {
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
              'relative flex min-w-0 flex-col gap-2 text-xs font-medium text-muted-foreground sm:text-[0.8rem]',
              isLast ? 'shrink-0 items-center' : 'flex-1',
              (isCurrent || isComplete) && 'text-primary',
              !isLast &&
                'after:absolute after:top-4 after:right-2 after:left-16 after:h-0.5 after:bg-border',
              !isLast && isComplete && 'after:bg-primary',
            )}
          >
            <div className="relative z-10 flex w-14 flex-col items-center gap-2 text-center">
            <span
              className={cn(
                'grid size-8 place-items-center rounded-full border border-border',
                isCurrent && 'border-primary bg-primary text-primary-foreground',
                isComplete && 'border-(--mint) bg-(--mint) text-sidebar-primary-foreground',
              )}
            >
              {isComplete ? <Check aria-hidden="true" className="size-4" /> : index + 1}
            </span>
            <span>{label}</span>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
