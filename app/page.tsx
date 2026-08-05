'use client'

import { motion } from 'framer-motion'
import { ArrowRight, Star } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ProductCard } from '@/components/product/product-card'
import { products } from '@/data/products'

// ✅ Correction : Définir correctement les variantes Framer Motion
const fadeInUp = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 }
}

const staggerChildren = {
  animate: {
    transition: {
      staggerChildren: 0.1
    }
  }
}

export default function Home() {
  const featuredProducts = products.slice(0, 4)

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center bg-gradient-to-br from-beige-50 via-white to-beige-50/30">
        <div className="absolute inset-0 bg-[url('/images/pattern-bg.png')] opacity-5" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="space-y-6"
            >
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="inline-block px-4 py-1.5 bg-gold-100 text-gold-500 text-sm font-medium rounded-full"
              >
                Collection 2024
              </motion.span>
              <h1 className="font-display text-4xl md:text-6xl lg:text-7xl leading-tight">
                L'élégance des
                <br />
                <span className="text-gold-500">chaussures</span>
                <br />
                religieuses
              </h1>
              <p className="text-lg text-muted-foreground max-w-md">
                Découvrez notre collection premium de chaussures religieuses sénégalaises, 
                alliant tradition artisanale et design contemporain.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/boutique">
                  <Button size="lg" className="bg-primary hover:bg-primary/90">
                    Explorer la collection
                    <ArrowRight className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>

              <div className="flex items-center gap-6 pt-4">
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-gold-500 fill-gold-500" />
                    ))}
                  </div>
                  <span className="text-sm font-medium">4.9/5</span>
                </div>
                <span className="text-sm text-muted-foreground">+120 avis clients</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="relative"
            >
              <div className="relative aspect-square max-w-lg mx-auto">
                <div className="absolute inset-0 bg-gradient-to-tr from-gold-500/20 to-transparent rounded-full animate-pulse" />
                <img
                  src="/images/hero-shoe.jpg"
                  alt="Oudé Ndakaru"
                  className="relative z-10 w-full h-full object-contain animate-float"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement
                    target.src = '/images/placeholder.svg'
                  }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Produits - Version corrigée */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial="initial"
            whileInView="animate"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerChildren}
            className="space-y-12"
          >
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center space-y-4 max-w-2xl mx-auto"
            >
              <span className="inline-block px-4 py-1.5 bg-gold-50 text-gold-500 text-sm font-medium rounded-full">
                Nos créations
              </span>
              <h2 className="font-display text-3xl md:text-4xl">
                L'excellence <span className="text-gold-500">artisanale</span>
              </h2>
              <p className="text-muted-foreground">
                Chaque paire est façonnée avec passion par nos artisans sénégalais, 
                alliant savoir-faire traditionnel et élégance contemporaine.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="text-center"
            >
              <Link href="/boutique">
                <Button 
                  variant="outline" 
                  size="lg"
                  className="group hover:bg-gold-500 hover:text-white hover:border-gold-500 transition-all duration-300"
                >
                  Voir toute la collection
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Section Services */}
      <section className="py-16 bg-beige-50/50 border-t border-beige-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                icon: '👨‍🎨',
                title: 'Artisanat d\'excellence',
                desc: 'Fait main par des maîtres artisans'
              },
              {
                icon: '✨',
                title: 'Qualité premium',
                desc: 'Matériaux nobles et durables'
              },
              {
                icon: '🚚',
                title: 'Livraison offerte',
                desc: 'Dès 150 000 FCFA d\'achat'
              },
              {
                icon: '💫',
                title: 'Satisfaction garantie',
                desc: '14 jours pour changer d\'avis'
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center space-y-2"
              >
                <div className="text-3xl">{item.icon}</div>
                <h3 className="font-medium">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}