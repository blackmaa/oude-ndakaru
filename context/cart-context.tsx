'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { Product } from '@/data/products'

// Interface pour un article du panier
export interface CartItem extends Product {
  quantity: number
  selectedSize: string
  images: string[]
}

// Interface du contexte
interface CartContextType {
  items: CartItem[]
  addItem: (product: Product, size?: string) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  totalItems: number
  totalPrice: number
}

// Création du contexte
const CartContext = createContext<CartContextType | undefined>(undefined)

// Provider
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])

  // Charger le panier depuis localStorage au montage
  useEffect(() => {
    const saved = localStorage.getItem('cart')
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        setItems(parsed)
      } catch (error) {
        console.error('Erreur lors du chargement du panier:', error)
        localStorage.removeItem('cart')
      }
    }
  }, [])

  // Sauvegarder le panier dans localStorage à chaque modification
  useEffect(() => {
    try {
      localStorage.setItem('cart', JSON.stringify(items))
    } catch (error) {
      console.error('Erreur lors de la sauvegarde du panier:', error)
    }
  }, [items])

  // Ajouter un article au panier
  const addItem = (product: Product, size: string = '42') => {
    setItems(prev => {
      // Vérifier si l'article existe déjà avec la même taille
      const existing = prev.find(
        item => item.id === product.id && item.selectedSize === size
      )

      if (existing) {
        // Incrémenter la quantité
        return prev.map(item =>
          item.id === product.id && item.selectedSize === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      }

      // Ajouter un nouvel article
      const newItem: CartItem = {
        ...product,
        quantity: 1,
        selectedSize: size,
        images: product.images || ['/images/placeholder.svg'],
      }

      return [...prev, newItem]
    })
  }

  // Supprimer un article du panier
  const removeItem = (productId: string) => {
    setItems(prev => prev.filter(item => item.id !== productId))
  }

  // Mettre à jour la quantité d'un article
  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }

    setItems(prev =>
      prev.map(item =>
        item.id === productId
          ? { ...item, quantity: Math.min(quantity, 99) } // Max 99
          : item
      )
    )
  }

  // Vider le panier
  const clearCart = () => {
    setItems([])
    localStorage.removeItem('cart')
  }

  // Calcul du nombre total d'articles
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0)

  // Calcul du prix total
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const value: CartContextType = {
    items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice,
  }

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

// Hook personnalisé pour utiliser le panier
export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart doit être utilisé à l\'intérieur d\'un CartProvider')
  }
  return context
}