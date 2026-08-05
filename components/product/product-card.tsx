'use client'

import { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ShoppingCart, Heart, Eye, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/context/cart-context'
import { cn } from '@/lib/utils'
import type { Product } from '@/data/products'

interface ProductCardProps {
  product: Product
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [imageError, setImageError] = useState(false)
  const { addItem } = useCart()

  return (
    <motion.div
      className={cn(
        'group relative bg-white rounded-2xl overflow-hidden transition-all duration-300',
        'hover:shadow-2xl hover:-translate-y-2',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
    >
      <Link href={`/produit/${product.id}`}>
        <div className="relative aspect-square overflow-hidden bg-beige-50">
          <motion.img
            src={imageError ? '/images/placeholder.svg' : product.images[0]}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
            animate={{
              scale: isHovered ? 1.08 : 1,
            }}
            transition={{ duration: 0.5 }}
          />
          
          {product.isNew && (
            <span className="absolute top-3 left-3 px-3 py-1 bg-[#C9A84C] text-white text-xs font-medium rounded-full shadow-lg">
              Nouveau
            </span>
          )}
          {product.isSale && product.discount > 0 && (
            <span className="absolute top-3 right-3 px-3 py-1 bg-red-500 text-white text-xs font-medium rounded-full shadow-lg">
              -{product.discount}%
            </span>
          )}

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
            className="absolute inset-0 bg-black/20 flex items-center justify-center gap-3"
          >
            <motion.button
              className="p-2 bg-white rounded-full shadow-lg hover:bg-[#C9A84C] hover:text-white transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => e.preventDefault()}
            >
              <Eye className="w-4 h-4" />
            </motion.button>
            <motion.button
              className="p-2 bg-white rounded-full shadow-lg hover:bg-[#C9A84C] hover:text-white transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={(e) => {
                e.preventDefault()
                setIsLiked(!isLiked)
              }}
            >
              <Heart
                className={cn(
                  'w-4 h-4 transition-colors',
                  isLiked ? 'fill-red-500 text-red-500' : 'text-gray-600'
                )}
              />
            </motion.button>
          </motion.div>
        </div>
      </Link>

      <div className="p-4 space-y-3">
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-wider">{product.category}</p>
          <Link href={`/produit/${product.id}`}>
            <h3 className="font-medium hover:text-[#C9A84C] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-center justify-between">
          <div className="space-x-2">
            <span className="font-semibold text-lg">
              {product.price.toLocaleString()} FCFA
            </span>
            {product.oldPrice && (
              <span className="text-sm text-muted-foreground line-through">
                {product.oldPrice.toLocaleString()} FCFA
              </span>
            )}
          </div>
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <Button
              size="sm"
              className="bg-[#C9A84C] hover:bg-[#C9A84C]/80 text-white rounded-full shadow-md hover:shadow-lg transition-all"
              onClick={(e) => {
                e.preventDefault()
                addItem(product)
              }}
            >
              <ShoppingCart className="w-4 h-4" />
            </Button>
          </motion.div>
        </div>

        <div className="flex items-center gap-1">
          <div className="flex">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={cn(
                  'w-3 h-3',
                  i < Math.floor(product.rating) 
                    ? 'text-[#C9A84C] fill-[#C9A84C]' 
                    : 'text-gray-300'
                )}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">({product.reviews})</span>
        </div>
      </div>
    </motion.div>
  )
}