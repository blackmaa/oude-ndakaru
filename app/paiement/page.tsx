'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useCart } from '@/context/cart-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Check, Loader2, AlertCircle, ShoppingBag, Smartphone } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'
import { toast } from 'sonner'

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const [step, setStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderNumber, setOrderNumber] = useState('')
  const [wavePaymentUrl, setWavePaymentUrl] = useState('')
  const [wavePhone, setWavePhone] = useState('')
  const [isRedirecting, setIsRedirecting] = useState(false)

  useEffect(() => {
    if (wavePaymentUrl && !isRedirecting) {
      setIsRedirecting(true)
      window.location.href = wavePaymentUrl
    }
  }, [wavePaymentUrl])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (items.length === 0) {
        toast.error('Votre panier est vide')
        setIsLoading(false)
        return
      }

      const cleanPhone = wavePhone.replace(/[^0-9]/g, '')
      if (cleanPhone.length < 9) {
        toast.error('Numéro Wave invalide (9 chiffres minimum)')
        setIsLoading(false)
        return
      }

      const orderData = {
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          selectedSize: item.selectedSize,
          images:  [],
        })),
        customer: {
          firstName: 'Client',
          lastName: 'Wave',
          email: 'client@wave.com',
          phone: cleanPhone,
          address: 'Dakar',
          city: 'Dakar',
          wavePhone: cleanPhone,
        },
        totalPrice: totalPrice,
        paymentMethod: 'wave',
      }

      console.log('📤 Envoi de la commande:', orderData)

      const response = await fetch('/api/commande', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      })

      let data
      const responseText = await response.text()
      
      if (!responseText) {
        throw new Error('La réponse du serveur est vide')
      }

      try {
        data = JSON.parse(responseText)
      } catch (parseError) {
        console.error('❌ Erreur parsing JSON:', responseText)
        throw new Error('Erreur de communication avec le serveur')
      }

      if (!response.ok) {
        const errorMsg = data.errors?.map((e: any) => e.message).join(', ') || data.message
        throw new Error(errorMsg)
      }

      setOrderNumber(data.orderNumber)

      try {
        const waveResponse = await fetch('/api/wave/initiate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            orderNumber: data.orderNumber,
            amount: totalPrice,
            phone: cleanPhone,
            customerName: 'Client Wave',
          }),
        })

        const waveData = await waveResponse.json()

        if (!waveResponse.ok) {
          throw new Error(waveData.message || 'Erreur lors de l\'initiation du paiement Wave')
        }

        if (waveData.paymentUrl) {
          setWavePaymentUrl(waveData.paymentUrl)
          toast.info('💳 Redirection vers Wave...', {
            duration: 3000,
          })
        } else {
          throw new Error('URL de paiement Wave non reçue')
        }
      } catch (waveError) {
        console.error('❌ Erreur Wave:', waveError)
        toast.error('❌ Erreur paiement Wave', {
          description: 'Impossible d\'initier le paiement. Veuillez réessayer.',
        })
        setIsLoading(false)
        return
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Une erreur est survenue'
      setError(errorMessage)
      console.error('❌ Erreur:', err)
      
      toast.error('❌ Erreur', {
        description: errorMessage,
        duration: 5000,
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (items.length === 0 && step === 1) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-20 h-20 bg-beige-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-display mb-2">Votre panier est vide</h2>
        <p className="text-muted-foreground mb-8">
          Ajoutez des articles avant de passer commande.
        </p>
        <Link href="/boutique">
          <Button className="bg-gold-500 hover:bg-gold-600 text-white">
            Explorer la collection
          </Button>
        </Link>
      </div>
    )
  }

  if (step === 2) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-6"
        >
          <Check className="w-10 h-10 text-green-600" />
        </motion.div>
        <h2 className="text-2xl font-display mb-2">Commande confirmée !</h2>
        <p className="text-muted-foreground text-center max-w-md mb-2">
          Votre commande a été enregistrée. Vous allez être redirigé vers Wave pour finaliser le paiement.
        </p>
        {orderNumber && (
          <p className="text-sm text-muted-foreground mb-6">
            Numéro de commande : <span className="font-mono font-medium">{orderNumber}</span>
          </p>
        )}
        <Button 
          onClick={() => window.open(wavePaymentUrl, '_blank')}
          className="bg-[#4A90D9] hover:bg-[#4A90D9]/90 text-white mb-4"
        >
          <Image
            src="/images/wave-logo.png"
            alt="Wave"
            width={18}
            height={18}
            className="mr-2"
          />
          Finaliser le paiement Wave
        </Button>
        <Link href="/">
          <Button className="bg-gold-500 hover:bg-gold-600 text-white">
            Retour à l'accueil
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-beige-50 to-white">
      <div className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto">
          {/* Entête */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <Image
                src="/images/wave-logo.png"
                alt="Wave"
                width={72}
                height={72}
                priority
              />
            </div>
            <h1 className="font-display text-3xl">Paiement Wave</h1>
            <p className="text-muted-foreground mt-2">
              Payez en toute sécurité avec Wave
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* ✅ UNIQUEMENT le numéro de téléphone */}
              <div>
                <Label htmlFor="wavePhone" className="text-sm font-medium">
                  Numéro Wave
                </Label>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center gap-1 px-3 py-2.5 bg-beige-50 rounded-l-xl border border-r-0">
                    <Smartphone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">+221</span>
                  </div>
                  <Input
                    id="wavePhone"
                    type="tel"
                    value={wavePhone}
                    onChange={(e) => setWavePhone(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="77 123 45 67"
                    className="rounded-l-none rounded-xl flex-1 h-12"
                    required
                    autoFocus
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Vous recevrez une notification Wave pour confirmer le paiement
                </p>
              </div>

              {error && (
                <div className="bg-red-50 text-red-500 p-3 rounded-xl text-sm border border-red-200">
                  {error}
                </div>
              )}

              {/* Résumé rapide */}
              <div className="bg-beige-50 rounded-xl p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Articles</span>
                  <span className="font-medium">{items.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Livraison</span>
                  <span className="text-green-600 font-medium">Gratuite</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-gold-500 text-lg">{totalPrice.toLocaleString()} FCFA</span>
                </div>
              </div>

              <Button 
                type="submit" 
                disabled={isLoading || isRedirecting}
                className="w-full bg-gold-500 hover:bg-gold-600 text-white rounded-xl py-6 text-base"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Traitement en cours...
                  </>
                ) : isRedirecting ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Redirection vers Wave...
                  </>
                ) : (
                  <>
                    <Image
                      src="/images/wave-logo.png"
                      alt="Wave"
                      width={20}
                      height={20}
                      className="mr-2"
                    />
                    Payer {totalPrice.toLocaleString()} FCFA
                  </>
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Paiement sécurisé par Wave • 100% fiable
              </p>
            </form>
          </div>

          {/* Bouton retour */}
          <div className="text-center mt-6">
            <Link href="/panier" className="text-sm text-muted-foreground hover:text-gold-500 transition-colors">
              ← Retour au panier
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}