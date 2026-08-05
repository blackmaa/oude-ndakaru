import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'

// Schéma de validation - Version simplifiée pour le build
const orderSchema = z.object({
  items: z.array(z.object({
    id: z.string(),
    name: z.string(),
    price: z.number(),
    quantity: z.number(),
    selectedSize: z.string(),
    images: z.array(z.string()).optional(),
  })),
  customer: z.object({
    firstName: z.string().min(2, 'Le prénom est requis'),
    lastName: z.string().min(2, 'Le nom est requis'),
    email: z.string().email('Email invalide'),
    phone: z.string().min(8, 'Le téléphone est requis'),
    address: z.string().min(5, 'L\'adresse est requise'),
    city: z.string().min(2, 'La ville est requise'),
    deliveryInstructions: z.string().optional(),
    wavePhone: z.string().optional(),
  }),
  totalPrice: z.number().positive('Le prix total doit être positif'),
  paymentMethod: z.enum(['livraison', 'wave']),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validation
    const validatedData = orderSchema.parse(body)

    // Génération numéro de commande
    const orderNumber = `OD-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    // Préparer les données
    const orderData = {
      order_number: orderNumber,
      customer: validatedData.customer,
      items: validatedData.items.map(item => ({
        ...item,
        images: item.images || ['/images/placeholder.svg']
      })),
      total_price: validatedData.totalPrice,
      payment_method: validatedData.paymentMethod,
      status: validatedData.paymentMethod === 'wave' ? 'en_attente_paiement' : 'en_attente',
      payment_status: validatedData.paymentMethod === 'wave' ? 'en_attente' : 'non_applicable',
      delivery_notes: validatedData.customer.deliveryInstructions || null,
    }

    // Insérer dans Supabase
    const { data, error } = await supabase
      .from('commandes')
      .insert([orderData])
      .select()

    if (error) {
      console.error('❌ Erreur Supabase:', error)
      return NextResponse.json({
        success: false,
        message: 'Erreur lors de l\'enregistrement de la commande',
      }, { status: 500 })
    }

    // ✅ Envoi des emails (optionnel, en arrière-plan)
    try {
      // Importer dynamiquement pour éviter les erreurs de build
      const { sendOrderConfirmation, sendAdminNotification } = await import('@/lib/email')
      
      const emailData = {
        orderNumber,
        customer: validatedData.customer,
        items: validatedData.items,
        totalPrice: validatedData.totalPrice,
        paymentMethod: validatedData.paymentMethod,
      }

      // Envoyer sans bloquer
      Promise.all([
        sendOrderConfirmation(emailData).catch(err => console.error('❌ Email client:', err)),
        sendAdminNotification(emailData).catch(err => console.error('❌ Email admin:', err))
      ])
    } catch (emailError) {
      console.log('ℹ️ Emails non configurés (build)')
    }

    return NextResponse.json({
      success: true,
      orderNumber: orderNumber,
      orderId: data?.[0]?.id,
      message: 'Commande enregistrée avec succès !',
    }, { status: 201 })

  } catch (error) {
    console.error('❌ Erreur:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
        message: 'Données invalides',
        errors: error.issues.map(e => ({
          field: e.path.join('.'),
          message: e.message,
        })),
      }, { status: 400 })
    }
    
    return NextResponse.json({
      success: false,
      message: 'Une erreur est survenue',
    }, { status: 500 })
  }
}

// GET - Récupérer les commandes (admin)
export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization')

  if (authHeader !== `Bearer ${process.env.ADMIN_API_KEY}`) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  try {
    const { data, error } = await supabase
      .from('commandes')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json(data || [])
  } catch (error) {
    console.error('❌ Erreur:', error)
    return NextResponse.json({ error: 'Erreur lors du chargement' }, { status: 500 })
  }
}