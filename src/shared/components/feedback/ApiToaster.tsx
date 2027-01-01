import toast, { Toaster, ToastBar } from 'react-hot-toast'
import { X } from 'lucide-react'
import { Button } from '../ui/button'

export function ApiToaster() {
  return <Toaster position="top-right" containerClassName="!z-[100]" toastOptions={{
    duration: 4000,
    error: { duration: 6000 },
    className: '!max-w-[calc(100vw-2rem)] !rounded-lg !border !border-border !bg-card !text-foreground !shadow-lg',
    ariaProps: { role: 'status', 'aria-live': 'polite' },
  }}>
    {notification => <ToastBar toast={notification}>
      {({ icon, message }) => <>{icon}{message}
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Dismiss notification" onClick={() => toast.dismiss(notification.id)}>
          <X aria-hidden="true" />
        </Button>
      </>}
    </ToastBar>}
  </Toaster>
}
