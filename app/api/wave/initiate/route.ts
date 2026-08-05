import { NextRequest, NextResponse } from 'next/server'
import { createWavePayment } from '@/lib/wave'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { orderNumber, amount, phone, customerName } = body

    console.log('📤 Initiation Wave:', { orderNumber, amount, phone, customerName })

    // Valider les données
    if (!orderNumber || !amount || !phone) {
      return NextResponse.json({
        success: false,
        message: 'Données manquantes',
      }, { status: 400 })
    }

    // Créer le paiement Wave
    const result = await createWavePayment({
      amount: amount,
      phone: phone,
      reference: orderNumber,
      description: `Commande Oudé Ndakaru #${orderNumber} - ${customerName}`,
    })

    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: result.error || 'Erreur lors de l\'initiation du paiement Wave',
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
    }, { status: 500 })
  }
}