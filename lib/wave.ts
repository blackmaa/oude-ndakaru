import axios from 'axios'

interface WavePaymentRequest {
  amount: number
  phone: string
  reference: string
  description: string
}

interface WavePaymentResponse {
  success: boolean
  transactionId?: string
  paymentUrl?: string
  message?: string
  error?: string
}

// Configuration Wave
const WAVE_API_URL = process.env.WAVE_ENVIRONMENT === 'production'
  ? 'https://api.wave.com/v1'
  : 'https://sandbox-api.wave.com/v1'

const WAVE_API_KEY = process.env.WAVE_API_KEY
const WAVE_API_SECRET = process.env.WAVE_API_SECRET

/**
 * Créer un paiement Wave
 */
export async function createWavePayment(data: WavePaymentRequest): Promise<WavePaymentResponse> {
  try {
    // Validation
    if (!WAVE_API_KEY || !WAVE_API_SECRET) {
      throw new Error('Clés API Wave non configurées')
    }

    if (data.amount < 100) {
      throw new Error('Le montant minimum est de 100 FCFA')
    }

    if (!data.phone) {
      throw new Error('Le numéro de téléphone est requis')
    }

    // Préparer la requête
    const payload = {
      amount: data.amount,
      currency: 'XOF',
      phone: data.phone.replace(/[^0-9]/g, ''),
      reference: data.reference,
      description: data.description,
      callback_url: process.env.WAVE_CALLBACK_URL,
    }

    console.log('📤 Wave - Requête paiement:', payload)

    // Appel API Wave
    const response = await axios.post(
      `${WAVE_API_URL}/payments`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${WAVE_API_KEY}`,
          'X-API-Secret': WAVE_API_SECRET,
        },
        timeout: 30000,
      }
    )

    console.log('✅ Wave - Réponse:', response.data)

    return {
      success: true,
      transactionId: response.data.id,
      paymentUrl: response.data.payment_url,
      message: 'Paiement Wave initié avec succès',
    }

  } catch (error: any) {
    console.error('❌ Wave - Erreur:', error.response?.data || error.message)
    
    return {
      success: false,
      error: error.response?.data?.message || error.message || 'Erreur lors du paiement Wave',
    }
  }
}

/**
 * Vérifier le statut d'un paiement Wave
 */
export async function checkWavePaymentStatus(transactionId: string): Promise<{
  status: string
  paid: boolean
  amount: number
}> {
  try {
    const response = await axios.get(
      `${WAVE_API_URL}/payments/${transactionId}`,
      {
        headers: {
          'Authorization': `Bearer ${WAVE_API_KEY}`,
          'X-API-Secret': WAVE_API_SECRET,
        },
      }
    )

    return {
      status: response.data.status,
      paid: response.data.status === 'completed',
      amount: response.data.amount,
    }

  } catch (error: any) {
    console.error('❌ Wave - Erreur vérification:', error.response?.data || error.message)
    return {
      status: 'error',
      paid: false,
      amount: 0,
    }
  }
}