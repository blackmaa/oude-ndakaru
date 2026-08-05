'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Filter, X } from 'lucide-react'
import { ProductCard } from '@/components/product/product-card'
import { products } from '@/data/products'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const categories = ['Toutes', 'Classique', 'Moderne', 'Bridal', 'Cérémonie']
const sizes = ['Toutes', '38', '39', '40', '41', '42', '43', '44', '45', '46']

export default function Boutique() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Toutes')
  const [size, setSize] = useState('Toutes')
  const [sortBy, setSortBy] = useState('newest')
  const [isFilterOpen, setIsFilterOpen] = useState(false)

  const filteredProducts = useMemo(() => {
    let filtered = products

    if (search) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase())
      )
    }

    if (category !== 'Toutes') {
      filtered = filtered.filter(p => p.category === category)
    }

    if (size !== 'Toutes') {
      filtered = filtered.filter(p => p.sizes.includes(size))
    }

    switch (sortBy) {
      case 'newest':
        return filtered
      case 'price-asc':
        return [...filtered].sort((a, b) => a.price - b.price)
      case 'price-desc':
        return [...filtered].sort((a, b) => b.price - a.price)
      case 'popular':
        return [...filtered].sort((a, b) => (b.rating || 0) - (a.rating || 0))
      default:
        return filtered
    }
  }, [search, category, size, sortBy])

  return (
    <div className="min-h-screen bg-white pt-4">
      <div className="container mx-auto px-4">
        {/* Barre de filtres ultra compacte */}
        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center justify-between mb-6">
          {/* Recherche */}
          <div className="relative flex-1 w-full md:max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-xl border-beige-200 focus:border-gold-500 h-10"
            />
          </div>

          {/* Filtres - Desktop */}
          <div className="hidden md:flex items-center gap-2 flex-wrap">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-32 rounded-xl border-beige-200 h-10">
                <SelectValue placeholder="Catégorie" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(cat => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={size} onValueChange={setSize}>
              <SelectTrigger className="w-28 rounded-xl border-beige-200 h-10">
                <SelectValue placeholder="Taille" />
              </SelectTrigger>
              <SelectContent>
                {sizes.map(s => (
                  <SelectItem key={s} value={s}>{s}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-32 rounded-xl border-beige-200 h-10">
                <SelectValue placeholder="Trier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Plus récents</SelectItem>
                <SelectItem value="price-asc">Prix croissant</SelectItem>
                <SelectItem value="price-desc">Prix décroissant</SelectItem>
                <SelectItem value="popular">Populaires</SelectItem>
              </SelectContent>
            </Select>

            {/* Compteur */}
            <span className="text-xs text-muted-foreground ml-2 whitespace-nowrap">
              {filteredProducts.length} produit{filteredProducts.length > 1 ? 's' : ''}
            </span>
          </div>

          {/* Mobile - Bouton filtres */}
          <div className="md:hidden flex items-center gap-2 w-full">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex-1 rounded-xl border-beige-200 h-10"
            >
              <Filter className="w-4 h-4 mr-2" />
              Filtres
              {(category !== 'Toutes' || size !== 'Toutes') && (
                <span className="ml-2 w-5 h-5 bg-gold-500 text-white text-xs rounded-full flex items-center justify-center">
                  {(category !== 'Toutes' ? 1 : 0) + (size !== 'Toutes' ? 1 : 0)}
                </span>
              )}
            </Button>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="flex-1 rounded-xl border-beige-200 h-10">
                <SelectValue placeholder="Trier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Plus récents</SelectItem>
                <SelectItem value="price-asc">Prix croissant</SelectItem>
                <SelectItem value="price-desc">Prix décroissant</SelectItem>
                <SelectItem value="popular">Populaires</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Filtres mobiles */}
        <AnimatePresence>
          {isFilterOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden mb-4"
            >
              <div className="bg-beige-50 rounded-2xl p-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Catégorie</label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger className="rounded-xl bg-white h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Taille</label>
                    <Select value={size} onValueChange={setSize}>
                      <SelectTrigger className="rounded-xl bg-white h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {sizes.map(s => (
                          <SelectItem key={s} value={s}>{s}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setCategory('Toutes')
                      setSize('Toutes')
                    }}
                    className="flex-1 text-sm h-10"
                  >
                    Réinitialiser
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => setIsFilterOpen(false)}
                    className="flex-1 bg-gold-500 hover:bg-gold-600 text-white h-10"
                  >
                    Appliquer
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Grille des produits - Directement, sans habillage */}
        {filteredProducts.length > 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6"
          >
            <AnimatePresence>
              {filteredProducts.map((product) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-lg font-medium mb-2">Aucun produit trouvé</p>
            <p className="text-muted-foreground text-sm mb-6">
              Aucun produit ne correspond à vos critères.
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearch('')
                setCategory('Toutes')
                setSize('Toutes')
                setSortBy('newest')
              }}
              className="rounded-xl"
            >
              Réinitialiser les filtres
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  )
}