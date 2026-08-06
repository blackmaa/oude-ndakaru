import axios from 'axios'

const WAVE_API_URL = process.env.WAVE_ENVIRONMENT === 'production'
  ? 'https://api.wave.com/v1'
  : 'https://sandbox-api.wave.com/v1'

export async function createWavePayment(data: any) {
  try {
    console.log('📤 Wave - Appel API:', {
      url: `${WAVE_API_URL}/payments`,
      environment: process.env.WAVE_ENVIRONMENT,
      hasKey: !!process.env.WAVE_API_KEY,
      hasSecret: !!process.env.WAVE_API_SECRET,
    })

    // ✅ Nettoyer le téléphone
    const cleanPhone = data.phone.replace(/[^0-9]/g, '')
    
    const payload = {
      amount: data.amount,
      currency: 'XOF',
      phone: cleanPhone,
      reference: data.reference,
      description: data.description,
      callback_url: process.env.WAVE_CALLBACK_URL || 'https://oudendakarou.com/api/wave/callback',
    }

    console.log('📤 Wave - Payload:', JSON.stringify(payload, null, 2))

    const response = await axios.post(
      `${WAVE_API_URL}/payments`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.WAVE_API_KEY}`,
          'X-API-Secret': process.env.WAVE_API_SECRET,
        },
        timeout: 30000,
      }
    )

    console.log('✅ Wave - Réponse:', JSON.stringify(response.data, null, 2))

    return {
      success: true,
      transactionId: response.data.id,
      paymentUrl: response.data.payment_url,
      message: 'Paiement Wave initié',
    }

  } catch (error: any) {
    console.error('❌ Wave - Erreur détaillée:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      config: {
        url: error.config?.url,
        method: error.config?.method,
        headers: error.config?.headers,
      },
    })

    // ✅ Extraire le message d'erreur de Wave
    let errorMessage = error.message
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message
    } else if (error.response?.data?.error) {
      errorMessage = error.response.data.error
    }

    return {
      success: false,
      error: errorMessage,
      details: error.response?.data || null,
    }
  }
}