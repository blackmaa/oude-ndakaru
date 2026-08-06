import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { supabase } from '@/lib/supabase'

// ✅ Schéma ultra simplifié - seulement l'essentiel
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
    firstName: z.string().min(1, 'Prénom requis'),
    lastName: z.string().min(1, 'Nom requis'),
    email: z.string().email('Email invalide'),
    phone: z.string().min(8, 'Téléphone requis'), // ✅ Téléphone du client
    address: z.string().min(1, 'Adresse requise'),
    city: z.string().min(1, 'Ville requise'),
    wavePhone: z.string().min(9, 'Numéro Wave requis'), // ✅ Numéro Wave
  }),
  totalPrice: z.number(),
  paymentMethod: z.enum(['wave']), // ✅ Uniquement Wave
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('📦 Commande reçue:', body)

    // Validation
    const validatedData = orderSchema.parse(body)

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
        wavePhone: validatedData.customer.wavePhone,
      },
      items: validatedData.items.map(item => ({
        ...item,
        images: item.images || ['/images/placeholder.svg']
      })),
      total_price: validatedData.totalPrice,
      payment_method: 'wave',
      status: 'en_attente_paiement',
      payment_status: 'en_attente',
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
        message: 'Erreur lors de l\'enregistrement',
      }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      orderNumber: orderNumber,
      orderId: data?.[0]?.id,
    })

  } catch (error) {
    console.error('❌ Erreur:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        success: false,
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