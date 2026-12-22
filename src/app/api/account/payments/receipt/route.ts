import { NextRequest, NextResponse } from 'next/server'
import { accountAuth as auth } from '@/lib/auth/account-auth'
import crypto from 'crypto'
import { logError } from '@/lib/ai/error-logger'
import { uploadToR2 } from '@/lib/files'

const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'application/pdf']
const MAX_SIZE = 5 * 1024 * 1024 // 5MB

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.accountId) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get('receipt') as File | null
    if (!file) {
      return NextResponse.json({ error: 'Nenhum ficheiro enviado' }, { status: 400 })
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Tipo inválido. Use PNG, JPEG, WebP ou PDF' }, { status: 400 })
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ error: 'Ficheiro demasiado grande. Máximo 5MB' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 16)
    const ext = (file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '')
    const r2Key = `payment-receipts/${session.user.accountId}/${Date.now()}-${hash}.${ext}`
    const receiptUrl = await uploadToR2(r2Key, buffer, file.type)

    return NextResponse.json({ receiptUrl })
  } catch (error) {
    logError('api/account/payments/receipt', error)
    return NextResponse.json({ error: 'Falha ao carregar o comprovativo' }, { status: 500 })
  }
}
