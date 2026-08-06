export interface Product {
  id: string
  name: string
  description: string
  price: number
  oldPrice?: number
  images: string[]
  category: string
  sizes: string[]
  colors: string[]
  isNew: boolean
  isSale: boolean
  discount: number
  rating: number
  reviews: number
  inStock: boolean
  material: string
  origin: string
  care: string
}

export const products: Product[] = [
  {
    id: '1',
    name: 'Oudé Classique Noir',
    description: 'Chaussure religieuse classique en cuir noir, avec finition dorée. Parfaite pour les cérémonies religieuses et les grandes occasions.',
    price: 10000,  // ✅ Modifié
    oldPrice: 0,   // ✅ Supprimé
    images: ['/images/product-1.jpg', '/images/product-1b.jpg'],
    category: 'Classique',
    sizes: ['38', '39', '40', '41', '42', '43', '44'],
    colors: ['Noir', 'Marron'],
    isNew: true,
    isSale: false,  // ✅ Plus de promotion
    discount: 0,    // ✅ Plus de réduction
    rating: 4.8,
    reviews: 45,
    inStock: true,
    material: 'Cuir pleine fleur',
    origin: 'Sénégal',
    care: 'Nettoyer avec un chiffon doux et un produit pour cuir.'
  },
  {
    id: '2',
    name: 'Oudé Moderne Beige',
    description: 'Collection moderne alliant confort et élégance. Idéal pour un usage quotidien.',
    price: 10000,  // ✅ Modifié
    images: ['/images/product-2.jpg'],
    category: 'Moderne',
    sizes: ['39', '40', '41', '42', '43'],
    colors: ['Beige', 'Blanc cassé'],
    isNew: true,
    isSale: false,
    discount: 0,
    rating: 4.6,
    reviews: 32,
    inStock: true,
    material: 'Cuir nubuck',
    origin: 'Sénégal',
    care: 'Brosse douce pour nubuck.'
  },
  {
    id: '3',
    name: 'Oudé Bridal Doré',
    description: 'Pour les plus grandes cérémonies, une chaussure d\'exception au fini doré.',
    price: 10000,  // ✅ Modifié
    oldPrice: 0,   // ✅ Supprimé
    images: ['/images/product-3.jpg'],
    category: 'Bridal',
    sizes: ['36', '37', '38', '39', '40', '41'],
    colors: ['Doré', 'Argent'],
    isNew: false,
    isSale: false,
    discount: 0,
    rating: 4.9,
    reviews: 28,
    inStock: true,
    material: 'Cuir verni',
    origin: 'Sénégal',
    care: 'Chiffon doux humide.'
  },
  {
    id: '4',
    name: 'Oudé Cérémonie Marron',
    description: 'Élégance intemporelle pour les cérémonies importantes.',
    price: 10000,  // ✅ Modifié
    images: ['/images/product-4.jpg'],
    category: 'Cérémonie',
    sizes: ['38', '39', '40', '41', '42', '43', '44'],
    colors: ['Marron', 'Noir'],
    isNew: true,
    isSale: false,
    discount: 0,
    rating: 4.7,
    reviews: 38,
    inStock: true,
    material: 'Cuir pleine fleur',
    origin: 'Sénégal',
    care: 'Nettoyer avec un produit pour cuir.'
  },
  {
    id: '5',
    name: 'Oudé Classique Blanc',
    description: 'La blancheur immaculée de cette chaussure apporte une touche de pureté.',
    price: 10000,  // ✅ Modifié
    images: ['/images/product-5.jpg'],
    category: 'Classique',
    sizes: ['37', '38', '39', '40', '41', '42'],
    colors: ['Blanc', 'Crème'],
    isNew: true,
    isSale: false,
    discount: 0,
    rating: 4.5,
    reviews: 22,
    inStock: true,
    material: 'Cuir de veau',
    origin: 'Sénégal',
    care: 'Nettoyer avec une lingette spéciale.'
  },
  {
    id: '6',
    name: 'Oudé Moderne Noir',
    description: 'Un design épuré pour un look moderne et sophistiqué.',
    price: 10000,  // ✅ Modifié
    oldPrice: 0,   // ✅ Supprimé
    images: ['/images/product-6.jpg'],
    category: 'Moderne',
    sizes: ['39', '40', '41', '42', '43', '44'],
    colors: ['Noir'],
    isNew: false,
    isSale: false,
    discount: 0,
    rating: 4.3,
    reviews: 18,
    inStock: true,
    material: 'Cuir lisse',
    origin: 'Sénégal',
    care: 'Chiffon doux avec du lait pour cuir.'
  }
]