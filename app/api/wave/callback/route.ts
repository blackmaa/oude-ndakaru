import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('📥 Wave Callback reçu:', body)

    const { transaction_id, status, reference, amount } = body

    // Vérifier que le paiement est confirmé
    if (status !== 'completed') {
      console.log('⚠️ Paiement Wave non complété:', status)
      return NextResponse.json({ success: true, message: 'Paiement en attente' })
    }

    // Mettre à jour le statut de la commande
    const { error } = await supabase
      .from('commandes')
      .update({ 
        payment_status: 'paye',
        status: 'confirmee',
        transaction_id: transaction_id,
      })
      .eq('order_number', reference)

    if (error) {
      console.error('❌ Erreur mise à jour commande:', error)
      return NextResponse.json({ success: false, error: error.message }, { status: 500 })
    }

    console.log('✅ Commande #' + reference + ' mise à jour avec succès')

    return NextResponse.json({ success: true })

  } catch (error) {
    console.error('❌ Erreur callback Wave:', error)
    return NextResponse.json({ success: false, error: 'Erreur' }, { status: 500 })
  }
}