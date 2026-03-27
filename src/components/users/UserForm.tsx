import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { CreateUserPayload, UpdateUserPayload, UserRecord } from '@/types/users'

const baseSchema = z.object({
  username: z.string().trim().min(1, 'Username is required').max(255),
  displayname: z.string().trim().min(1, 'Display name is required').max(255),
  userstatus: z.enum(['ACTIVE', 'INACTIVE']),
  archived: z.boolean(),
  password: z.string(),
})

const createSchema = baseSchema.extend({
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

const updateSchema = baseSchema.extend({
  password: z.string(),
})

type UserFormValues = z.infer<typeof baseSchema>

interface UserFormProps {
  mode: 'create' | 'edit'
  initialUser?: UserRecord | null
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload) => Promise<void>
  onCancel?: () => void
  isSubmitting: boolean
  errorMessage?: string | null
}

export default function UserForm({ mode, initialUser, onSubmit, onCancel, isSubmitting, errorMessage }: Readonly<UserFormProps>) {
  const form = useForm<UserFormValues>({
    resolver: zodResolver(mode === 'create' ? createSchema : updateSchema),
    defaultValues: {
      username: initialUser?.username ?? '',
      password: '',
      displayname: initialUser?.displayname ?? '',
      userstatus: initialUser?.userstatus ?? 'ACTIVE',
      archived: initialUser?.archived === 1,
    },
  })

  useEffect(() => {
    form.reset({
      username: initialUser?.username ?? '',
      password: '',
      displayname: initialUser?.displayname ?? '',
      userstatus: initialUser?.userstatus ?? 'ACTIVE',
      archived: initialUser?.archived === 1,
    })
  }, [form, initialUser])

  const handleSubmit = async (values: UserFormValues) => {
    if (mode === 'create') {
      await onSubmit({
        username: values.username,
        password: values.password,
        displayname: values.displayname,
        userstatus: values.userstatus,
        archived: values.archived ? 1 : 0,
      })
      return
    }

    const payload: UpdateUserPayload = {
      username: values.username,
      displayname: values.displayname,
      userstatus: values.userstatus,
      archived: values.archived ? 1 : 0,
    }

    if (values.password.trim()) {
      payload.password = values.password
    }

    await onSubmit(payload)
  }

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" {...form.register('username')} />
          {form.formState.errors.username && <p className="text-sm text-destructive">{form.formState.errors.username.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="displayname">Display Name</Label>
          <Input id="displayname" {...form.register('displayname')} />
          {form.formState.errors.displayname && <p className="text-sm text-destructive">{form.formState.errors.displayname.message}</p>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password">{mode === 'create' ? 'Password' : 'Password (optional)'}</Label>
          <Input id="password" type="password" {...form.register('password')} />
          {form.formState.errors.password && <p className="text-sm text-destructive">{form.formState.errors.password.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="userstatus">Status</Label>
          <select
            id="userstatus"
            className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-xs"
            {...form.register('userstatus')}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
          </select>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" {...form.register('archived')} />
        Archived
      </label>

      {errorMessage ? <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{errorMessage}</p> : null}

      <div className="flex gap-2">
        <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Saving...' : mode === 'create' ? 'Create User' : 'Save Changes'}</Button>
        {onCancel ? <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button> : null}
      </div>
    </form>
  )
}