'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react'
import { useCart } from '@/context/cart-context'
import { Button } from '@/components/ui/button'

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart()

  if (items.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center">
        <div className="w-20 h-20 bg-beige-50 rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-display mb-2">Votre panier est vide</h2>
        <p className="text-muted-foreground mb-8">
          Découvrez notre collection et trouvez la paire parfaite.
        </p>
        <Link href="/boutique">
          <Button className="bg-gold-500 hover:bg-gold-600 text-white">
            Explorer la collection
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <h1 className="font-display text-3xl md:text-4xl mb-8">Panier</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={`${item.id}-${item.selectedSize}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex gap-4 p-4 bg-white rounded-2xl shadow-sm border"
              >
                <div className="w-24 h-24 bg-beige-50 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    src={item.images[0] || '/images/placeholder.svg'}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium">{item.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Taille {item.selectedSize}
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        className="w-8 h-8 rounded-full"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                      >
                        <Minus className="w-3 h-3" />
                      </Button>
                      <span className="w-8 text-center font-medium">
                        {item.quantity}
                      </span>
                      <Button
                        variant="outline"
                        size="icon"
                        className="w-8 h-8 rounded-full"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="w-3 h-3" />
                      </Button>
                    </div>
                    <span className="font-semibold">
                      {(item.price * item.quantity).toLocaleString()} FCFA
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <div className="flex justify-between pt-4 border-t">
            <Button variant="ghost" onClick={clearCart} className="text-red-500 hover:text-red-600">
              Vider le panier
            </Button>
            <Link href="/boutique">
              <Button variant="outline">Continuer les achats</Button>
            </Link>
          </div>
        </div>

        {/* Résumé */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border p-6 space-y-4 sticky top-24">
            <h3 className="font-display text-xl">Récapitulatif</h3>

            <div className="space-y-2 text-sm">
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

            <Link href="/paiement">
              <Button className="w-full bg-gold-500 hover:bg-gold-600 text-white">
                Passer à la caisse
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>

            <p className="text-xs text-center text-muted-foreground">
              Livraison gratuite • Paiement sécurisé
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}