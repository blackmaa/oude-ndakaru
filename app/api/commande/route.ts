import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'

// Schéma de validation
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
    firstName: z.string().min(1, 'Le prénom est requis'),
    lastName: z.string().min(1, 'Le nom est requis'),
    email: z.string().email('Email invalide'),
    phone: z.string().min(1, 'Le téléphone est requis'),
    address: z.string().min(1, 'L\'adresse est requise'),
    city: z.string().min(1, 'La ville est requise'),
    deliveryInstructions: z.string().optional().default(''),
    wavePhone: z.string().optional().default(''),
  }),
  totalPrice: z.number().positive('Le prix total doit être positif'),
  paymentMethod: z.enum(['livraison', 'wave']),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('📦 Données reçues:', JSON.stringify(body, null, 2))

    // Validation
    let validatedData
    try {
      validatedData = orderSchema.parse(body)
    } catch (validationError) {
      if (validationError instanceof z.ZodError) {
        // ✅ Correction : utiliser issues au lieu de errors
        const errorMessages = validationError.issues.map(issue => 
          `${issue.path.join('.')}: ${issue.message}`
        ).join(', ')
        
        console.error('❌ Erreur de validation:', errorMessages)
        
        return NextResponse.json({
          success: false,
          message: 'Données invalides',
          errors: validationError.issues.map(issue => ({
            field: issue.path.join('.'),
            message: issue.message,
          })),
        }, { status: 400 })
      }
      throw validationError
    }

    // Génération numéro de commande
    const orderNumber = `OD-${Date.now()}-${Math.floor(Math.random() * 1000)}`

    // Préparer les données
    const orderData = {
      order_number: orderNumber,
      customer: {
        firstName: validatedData.customer.firstName,
        lastName: validatedData.customer.lastName,
        email: validatedData.customer.email,
        phone: validatedData.customer.phone,
        address: validatedData.customer.address,
        city: validatedData.customer.city,
        deliveryInstructions: validatedData.customer.deliveryInstructions || '',
        wavePhone: validatedData.customer.wavePhone || '',
      },
      items: validatedData.items.map(item => ({
        ...item,
        images: item.images || ['/images/placeholder.svg']
      })),
      total_price: validatedData.totalPrice,
      payment_method: validatedData.paymentMethod,
      status: validatedData.paymentMethod === 'wave' ? 'en_attente_paiement' : 'en_attente',
      payment_status: validatedData.paymentMethod === 'wave' ? 'en_attente' : 'non_applicable',
      delivery_notes: validatedData.customer.deliveryInstructions || '',
    }

    console.log('💾 Insertion Supabase:', JSON.stringify(orderData, null, 2))

    // Insérer dans Supabase
    const { data, error } = await supabase
      .from('commandes')
      .insert([orderData])
      .select()

    if (error) {
      console.error('❌ Erreur Supabase:', error)
      return NextResponse.json({
        success: false,
        message: 'Erreur lors de l\'enregistrement',
        error: error.message,
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      orderNumber: orderNumber,
      orderId: data?.[0]?.id,
      message: 'Commande enregistrée avec succès !',
    }, { status: 201 })

  } catch (error) {
    console.error('❌ Erreur générale:', error)
    return NextResponse.json({
      success: false,
      message: 'Une erreur est survenue',
      error: error instanceof Error ? error.message : 'Erreur inconnue',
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