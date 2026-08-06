'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { Star, ShoppingCart, Heart, Share2, Truck, Shield, RotateCcw, Minus, Plus, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/context/cart-context'
import { supabase } from '@/lib/supabase'
import { ProductCard } from '@/components/product/product-card'
import { products } from '@/data/products'

interface Product {
  id: string
  name: string
  description: string
  price: number
  old_price: number | null
  images: string[]
  category: string
  sizes: string[]
  colors: string[]
  is_new: boolean
  is_sale: boolean
  discount: number
  rating: number
  reviews: number
  in_stock: boolean
  material: string
  origin: string
  care: string
}

export default function ProductDetail() {
  const params = useParams()
  const { addItem } = useCart()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)
  const [isLiked, setIsLiked] = useState(false)
  const [relatedProducts, setRelatedProducts] = useState<any[]>([])

  useEffect(() => {
    fetchProduct()
  }, [params.id])

  const fetchProduct = async () => {
    setLoading(true)
    try {
      // Essayer de récupérer depuis Supabase d'abord
      const { data, error } = await supabase
        .from('produits')
        .select('*')
        .eq('id', params.id)
        .single()

      if (error || !data) {
        // Fallback sur les données locales
        const localProduct = products.find(p => p.id === params.id)
        if (localProduct) {
          const formattedProduct: Product = {
            id: localProduct.id,
            name: localProduct.name,
            description: localProduct.description,
            price: localProduct.price,
            old_price: localProduct.oldPrice || null,
            images: localProduct.images,
            category: localProduct.category,
            sizes: localProduct.sizes,
            colors: localProduct.colors,
            is_new: localProduct.isNew,
            is_sale: localProduct.isSale,
            discount: localProduct.discount,
            rating: localProduct.rating,
            reviews: localProduct.reviews,
            in_stock: localProduct.inStock,
            material: localProduct.material,
            origin: localProduct.origin,
            care: localProduct.care,
          }
          setProduct(formattedProduct)
          setSelectedSize(formattedProduct.sizes[0] || '')
          setSelectedColor(formattedProduct.colors[0] || '')
          // Récupérer les produits similaires
          const related = products.filter(p => p.category === localProduct.category && p.id !== localProduct.id)
          setRelatedProducts(related.slice(0, 4))
        }
      } else {
        setProduct(data)
        setSelectedSize(data.sizes[0] || '')
        setSelectedColor(data.colors[0] || '')
        // Récupérer les produits similaires depuis Supabase
        const { data: relatedData } = await supabase
          .from('produits')
          .select('*')
          .eq('category', data.category)
          .neq('id', data.id)
          .limit(4)
        setRelatedProducts(relatedData || [])
      }
    } catch (error) {
      console.error('Erreur chargement produit:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = () => {
    if (product && selectedSize) {
      addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        images: product.images,
        category: product.category,
        sizes: [selectedSize],
        colors: [selectedColor],
        isNew: product.is_new,
        isSale: product.is_sale,
        discount: product.discount,
        rating: product.rating,
        reviews: product.reviews,
        inStock: product.in_stock,
        description: product.description,
        material: product.material,
        origin: product.origin,
        care: product.care,
        oldPrice: product.old_price || undefined,
      }, selectedSize)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gold-500"></div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-display mb-4">Produit non trouvé</h2>
        <p className="text-muted-foreground mb-6">Le produit que vous recherchez n'existe pas.</p>
        <Link href="/boutique">
          <Button>Retour à la boutique</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="bg-white">
      {/* Fil d'Ariane */}
      <div className="container mx-auto px-4 pt-6">
        <nav className="text-sm text-muted-foreground">
          <Link href="/" className="hover:text-gold-500">Accueil</Link>
          <span className="mx-2">/</span>
          <Link href="/boutique" className="hover:text-gold-500">Boutique</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{product.name}</span>
        </nav>
      </div>

      {/* Détails du produit */}
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Images */}
          <div className="space-y-4">
            <div className="relative aspect-square bg-beige-50 rounded-2xl overflow-hidden">
              <img
                src={product.images[selectedImage] || '/images/placeholder.svg'}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.is_new && (
                <span className="absolute top-4 left-4 px-4 py-1.5 bg-gold-500 text-white text-sm font-medium rounded-full">
                  Nouveau
                </span>
              )}
              {product.is_sale && product.discount > 0 && (
                <span className="absolute top-4 right-4 px-4 py-1.5 bg-red-500 text-white text-sm font-medium rounded-full">
                  -{product.discount}%
                </span>
              )}
              <button
                onClick={() => setIsLiked(!isLiked)}
                className="absolute bottom-4 right-4 p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:shadow-xl transition-all"
              >
                <Heart
                  className={isLiked ? 'fill-red-500 text-red-500' : 'text-gray-600'}
                  size={20}
                />
              </button>
            </div>

            {/* Miniatures */}
            {product.images.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`relative w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                      selectedImage === index ? 'border-gold-500' : 'border-transparent hover:border-beige-300'
                    }`}
                  >
                    <img src={img} alt={`${product.name} - vue ${index + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Infos produit */}
          <div className="space-y-6">
            <div>
              <p className="text-sm text-muted-foreground uppercase tracking-wider">{product.category}</p>
              <h1 className="font-display text-3xl md:text-4xl mt-1">{product.name}</h1>
              
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.rating) ? 'text-gold-500 fill-gold-500' : 'text-gray-300'
                      }`}
                    />
                  ))}
                  <span className="text-sm font-medium ml-1">{product.rating}</span>
                </div>
                <span className="text-sm text-muted-foreground">({product.reviews} avis)</span>
                {product.in_stock ? (
                  <span className="text-sm text-green-600 font-medium flex items-center gap-1">
                    <Check className="w-4 h-4" /> En stock
                  </span>
                ) : (
                  <span className="text-sm text-red-500">Rupture de stock</span>
                )}
              </div>
            </div>

            {/* Prix */}
            <div className="flex items-center gap-3">
              <span className="text-3xl font-bold">{product.price.toLocaleString()} FCFA</span>
              {product.old_price && (
                <span className="text-lg text-muted-foreground line-through">
                  {product.old_price.toLocaleString()} FCFA
                </span>
              )}
              {product.is_sale && product.discount > 0 && (
                <span className="px-3 py-1 bg-red-100 text-red-600 text-sm font-medium rounded-full">
                  -{product.discount}%
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed">{product.description}</p>

            {/* Couleurs */}
            {product.colors.length > 0 && (
              <div>
                <label className="text-sm font-medium block mb-2">Couleur : {selectedColor}</label>
                <div className="flex gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-4 py-2 rounded-full text-sm border-2 transition-all ${
                        selectedColor === color
                          ? 'border-gold-500 bg-gold-50 text-gold-600'
                          : 'border-beige-200 hover:border-beige-400'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Tailles */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-medium">Taille : {selectedSize}</label>
                <button className="text-sm text-gold-500 hover:text-gold-600">
                  Guide des tailles
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`w-12 h-12 rounded-xl border-2 text-sm font-medium transition-all ${
                      selectedSize === size
                        ? 'border-gold-500 bg-gold-50 text-gold-600'
                        : 'border-beige-200 hover:border-beige-400'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantité et Ajout au panier */}
            <div className="flex flex-wrap gap-4 pt-4 border-t">
              <div className="flex items-center border rounded-xl overflow-hidden">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-4 py-2 hover:bg-beige-50 transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-medium">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(10, quantity + 1))}
                  className="px-4 py-2 hover:bg-beige-50 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <Button
                onClick={handleAddToCart}
                disabled={!product.in_stock}
                className="flex-1 bg-gold-500 hover:bg-gold-600 text-white rounded-xl py-6"
              >
                <ShoppingCart className="w-5 h-5 mr-2" />
                Ajouter au panier
              </Button>

              <Button
                variant="outline"
                className="rounded-xl px-6"
                onClick={() => {}}
              >
                <Share2 className="w-5 h-5" />
              </Button>
            </div>

            {/* Garanties */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t">
              {[
                { icon: Truck, label: 'Livraison offerte', sub: 'Dès  10000 FCFA' },
                { icon: Shield, label: 'Paiement sécurisé', sub: '100% garanti' },
                { icon: RotateCcw, label: 'Retour gratuit', sub: '02 jours' },
              ].map((item, index) => (
                <div key={index} className="text-center p-3 bg-beige-50 rounded-xl">
                  <item.icon className="w-5 h-5 text-gold-500 mx-auto mb-1" />
                  <p className="text-xs font-medium">{item.label}</p>
                  <p className="text-[10px] text-muted-foreground">{item.sub}</p>
                </div>
              ))}
            </div>

            {/* Détails supplémentaires */}
            <div className="pt-4 border-t space-y-2 text-sm">
              <p><span className="font-medium">Matière :</span> {product.material}</p>
              <p><span className="font-medium">Origine :</span> {product.origin}</p>
              <p><span className="font-medium">Entretien :</span> {product.care}</p>
            </div>
          </div>
        </div>

        {/* Produits similaires */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <h2 className="font-display text-2xl mb-6">Produits similaires</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={{
                    id: product.id,
                    name: product.name,
                    description: product.description,
                    price: product.price,
                    oldPrice: product.old_price,
                    images: product.images,
                    category: product.category,
                    sizes: product.sizes,
                    colors: product.colors,
                    isNew: product.is_new,
                    isSale: product.is_sale,
                    discount: product.discount,
                    rating: product.rating,
                    reviews: product.reviews,
                    inStock: product.in_stock,
                    material: product.material,
                    origin: product.origin,
                    care: product.care,
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}