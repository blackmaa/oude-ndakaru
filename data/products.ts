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

// ... le reste des données produits
export const products: Product[] = [
  {
    id: '1',
    name: 'Oudé Classique Noir',
    description: 'Chaussure religieuse classique en cuir noir, avec finition dorée.',
    price: 8500,
    oldPrice: 9500,
    images: ['/images/product-1.jpg', '/images/product-1b.jpg'],
    category: 'Classique',
    sizes: ['38', '39', '40', '41', '42', '43', '44'],
    colors: ['Noir', 'Marron'],
    isNew: true,
    isSale: true,
    discount: 10,
    rating: 4.8,
    reviews: 45,
    inStock: true,
    material: 'Cuir pleine fleur',
    origin: 'Sénégal',
    care: 'Nettoyer avec un chiffon doux.'
  },
  {
    id: '2',
    name: 'Oudé Moderne Beige',
    description: 'Collection moderne alliant confort et élégance.',
    price: 6500,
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
    description: 'Pour les plus grandes cérémonies.',
    price:8000 ,
    oldPrice: 8500,
    images: ['/images/product-3.jpg'],
    category: 'Bridal',
    sizes: ['36', '37', '38', '39', '40', '41'],
    colors: ['Doré', 'Argent'],
    isNew: false,
    isSale: true,
    discount: 20,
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
    description: 'Élégance intemporelle pour les cérémonies.',
    price: 7500,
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
    description: 'La blancheur immaculée de cette chaussure.',
    price: 9000,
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
    description: 'Un design épuré pour un look moderne.',
    price: 7000,
    oldPrice: 8000,
    images: ['/images/product-6.jpg'],
    category: 'Moderne',
    sizes: ['39', '40', '41', '42', '43', '44'],
    colors: ['Noir'],
    isNew: false,
    isSale: true,
    discount: 12,
    rating: 4.3,
    reviews: 18,
    inStock: true,
    material: 'Cuir lisse',
    origin: 'Sénégal',
    care: 'Chiffon doux avec du lait pour cuir.'
  }
]

export const getProductById = (id: string): Product | undefined => {
  return products.find(product => product.id === id)
}

export const getRelatedProducts = (id: string, limit: number = 4): Product[] => {
  const product = getProductById(id)
  if (!product) return []
  return products
    .filter(p => p.id !== id && p.category === product.category)
    .slice(0, limit)
}

export const getCategories = (): string[] => {
  const categories = new Set(products.map(p => p.category))
  return ['Toutes', ...Array.from(categories)]
}

export const getSizes = (): string[] => {
  const sizes = new Set(products.flatMap(p => p.sizes))
  return ['Toutes', ...Array.from(sizes).sort((a, b) => parseInt(a) - parseInt(b))]
}