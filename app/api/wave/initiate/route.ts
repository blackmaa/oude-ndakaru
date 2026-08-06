import { NextRequest, NextResponse } from 'next/server'
import { createWavePayment } from '@/lib/wave'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { orderNumber, amount, customerName } = body

    console.log('📥 Initiation Wave - Données:', { orderNumber, amount, customerName })

    if (!orderNumber || !amount) {
      return NextResponse.json({
        success: false,
        message: 'orderNumber et amount sont requis',
      }, { status: 400 })
    }

    const result = await createWavePayment({
      amount,
      reference: orderNumber,
      description: `Commande Oudé Ndakaru #${orderNumber}`,
    })

    if (!result.success) {
      return NextResponse.json({
        success: false,
        message: result.error || 'Erreur Wave',
      }, { status: 400 })
    }

    // paymentUrl = wave_launch_url : c'est vers cette URL qu'il faut rediriger le client
    return NextResponse.json({
      success: true,
      paymentUrl: result.paymentUrl,
      transactionId: result.transactionId,
      message: 'Paiement Wave initié',
    })

  } catch (error) {
    console.error('❌ Erreur:', error)
    return NextResponse.json({
      success: false,
      message: 'Erreur lors de l\'initiation',
    }, { status: 500 })
  }
}
