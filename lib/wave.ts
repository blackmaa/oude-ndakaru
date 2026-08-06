import axios from 'axios'

const WAVE_API_URL = 'https://api.wave.com/v1/checkout/sessions'
const WAVE_API_KEY = process.env.WAVE_API_KEY // Bearer token, ex: wave_sn_prod_...
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://oudendakarou.com'

interface CreateWavePaymentParams {
  amount: number
  reference: string
  description: string
}

interface WavePaymentResult {
  success: boolean
  paymentUrl?: string
  transactionId?: string
  error?: string
}

export async function createWavePayment(
  params: CreateWavePaymentParams
): Promise<WavePaymentResult> {
  const { amount, reference, description } = params

  const payload = {
    amount: String(amount), // Wave attend l'amount en string
    currency: 'XOF',
    client_reference: reference,
    error_url: `${SITE_URL}/paiement-echec?ref=${reference}`,
    success_url: `${SITE_URL}/paiement-succes?ref=${reference}`,
  }

  console.log('📤 Wave - URL:', WAVE_API_URL)
  console.log('📤 Wave - Payload:', JSON.stringify(payload, null, 2))

  try {
    const response = await axios.post(WAVE_API_URL, payload, {
      headers: {
        'Authorization': `Bearer ${WAVE_API_KEY}`,
        'Content-Type': 'application/json',
      },
    })

    const data = response.data

    console.log('✅ Wave - Session créée:', data.id)

    return {
      success: true,
      paymentUrl: data.wave_launch_url,
      transactionId: data.id,
    }
  } catch (error: any) {
    console.error('❌ Wave - Erreur détaillée:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    })

    return {
      success: false,
      error: error.response?.data?.message || error.message,
    }
  }
}
