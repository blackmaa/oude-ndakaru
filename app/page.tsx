'use client'

import { Fragment } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Award, Leaf, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ProductCard } from '@/components/product/product-card'
import { products } from '@/data/products'

const heroFeatures = [
  { icon: Award, title: 'Cuir premium', desc: 'Qualité supérieure' },
  { icon: Leaf, title: 'Confort absolu', desc: 'Pensé pour votre bien-être' },
  { icon: ShieldCheck, title: 'Fait pour durer', desc: 'Résistant et élégant' }
]

export default function Home() {
  const featuredProducts = products.slice(0, 4)

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[92vh] flex items-end lg:items-center overflow-hidden">
        {/* Image de fond plein cadre */}
        <div className="absolute inset-0">
          <img
            src="/images/cover.jpg"
            alt="Oudé Ndakaru — sandales en cuir"
            className="w-full h-full object-cover object-[75%_center]"
            onError={(e) => {
              const target = e.target as HTMLImageElement
              target.src = '/images/placeholder.svg'
            }}
          />
          {/* Dégradé sombre à gauche pour la lisibilité du texte */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-black/10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
        </div>

        <div className="container mx-auto px-4 relative z-10 pb-14 pt-32 lg:py-0">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-xl space-y-6"
          >
            <div className="space-y-3">
              <span className="inline-block text-xs md:text-sm tracking-[0.3em] text-white/90 font-medium uppercase">
                L'élégance de la tradition
              </span>
              <div className="w-14 h-px bg-gold-500" />
            </div>

            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl leading-[0.95]">
              <span className="block text-white">Oudé</span>
              <span className="block text-gold-500">Ndakaru</span>
            </h1>

            <p className="text-base md:text-lg text-white/80 max-w-md">
              Découvrez nos chaussures religieuses conçues avec soin pour vous offrir
              confort, qualité et élégance.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <Link href="/boutique">
                <Button size="lg" className="bg-gold-500 hover:bg-gold-600 text-white">
                  Découvrir la collection
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link href="/commander">
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 text-white bg-transparent hover:bg-white/10 hover:text-white"
                >
                  Commander maintenant
                </Button>
              </Link>
            </div>

            {/* Ligne de features */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-10"
            >
              {heroFeatures.map((item, i) => (
                <Fragment key={item.title}>
                  {i > 0 && <div className="hidden sm:block w-px h-8 bg-white/20" />}
                  <div className="flex items-center gap-2.5">
                    <item.icon className="w-5 h-5 text-gold-500 shrink-0" strokeWidth={1.5} />
                    <div>
                      <p className="text-xs font-semibold tracking-wide text-white uppercase">
                        {item.title}
                      </p>
                      <p className="text-xs text-white/60">{item.desc}</p>
                    </div>
                  </div>
                </Fragment>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Section Produits - Version corrigée sans variants problématiques */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="space-y-12">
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
          </div>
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