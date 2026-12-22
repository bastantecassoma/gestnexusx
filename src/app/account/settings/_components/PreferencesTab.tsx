'use client'

import { useState } from 'react'
import { Palette, Sun, Moon, Monitor, Globe, Calendar, Loader2, Check } from 'lucide-react'
import { useTheme } from '@/components/providers/ThemeProvider'
import { toast } from '@/components/ui/toast'

const TIMEZONES = [
  { value: 'Africa/Luanda', label: 'Luanda, Angola (WAT)' },
  { value: 'UTC', label: 'UTC' },
  { value: 'Europe/Lisbon', label: 'Lisboa (Portugal)' },
  { value: 'Africa/Maputo', label: 'Maputo (Moçambique)' },
  { value: 'Africa/Sao_Tome', label: 'São Tomé e Príncipe' },
  { value: 'Atlantic/Cape_Verde', label: 'Cabo Verde' },
  { value: 'Europe/London', label: 'Londres (Reino Unido)' },
  { value: 'America/Sao_Paulo', label: 'São Paulo (Brasil)' },
  { value: 'Africa/Johannesburg', label: 'Joanesburgo (África do Sul)' },
  { value: 'America/New_York', label: 'Nova Iorque (EUA)' },
]

const LANGUAGES = [
  { value: 'pt', label: 'Português (Angola)' },
  { value: 'en', label: 'English' },
]

const DATE_FORMATS = [
  { value: 'DD/MM/YYYY', label: 'DD/MM/AAAA (31/12/2026)' },
  { value: 'DD-MM-YYYY', label: 'DD-MM-AAAA (31-12-2026)' },
  { value: 'YYYY-MM-DD', label: 'AAAA-MM-DD (2026-12-31)' },
  { value: 'DD.MM.YYYY', label: 'DD.MM.AAAA (31.12.2026)' },
]

const CURRENCIES = [
  { value: 'AOA', label: 'Kwanza angolano (Kz)' },
  { value: 'USD', label: 'Dólar americano ($)' },
  { value: 'EUR', label: 'Euro (€)' },
  { value: 'ZAR', label: 'Rand sul-africano (R)' },
  { value: 'BRL', label: 'Real brasileiro (R$)' },
  { value: 'GBP', label: 'Libra esterlina (£)' },
]

interface PreferencesTabProps {
  preferences: { language: string; timezone: string; dateFormat: string; currency: string }
  onPreferencesChange: (p: { language: string; timezone: string; dateFormat: string; currency: string }) => void
}

export function PreferencesTab({ preferences, onPreferencesChange }: PreferencesTabProps) {
  const { theme, setTheme } = useTheme()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch('/api/account/preferences', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(preferences),
      })

      if (res.ok) {
        setSaved(true)
        toast.success('Preferências guardadas')
        setTimeout(() => setSaved(false), 2000)
      } else {
        const data = await res.json()
        toast.error(data.error || 'Falha ao guardar preferências')
      }
    } catch {
      toast.error('Falha ao guardar preferências')
    } finally {
      setSaving(false)
    }
  }

  const themeOptions = [
    { id: 'light', label: 'Claro', icon: Sun },
    { id: 'dark', label: 'Escuro', icon: Moon },
    { id: 'system', label: 'Sistema', icon: Monitor },
  ] as const

  const selectFields = [
    { label: 'Idioma', icon: Globe, value: preferences.language, key: 'language', options: LANGUAGES },
    { label: 'Fuso horário', value: preferences.timezone, key: 'timezone', options: TIMEZONES },
    { label: 'Formato de data', icon: Calendar, value: preferences.dateFormat, key: 'dateFormat', options: DATE_FORMATS },
    { label: 'Moeda', value: preferences.currency, key: 'currency', options: CURRENCIES, hint: 'Esta moeda é usada para apresentar preços de subscrição e saldo da carteira (padrão: Kwanza - AOA).' },
  ]

  return (
    <div>
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center gap-3">
        <div className="w-10 h-10 bg-cyan-100 dark:bg-cyan-900/30 rounded-md flex items-center justify-center">
          <Palette className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Preferências de apresentação</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Personalize a sua experiência</p>
        </div>
      </div>
      <div className="p-6 space-y-6 max-w-lg">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Tema</label>
          <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Tema">
            {themeOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={theme === opt.id}
                onClick={() => setTheme(opt.id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-md border-2 transition-all ${
                  theme === opt.id
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <opt.icon className={`w-6 h-6 ${theme === opt.id ? 'text-blue-600' : 'text-gray-500 dark:text-gray-400'}`} />
                <span className={`text-sm font-medium ${theme === opt.id ? 'text-blue-600' : 'text-gray-700 dark:text-gray-300'}`}>
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {selectFields.map((field) => (
          <div key={field.key}>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              {field.icon ? (
                <span className="flex items-center gap-2">
                  <field.icon className="w-4 h-4" />
                  {field.label}
                </span>
              ) : (
                field.label
              )}
            </label>
            <select
              value={field.value}
              onChange={(e) => onPreferencesChange({ ...preferences, [field.key]: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              {field.options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            {field.hint && (
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">{field.hint}</p>
            )}
          </div>
        ))}

        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 dark:bg-gray-700 text-white rounded-md hover:bg-gray-800 dark:hover:bg-gray-600 disabled:opacity-50 font-medium transition-colors"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : saved ? <Check className="w-4 h-4" /> : null}
          {saved ? 'Guardado' : 'Guardar preferências'}
        </button>
      </div>
    </div>
  )
}
