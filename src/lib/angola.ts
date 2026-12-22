/**
 * Configuração local para Angola (pt-AO / AOA / Kz / NIF / IVA).
 * Fonte: Administração Geral Tributária (AGT), Código do IVA (Lei 14/23),
 * Decreto Presidencial 245/21 e Decreto Presidencial 71/25 (Regime Jurídico das Facturas).
 */

export const LOCALE = 'pt-AO'
export const COUNTRY_CODE = 'AO'
export const COUNTRY_NAME = 'Angola'
export const CURRENCY_CODE = 'AOA'
export const CURRENCY_SYMBOL = 'Kz'
export const CURRENCY_NAME = 'Kwanza'
export const DEFAULT_CURRENCY = 'AOA'
export const DEFAULT_TAX_RATE = 14

/** Taxas de IVA vigentes em Angola (CIVA art. 19.º) */
export const IVA_RATES = {
  GERAL: 14,
  SIMPLIFICADO: 7,
  HOTELARIA_RESTAURACAO: 7,
  BENS_ALIMENTARES: 5,
  CABINDA: 1,
} as const

export const IVA_REGIMES = [
  { value: 'exclusao', label: 'Exclusão (sem cobrança de IVA)', rate: 0 },
  { value: 'simplificado', label: 'Regime Simplificado (7%)', rate: 7 },
  { value: 'geral', label: 'Regime Geral (14%)', rate: 14 },
] as const

/** 18 províncias de Angola */
export const ANGOLA_PROVINCES = [
  'Bengo',
  'Benguela',
  'Bié',
  'Cabinda',
  'Cuando Cubango',
  'Cuanza Norte',
  'Cuanza Sul',
  'Cunene',
  'Huambo',
  'Huíla',
  'Luanda',
  'Lunda Norte',
  'Lunda Sul',
  'Malanje',
  'Moxico',
  'Namibe',
  'Uíge',
  'Zaire',
] as const

/** Siglas provinciais usadas no Bilhete de Identidade / NIF de pessoa singular */
export const PROVINCE_CODES: Record<string, string> = {
  BG: 'Bengo',
  BE: 'Benguela',
  BI: 'Bié',
  CA: 'Cabinda',
  CC: 'Cuando Cubango',
  CN: 'Cuanza Norte',
  CS: 'Cuanza Sul',
  CU: 'Cunene',
  HA: 'Huambo',
  HU: 'Huíla',
  LA: 'Luanda',
  LN: 'Lunda Norte',
  LS: 'Lunda Sul',
  MA: 'Malanje',
  MO: 'Moxico',
  NA: 'Namibe',
  UG: 'Uíge',
  ZA: 'Zaire',
}

const numberFormatter = new Intl.NumberFormat('pt-PT', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const integerFormatter = new Intl.NumberFormat('pt-PT', {
  maximumFractionDigits: 0,
})

export function formatNumber(value: number | string | null | undefined, decimals = 2): string {
  const n = Number(value ?? 0)
  if (!Number.isFinite(n)) return decimals === 0 ? '0' : '0,00'
  return new Intl.NumberFormat('pt-PT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n)
}

/** Formata valores em Kwanza: "Kz 125.400,00" */
export function formatKZ(
  value: number | string | null | undefined,
  options: { symbol?: boolean; decimals?: number } = {},
): string {
  const { symbol = true, decimals = 2 } = options
  const formatted = formatNumber(value, decimals)
  return symbol ? `${CURRENCY_SYMBOL} ${formatted}` : formatted
}

/** Alias compatível com helpers de moeda existentes */
export const formatCurrencyAOA = formatKZ

/**
 * Valor por extenso em português, exigido nas facturas angolanas
 * (Decreto Presidencial 71/25, art. 10.º n.º 1 d)).
 * Ex.: 125400.50 -> "cento e vinte e cinco mil, quatrocentos kwanza e cinquenta cêntimos"
 */
const UNIDADES = [
  'zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove',
  'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezasseis', 'dezassete',
  'dezoito', 'dezanove', 'vinte',
]
const DEZENAS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa']
const CENTENAS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos']

function belowHundred(n: number): string {
  if (n < 20) return UNIDADES[n]
  const tens = Math.floor(n / 10)
  const ones = n % 10
  if (ones === 0) return DEZENAS[tens]
  return `${DEZENAS[tens]} e ${UNIDADES[ones]}`
}

function belowThousand(n: number): string {
  if (n === 100) return 'cem'
  const hundreds = Math.floor(n / 100)
  const rest = n % 100
  const prefix = CENTENAS[hundreds]
  if (rest === 0) return prefix
  return `${prefix} e ${belowHundred(rest)}`
}

function integerToWords(n: number): string {
  if (n === 0) return 'zero'
  const parts: string[] = []
  const billions = Math.floor(n / 1_000_000_000)
  const millions = Math.floor((n % 1_000_000_000) / 1_000_000)
  const thousands = Math.floor((n % 1_000_000) / 1_000)
  const rest = n % 1_000

  if (billions > 0) parts.push(`${belowThousand(billions)} mil milhões`)
  if (millions > 0) parts.push(`${belowThousand(millions)} milh${millions === 1 ? 'ão' : 'ões'}`)
  if (thousands > 0) parts.push(`${belowThousand(thousands)} mil`)
  if (rest > 0) parts.push(belowThousand(rest))

  return parts.join(' e ')
}

export function amountToWordsKz(value: number | string | null | undefined): string {
  const n = Math.max(0, Number(value ?? 0))
  if (!Number.isFinite(n)) return 'zero kwanza'
  const kwanzas = Math.floor(n)
  const cents = Math.round((n - kwanzas) * 100)
  const words = `${integerToWords(kwanzas)} kwanza${kwanzas === 1 ? '' : 's'}`
  if (cents > 0) return `${words} e ${integerToWords(cents)} cêntimos`
  return words
}

/** Normaliza NIF removendo espaços, hífenes e pontos e passando a maiúsculas */
export function normalizeNif(input: string | null | undefined): string {
  return (input ?? '').replace(/[\s.\-]/g, '').toUpperCase()
}

/**
 * Valida o NIF angolano (sem dígito de controlo público, validação estrutural AGT):
 * - Pessoa colectiva / entidade: 10 dígitos (atribuídos pela AGT, habitualmente iniciados por 5)
 * - Pessoa singular cidadã: nº do BI com 14 caracteres (9 dígitos + 2 letras + 3 dígitos)
 * - Pessoa singular estrangeira: sequencial AGT (10 dígitos)
 */
export function isValidNif(input: string | null | undefined): boolean {
  const nif = normalizeNif(input)
  if (!nif || nif.length > 15) return false
  if (/^\d{10}$/.test(nif)) return true
  if (/^\d{9}[A-Z]{2}\d{3}$/.test(nif)) {
    const province = nif.slice(9, 11)
    return province in PROVINCE_CODES
  }
  return false
}

export function getNifType(input: string | null | undefined): 'empresa' | 'pessoa_singular' | null {
  const nif = normalizeNif(input)
  if (!isValidNif(nif)) return null
  return nif.length === 14 ? 'pessoa_singular' : 'empresa'
}

/** Telefone angolano: 9 dígitos (mobile 9xx ou fixo 2xx) */
export function isValidAngolanPhone(input: string | null | undefined): boolean {
  const phone = (input ?? '').replace(/[\s.\-()+]/g, '').replace(/^244/, '')
  return /^[29]\d{8}$/.test(phone)
}
