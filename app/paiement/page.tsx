'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useCart } from '@/context/cart-context'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Truck, Smartphone, Check, Loader2, AlertCircle, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart()
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [paymentMethod, setPaymentMethod] = useState('livraison')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderNumber, setOrderNumber] = useState('')
  const [wavePaymentUrl, setWavePaymentUrl] = useState('')
  const [wavePhone, setWavePhone] = useState('')
  const [showWaveInput, setShowWaveInput] = useState(false)
  const [isRedirecting, setIsRedirecting] = useState(false)
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    deliveryInstructions: ''
  })

  // ✅ Redirection automatique vers Wave quand l'URL est disponible
  useEffect(() => {
    if (wavePaymentUrl && !isRedirecting) {
      setIsRedirecting(true)
      // Rediriger vers Wave
      window.location.href = wavePaymentUrl
    }
  }, [wavePaymentUrl])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handlePaymentMethodChange = (value: string) => {
    setPaymentMethod(value)
    if (value === 'wave') {
      setShowWaveInput(true)
    } else {
      setShowWaveInput(false)
      setWavePhone('')
    }
  }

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

      const requiredFields = ['firstName', 'lastName', 'email', 'phone', 'address', 'city']
      const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData]?.trim())
      
      if (missingFields.length > 0) {
        toast.error(`Veuillez remplir : ${missingFields.join(', ')}`)
        setIsLoading(false)
        return
      }

      if (paymentMethod === 'wave' && !wavePhone.trim()) {
        toast.error('Veuillez entrer votre numéro Wave')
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
          images: item.images || ['/images/placeholder.svg'],
        })),
        customer: {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          address: formData.address.trim(),
          city: formData.city.trim(),
          deliveryInstructions: formData.deliveryInstructions?.trim() || '',
          wavePhone: wavePhone?.trim() || '',
        },
        totalPrice: totalPrice,
        paymentMethod: paymentMethod,
      }

      console.log('📤 Envoi de la commande:', orderData)

      // 1. Enregistrer la commande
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

      // 2. Si paiement Wave, initier le paiement et rediriger
      if (paymentMethod === 'wave') {
        try {
          const waveResponse = await fetch('/api/wave/initiate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              orderNumber: data.orderNumber,
              amount: totalPrice,
              phone: wavePhone.trim(),
              customerName: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
            }),
          })

          const waveData = await waveResponse.json()

          if (!waveResponse.ok) {
            throw new Error(waveData.message || 'Erreur lors de l\'initiation du paiement Wave')
          }

          if (waveData.paymentUrl) {
            setWavePaymentUrl(waveData.paymentUrl)
            // ✅ La redirection se fait automatiquement via useEffect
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
      } else {
        // ✅ Paiement à la livraison
        clearCart()
        setStep(2)
        toast.success('🎉 Commande confirmée !', {
          description: `Votre commande #${data.orderNumber} a été enregistrée.`,
          duration: 5000,
        })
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
          {paymentMethod === 'wave' 
            ? 'Votre commande a été enregistrée. Vous allez être redirigé vers Wave pour finaliser le paiement.'
            : 'Merci pour votre confiance. Un email de confirmation vous a été envoyé.'
          }
        </p>
        {orderNumber && (
          <p className="text-sm text-muted-foreground mb-6">
            Numéro de commande : <span className="font-mono font-medium">{orderNumber}</span>
          </p>
        )}
        {paymentMethod === 'wave' && (
          <Button 
            onClick={() => window.open(wavePaymentUrl, '_blank')}
            className="bg-[#4A90D9] hover:bg-[#4A90D9]/90 text-white mb-4"
          >
            <Smartphone className="w-4 h-4 mr-2" />
            Finaliser le paiement Wave
          </Button>
        )}
        <Link href="/">
          <Button className="bg-gold-500 hover:bg-gold-600 text-white">
            Retour à l'accueil
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <h1 className="font-display text-3xl md:text-4xl mb-8">Paiement</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-8">
          {/* Informations personnelles */}
          <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4">
            <h3 className="font-medium text-lg">Informations personnelles</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">Prénom *</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="rounded-xl"
                  placeholder="Mamadou"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Nom *</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="rounded-xl"
                  placeholder="Diop"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="rounded-xl"
                  placeholder="exemple@email.com"
                />
              </div>
              <div>
                <Label htmlFor="phone">Téléphone *</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className="rounded-xl"
                  placeholder="77 123 45 67"
                />
              </div>
            </div>
          </div>

          {/* Adresse de livraison */}
          <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4">
            <h3 className="font-medium text-lg">Adresse de livraison</h3>
            <div>
              <Label htmlFor="address">Adresse *</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                className="rounded-xl"
                placeholder="123 Rue de la Paix"
              />
            </div>
            <div>
              <Label htmlFor="city">Ville *</Label>
              <Input
                id="city"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                className="rounded-xl"
                placeholder="Dakar"
              />
            </div>
            <div>
              <Label htmlFor="deliveryInstructions">Instructions de livraison</Label>
              <Input
                id="deliveryInstructions"
                name="deliveryInstructions"
                value={formData.deliveryInstructions}
                onChange={handleChange}
                placeholder="Sonnette, étage, code..."
                className="rounded-xl"
              />
            </div>
          </div>

          {/* Mode de paiement */}
          <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4">
            <h3 className="font-medium text-lg">Mode de paiement</h3>
            <RadioGroup value={paymentMethod} onValueChange={handlePaymentMethodChange}>
              <div className="space-y-3">
                <div className={`flex items-center space-x-3 p-3 border rounded-xl transition-all cursor-pointer ${
                  paymentMethod === 'livraison' ? 'border-gold-500 bg-gold-50' : 'hover:bg-beige-50'
                }`}>
                  <RadioGroupItem value="livraison" id="livraison" />
                  <Label htmlFor="livraison" className="flex items-center gap-2 cursor-pointer flex-1">
                    <Truck className="w-4 h-4 text-gold-500" />
                    <div>
                      <span className="font-medium">Paiement à la livraison</span>
                      <p className="text-xs text-muted-foreground">Payez à la réception</p>
                    </div>
                  </Label>
                </div>

                <div className={`flex items-center space-x-3 p-3 border rounded-xl transition-all cursor-pointer ${
                  paymentMethod === 'wave' ? 'border-gold-500 bg-gold-50' : 'hover:bg-beige-50'
                }`}>
                  <RadioGroupItem value="wave" id="wave" />
                  <Label htmlFor="wave" className="flex items-center gap-2 cursor-pointer flex-1">
                    <Smartphone className="w-4 h-4 text-gold-500" />
                    <div>
                      <span className="font-medium">Wave</span>
                      <p className="text-xs text-muted-foreground">Paiement mobile</p>
                    </div>
                  </Label>
                </div>
              </div>
            </RadioGroup>

            {showWaveInput && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="pt-3 border-t"
              >
                <Label htmlFor="wavePhone">Numéro Wave *</Label>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex items-center gap-1 px-3 py-2 bg-beige-50 rounded-l-xl border border-r-0">
                    <Smartphone className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">+221</span>
                  </div>
                  <Input
                    id="wavePhone"
                    type="tel"
                    value={wavePhone}
                    onChange={(e) => setWavePhone(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="77 123 45 67"
                    className="rounded-l-none rounded-xl flex-1"
                    required={paymentMethod === 'wave'}
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  Vous serez redirigé vers Wave pour finaliser le paiement
                </p>
              </motion.div>
            )}
          </div>

          {error && (
            <div className="bg-red-50 text-red-500 p-4 rounded-xl text-sm border border-red-200">
              {error}
            </div>
          )}

          <Button 
            type="submit" 
            disabled={isLoading || isRedirecting}
            className="w-full bg-gold-500 hover:bg-gold-600 text-white rounded-xl py-6"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Traitement en cours...
              </>
            ) : isRedirecting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Redirection vers Wave...
              </>
            ) : (
              'Confirmer la commande'
            )}
          </Button>
        </form>

        {/* Résumé */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4 sticky top-24">
            <h3 className="font-display text-xl">Récapitulatif</h3>
            <div className="space-y-3 max-h-60 overflow-y-auto scrollbar-hide">
              {items.map(item => (
                <div key={`${item.id}-${item.selectedSize}`} className="flex gap-3">
                  <div className="w-12 h-12 bg-beige-50 rounded-lg flex-shrink-0 overflow-hidden">
                    <img src={item.images?.[0] || '/images/placeholder.svg'} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">Taille {item.selectedSize} × {item.quantity}</p>
                    <p className="text-sm font-semibold">{(item.price * item.quantity).toLocaleString()} FCFA</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sous-total</span>
                <span>{totalPrice.toLocaleString()} FCFA</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Livraison</span>
                <span className="text-green-600">Gratuite</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-lg text-gold-500">{totalPrice.toLocaleString()} FCFA</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}