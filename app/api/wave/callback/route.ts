import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('📥 Webhook Wave reçu:', JSON.stringify(body, null, 2))

    const { id: transactionId, status, reference: orderNumber, amount } = body

    // Si paiement confirmé
    if (status === 'completed' || status === 'success') {
      const { data, error } = await supabase
        .from('commandes')
        .update({ 
          payment_status: 'paye',
          status: 'confirmee',
          transaction_id: transactionId,
        })
        .eq('order_number', orderNumber)
        .select()

      if (error) {
        console.error('❌ Erreur mise à jour:', error)
        return NextResponse.json({ success: false, error: error.message }, { status: 500 })
      }

      console.log(`✅ Commande #${orderNumber} payée avec succès`)

      // Envoyer un email de confirmation
      try {
        const { sendOrderConfirmation } = await import('@/lib/email')
        if (data && data[0]) {
          const order = data[0]
          await sendOrderConfirmation({
            orderNumber: order.order_number,
            customer: order.customer,
            items: order.items,
            totalPrice: order.total_price,
            paymentMethod: 'wave',
          })
        }
      } catch (emailError) {
        console.error('❌ Erreur email:', emailError)
      }

      return NextResponse.json({ success: true, message: 'Commande mise à jour' })
    }

    // Si paiement échoué
    if (status === 'failed' || status === 'cancelled') {
      const { error } = await supabase
        .from('commandes')
        .update({ 
          payment_status: 'echoue',
          status: 'annulee',
        })
        .eq('order_number', orderNumber)

      if (error) {
        console.error('❌ Erreur mise à jour:', error)
      }

      console.log(`❌ Paiement échoué pour #${orderNumber}`)
    }

    return NextResponse.json({ success: true, message: 'Webhook reçu' })

  } catch (error) {
    console.error('❌ Erreur webhook Wave:', error)
    return NextResponse.json({ success: false, error: 'Erreur interne' }, { status: 500 })
  }
}