import { NextResponse } from 'next/server'
import { accountAuth as auth } from '@/lib/auth/account-auth'
import { db } from '@/lib/db'
import { systemSettings } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { logError } from '@/lib/ai/error-logger'

const DEFAULT_BANK_DETAILS = {
  bankName: 'BFA - Banco de Fomento Angola',
  accountName: 'RetailSmart / Nexus',
  accountNumber: '5240713230132',
  iban: 'BFA000600005240713230132',
  bic: '005100002271454910116',
  referenceEntity: '00252',
  referenceNumber: '921193115',
  branchName: 'Luanda',
  notes:
    'Pode pagar por transferência (IBAN/BIC) ou por Referência (Entidade 00252, Referência 921193115). Após o pagamento, envie o comprovativo nesta página.',
}

export async function GET() {
  try {
    const session = await auth()
    if (!session?.user?.accountId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get bank details from system settings
    const setting = await db.query.systemSettings.findFirst({
      where: eq(systemSettings.key, 'bank_details'),
    })

    const stored = (setting?.value as Record<string, unknown> | null) || null
    return NextResponse.json({
      value: { ...DEFAULT_BANK_DETAILS, ...(stored || {}) },
    })
  } catch (error) {
    logError('api/account/bank-details', error)
    return NextResponse.json({ error: 'Failed to fetch bank details' }, { status: 500 })
  }
}
