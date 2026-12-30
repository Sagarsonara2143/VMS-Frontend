import { useState } from 'react'
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { Alert, AlertDescription } from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { useLogin } from '../hooks/useLogin'

type LoginFormProps = {
  onForgotPassword?: () => void
  onRegister?: () => void
}

export function LoginForm({ onForgotPassword, onRegister }: LoginFormProps) {
  const { handleSubmit, errors, errorMessage, isBusy } = useLogin()
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="space-y-6">
      <form method="post" onSubmit={handleSubmit} className="space-y-5">
        <fieldset disabled={isBusy} className="m-0 grid min-w-0 gap-5 border-0 p-0">
          <div className="grid min-w-0 gap-2">
            <Label htmlFor="email" className="text-sm font-semibold text-foreground">
              Email address
            </Label>
            <div className="relative flex items-center">
              <Mail
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
              />
              <Input
                id="email"
                name="email"
                type="email"
                maxLength={254}
                placeholder="you@company.com"
                autoComplete="username"
                required
                aria-invalid={errors.email ? true : undefined}
                aria-describedby={errors.email ? 'email-error' : undefined}
                className="h-12 rounded-lg border-border bg-background pr-3.5 pl-10 text-base shadow-xs md:text-base"
              />
            </div>
            {errors.email && (
              <small id="email-error" className="text-xs font-medium text-destructive">
                {errors.email}
              </small>
            )}
          </div>

          <div className="grid min-w-0 gap-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <Label htmlFor="password" className="text-sm font-semibold text-foreground">
                Password
              </Label>
              {onForgotPassword && (
                <button
                  type="button"
                  onClick={onForgotPassword}
                  className="text-xs font-semibold text-primary underline-offset-4 hover:underline focus-visible:underline"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative flex items-center">
              <Lock
                aria-hidden="true"
                className="pointer-events-none absolute left-3.5 size-4 text-muted-foreground"
              />
              <Input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                aria-invalid={errors.password ? true : undefined}
                aria-describedby={errors.password ? 'password-error' : undefined}
                className="h-12 rounded-lg border-border bg-background pr-12 pl-10 text-base shadow-xs md:text-base"
              />
              <button
                type="button"
                disabled={isBusy}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-controls="password"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-1 grid size-10 place-items-center rounded-md text-muted-foreground transition-colors hover:text-primary disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" className="size-4" />
                ) : (
                  <Eye aria-hidden="true" className="size-4" />
                )}
              </button>
            </div>
            {errors.password && (
              <small id="password-error" className="text-xs font-medium text-destructive">
                {errors.password}
              </small>
            )}
          </div>

          <Label className="flex cursor-pointer items-center gap-2.5 text-sm font-normal text-muted-foreground">
            <Checkbox name="enroll" />
            <span>Set up my authenticator for the first time</span>
          </Label>

          <Button
            type="submit"
            disabled={isBusy}
            className="h-12 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary/90"
          >
            {isBusy ? 'Please wait…' : 'Sign in'}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </fieldset>
      </form>

      {errorMessage && (
        <Alert variant="destructive" className="border-destructive/20 bg-(--alert-bg)">
          <AlertCircle aria-hidden="true" className="size-4" />
          <AlertDescription>{errorMessage}</AlertDescription>
        </Alert>
      )}

      {onRegister && (
        <div className="flex flex-wrap items-center justify-center gap-1.5 border-t border-border pt-4 text-sm text-muted-foreground">
          <span>New to VMS?</span>
          <button
            type="button"
            disabled={isBusy}
            onClick={onRegister}
            className="font-semibold text-primary underline-offset-4 hover:underline disabled:opacity-50"
          >
            Register your company
          </button>
        </div>
      )}
    </div>
  )
}
