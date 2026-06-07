import axios from 'axios'
import { useEffect, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/context/AuthContext'
import { fetchFinanceHomeData, saveFinanceHomePreferences } from '@/lib/financeHome'
import type {
  FinanceHomeDataResponse,
  FinanceHomeLoadStatus,
  FinanceHomeSaveStatus,
  SaveFinanceHomePreferencesRequest,
} from '@/types/financeHome'

interface PreferencesFormState {
  fiscalYear: string
  highlightThreshold: string
}

function toErrorMessage(error: unknown, fallbackMessage: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? fallbackMessage
  }

  return fallbackMessage
}

function toDirectionStyle(direction: 'UP' | 'DOWN' | 'FLAT') {
  if (direction === 'UP') {
    return 'text-emerald-600 dark:text-emerald-400'
  }

  if (direction === 'DOWN') {
    return 'text-destructive'
  }

  return 'text-muted-foreground'
}

export default function FinanceHomePage() {
  const { state } = useAuth()
  const [data, setData] = useState<FinanceHomeDataResponse | null>(null)
  const [loadStatus, setLoadStatus] = useState<FinanceHomeLoadStatus>('idle')
  const [saveStatus, setSaveStatus] = useState<FinanceHomeSaveStatus>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [formValues, setFormValues] = useState<PreferencesFormState>({
    fiscalYear: String(new Date().getFullYear()),
    highlightThreshold: '5',
  })

  const requestedFiscalYear = useMemo(() => {
    const parsedValue = Number(formValues.fiscalYear)
    return Number.isFinite(parsedValue) ? parsedValue : new Date().getFullYear()
  }, [formValues.fiscalYear])

  const loadFinanceHome = async (fiscalYear: number) => {
    setLoadStatus('loading')
    setErrorMessage(null)

    try {
      const response = await fetchFinanceHomeData({ fiscalYear })
      setData(response)
      setFormValues({
        fiscalYear: String(response.preferences.fiscalYear),
        highlightThreshold: String(response.preferences.highlightThreshold),
      })
      setLoadStatus('success')
    } catch (error) {
      setLoadStatus('error')
      setErrorMessage(toErrorMessage(error, 'Failed to load finance home data.'))
    }
  }

  useEffect(() => {
    if (state.isLoading || !state.isAuthenticated) {
      return
    }

    void loadFinanceHome(requestedFiscalYear)
  }, [state.isLoading, state.isAuthenticated])

  const handleRefresh = async () => {
    await loadFinanceHome(requestedFiscalYear)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSuccessMessage(null)
    setErrorMessage(null)

    const fiscalYear = Number(formValues.fiscalYear)
    const highlightThreshold = Number(formValues.highlightThreshold)

    if (!Number.isInteger(fiscalYear) || fiscalYear < 2000 || fiscalYear > 3000) {
      setSaveStatus('error')
      setErrorMessage('Fiscal year must be an integer between 2000 and 3000.')
      return
    }

    if (!Number.isFinite(highlightThreshold) || highlightThreshold < 0) {
      setSaveStatus('error')
      setErrorMessage('Highlight threshold must be a non-negative number.')
      return
    }

    const payload: SaveFinanceHomePreferencesRequest = {
      fiscalYear,
      highlightThreshold,
    }

    setSaveStatus('saving')

    try {
      const response = await saveFinanceHomePreferences(payload)
      setSaveStatus('success')
      setSuccessMessage(response.message)

      // Refetch to keep the page in sync with server-side preference normalization.
      await loadFinanceHome(response.preferences.fiscalYear)
    } catch (error) {
      setSaveStatus('error')
      setErrorMessage(toErrorMessage(error, 'Failed to save finance home preferences.'))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Finance Home</h1>
          <p className="text-sm text-muted-foreground">
            Monitor finance signals and configure the home dashboard view.
          </p>
        </div>
        <Button type="button" variant="outline" onClick={() => void handleRefresh()} disabled={loadStatus === 'loading'}>
          {loadStatus === 'loading' ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {errorMessage ? (
        <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errorMessage}
        </p>
      ) : null}

      {successMessage ? (
        <p className="rounded-md border border-emerald-300/70 bg-emerald-50 px-3 py-2 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          {successMessage}
        </p>
      ) : null}

      <div className="grid gap-4 md:grid-cols-3">
        {loadStatus === 'loading' || loadStatus === 'idle' ? (
          <Card className="md:col-span-3">
            <CardContent className="py-6 text-sm text-muted-foreground">Loading finance summary...</CardContent>
          </Card>
        ) : null}

        {loadStatus === 'success' && data ? (
          data.summary.map((kpi) => (
            <Card key={kpi.code}>
              <CardHeader className="pb-2">
                <CardTitle className="text-base">{kpi.title}</CardTitle>
                <CardDescription>{kpi.code}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-1">
                <p className="text-2xl font-semibold">{kpi.value.toLocaleString()}</p>
                <p className={`text-sm font-medium ${toDirectionStyle(kpi.direction)}`}>
                  {kpi.direction} {kpi.deltaPercent.toFixed(2)}%
                </p>
              </CardContent>
            </Card>
          ))
        ) : null}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Dashboard Preferences</CardTitle>
          <CardDescription>Set the finance home defaults used by this view.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:max-w-xl" onSubmit={(event) => void handleSubmit(event)}>
            <div className="space-y-2">
              <Label htmlFor="finance-home-fiscal-year">Fiscal Year</Label>
              <Input
                id="finance-home-fiscal-year"
                type="number"
                min={2000}
                max={3000}
                value={formValues.fiscalYear}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    fiscalYear: event.target.value,
                  }))
                }
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="finance-home-threshold">Highlight Threshold (%)</Label>
              <Input
                id="finance-home-threshold"
                type="number"
                min={0}
                step="0.01"
                value={formValues.highlightThreshold}
                onChange={(event) =>
                  setFormValues((current) => ({
                    ...current,
                    highlightThreshold: event.target.value,
                  }))
                }
              />
            </div>

            <div className="flex items-center gap-2">
              <Button type="submit" disabled={saveStatus === 'saving'}>
                {saveStatus === 'saving' ? 'Saving...' : 'Save Preferences'}
              </Button>
              {data ? (
                <p className="text-xs text-muted-foreground">
                  Last generated: {new Date(data.generatedAt).toLocaleString()}
                </p>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
