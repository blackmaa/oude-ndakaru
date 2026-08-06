import { NextRequest, NextResponse } from 'next/server'
import { createWavePayment } from '@/lib/wave'

export async function POST(request: NextRequest) {
  try {
    // ✅ Lire et logger le body
    let body
    try {
      body = await request.json()
    } catch (parseError) {
      console.error('❌ Erreur parsing JSON:', parseError)
      return NextResponse.json({
        success: false,
        message: 'Données invalides',
        error: 'JSON mal formé',
      }, { status: 400 })
    }

    console.log('📥 Données reçues par /api/wave/initiate:', JSON.stringify(body, null, 2))
    console.log('🔧 Environnement Wave:', {
      env: process.env.WAVE_ENVIRONMENT,
      hasKey: !!process.env.WAVE_API_KEY,
      hasSecret: !!process.env.WAVE_API_SECRET,
      callbackUrl: process.env.WAVE_CALLBACK_URL,
    })

    const { orderNumber, amount, phone, customerName } = body

    // ✅ Valider chaque champ individuellement
    const errors = []
    if (!orderNumber) errors.push('orderNumber manquant')
    if (!amount) errors.push('amount manquant')
    if (!phone) errors.push('phone manquant')
    if (!customerName) errors.push('customerName manquant')
    
    if (errors.length > 0) {
      console.error('❌ Validation échouée:', errors)
      return NextResponse.json({
        success: false,
        message: 'Données incomplètes',
        errors: errors,
      }, { status: 400 })
    }

    // ✅ Valider le format du téléphone
    const cleanPhone = phone.replace(/[^0-9]/g, '')
    if (cleanPhone.length < 9 || cleanPhone.length > 10) {
      console.error('❌ Numéro invalide:', phone, '->', cleanPhone)
      return NextResponse.json({
        success: false,
        message: 'Numéro de téléphone invalide (9-10 chiffres requis)',
        received: phone,
      }, { status: 400 })
    }

    // ✅ Vérifier que les clés Wave sont présentes
    if (!process.env.WAVE_API_KEY || !process.env.WAVE_API_SECRET) {
      console.error('❌ Clés Wave manquantes')
      return NextResponse.json({
        success: false,
        message: 'Configuration Wave incomplète',
      }, { status: 500 })
    }

    // ✅ Créer le paiement Wave
    const result = await createWavePayment({
      amount: amount,
      phone: cleanPhone,
      reference: orderNumber,
      description: `Commande Oudé Ndakaru #${orderNumber} - ${customerName}`,
    })

    console.log('📤 Résultat Wave:', JSON.stringify(result, null, 2))

    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: result.error || 'Erreur lors de l\'initiation du paiement Wave',
        details: result.details || null,
      }, { status: 400 })
    }

    return NextResponse.json({
      success: true,
      transactionId: result.transactionId,
      paymentUrl: result.paymentUrl,
      message: 'Paiement Wave initié avec succès',
    })

  } catch (error) {
    console.error('❌ Erreur initiation Wave:', error)
    return NextResponse.json({
      success: false,
      message: 'Erreur lors de l\'initiation du paiement',
      error: error instanceof Error ? error.message : 'Erreur inconnue',
    }, { status: 500 })
  }
}