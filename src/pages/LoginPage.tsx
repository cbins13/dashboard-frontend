import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { AxiosError } from 'axios'
import { Eye, EyeOff } from 'lucide-react'
import sluPhoto from '@/assets/SLU_PHOTO.jpg'
import sluLogo from '@/assets/SLU-LOGO.png'

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
})

type LoginFormValues = z.infer<typeof loginSchema>

export default function LoginPage() {
  const { state, login } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  // Redirect already-authenticated users away from the login page
  useEffect(() => {
    if (!state.isLoading && state.isAuthenticated) {
      navigate('/dashboard', { replace: true })
    }
  }, [state.isLoading, state.isAuthenticated, navigate])

  const onSubmit = async (values: LoginFormValues) => {
    try {
      await login(values)
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>
      const message =
        axiosErr.response?.data?.message ?? 'Login failed. Please try again.'
      setError('root', { message })
    }
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4 bg-black/40 bg-blend-darken"
      style={{ backgroundImage: `url(${sluPhoto})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      <Card className="w-full max-w-lg backdrop-blur-sm">
        <div className="flex justify-center pt-6">
          <img src={sluLogo} alt="SLU Logo" className="h-60 w-auto" />
        </div>
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl text-center">Log In</CardTitle>
        </CardHeader>
        <CardContent>
          {state.sessionNotice ? (
            <div className="mb-4 space-y-2 rounded-md border border-amber-300/60 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              <p>{state.sessionNotice}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => globalThis.location.reload()}
              >
                Refresh page
              </Button>
            </div>
          ) : null}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                type="text"
                className="border-2"
                autoComplete="username"
                autoFocus
                aria-invalid={!!errors.username}
                {...register('username')}
              />
              {errors.username && (
                <p className="text-sm text-destructive">{errors.username.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="border-2 pr-10"
                  autoComplete="current-password"
                  aria-invalid={!!errors.password}
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute right-0 top-0 h-full px-3 text-muted-foreground hover:text-foreground"
                  onClick={() => setShowPassword((prev) => !prev)}
                  tabIndex={-1}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            {errors.root && (
              <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errors.root.message}
              </p>
            )}

            <Button type="submit" className="w-full py-[calc(theme(spacing.2)+1px)] transition-all duration-200 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
