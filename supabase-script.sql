-- Activer l'extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- TABLE : produits
CREATE TABLE IF NOT EXISTS produits (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  price INTEGER NOT NULL,
  old_price INTEGER,
  images TEXT[] DEFAULT '{}',
  category TEXT NOT NULL,
  sizes TEXT[] DEFAULT '{}',
  colors TEXT[] DEFAULT '{}',
  is_new BOOLEAN DEFAULT false,
  is_sale BOOLEAN DEFAULT false,
  discount INTEGER DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0,
  reviews INTEGER DEFAULT 0,
  in_stock BOOLEAN DEFAULT true,
  material TEXT,
  origin TEXT,
  care TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TABLE : commandes
CREATE TABLE IF NOT EXISTS commandes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  order_number TEXT UNIQUE NOT NULL,
  customer JSONB NOT NULL,
  items JSONB NOT NULL,
  total_price INTEGER NOT NULL,
  payment_method TEXT NOT NULL,
  status TEXT DEFAULT 'en_attente',
  payment_status TEXT DEFAULT 'en_attente',
  transaction_id TEXT,
  delivery_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TABLE : utilisateurs
CREATE TABLE IF NOT EXISTS utilisateurs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'user',
  first_name TEXT,
  last_name TEXT,
  phone TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TABLE : avis
CREATE TABLE IF NOT EXISTS avis (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  produit_id UUID REFERENCES produits(id) ON DELETE CASCADE,
  utilisateur_email TEXT,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  comment TEXT,
  status TEXT DEFAULT 'en_attente',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- TABLE : paiements
CREATE TABLE IF NOT EXISTS paiements (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  commande_id UUID REFERENCES commandes(id) ON DELETE CASCADE,
  amount INTEGER NOT NULL,
  method TEXT NOT NULL,
  status TEXT DEFAULT 'en_attente',
  provider_reference TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_commandes_status ON commandes(status);
CREATE INDEX IF NOT EXISTS idx_commandes_created_at ON commandes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_commandes_order_number ON commandes(order_number);
CREATE INDEX IF NOT EXISTS idx_produits_category ON produits(category);
CREATE INDEX IF NOT EXISTS idx_produits_is_new ON produits(is_new);
CREATE INDEX IF NOT EXISTS idx_produits_is_sale ON produits(is_sale);
CREATE INDEX IF NOT EXISTS idx_avis_produit_id ON avis(produit_id);
CREATE INDEX IF NOT EXISTS idx_avis_status ON avis(status);

-- TRIGGERS
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_produits_updated_at
  BEFORE UPDATE ON produits
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_commandes_updated_at
  BEFORE UPDATE ON commandes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_utilisateurs_updated_at
  BEFORE UPDATE ON utilisateurs
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- INSERTION DES PRODUITS
INSERT INTO produits (
  name, description, price, old_price, images, category, sizes, colors,
  is_new, is_sale, discount, rating, reviews, in_stock, material, origin, care
) VALUES 
(
  'Oude Classique Noir',
  'Chaussure religieuse classique en cuir noir, avec finition doree.',
  85000, 95000,
  ARRAY['/images/product-1.jpg', '/images/product-1b.jpg'],
  'Classique',
  ARRAY['38', '39', '40', '41', '42', '43', '44'],
  ARRAY['Noir', 'Marron'],
  true, true, 10, 4.8, 45, true,
  'Cuir pleine fleur',
  'Senegal',
  'Nettoyer avec un chiffon doux.'
),
(
  'Oude Moderne Beige',
  'Collection moderne alliant confort et elegance.',
  65000, NULL,
  ARRAY['/images/product-2.jpg'],
  'Moderne',
  ARRAY['39', '40', '41', '42', '43'],
  ARRAY['Beige', 'Blanc casse'],
  true, false, 0, 4.6, 32, true,
  'Cuir nubuck',
  'Senegal',
  'Brosse douce pour nubuck.'
),
(
  'Oude Bridal Dore',
  'Pour les plus grandes ceremonies, une chaussure d exception.',
  120000, 150000,
  ARRAY['/images/product-3.jpg'],
  'Bridal',
  ARRAY['36', '37', '38', '39', '40', '41'],
  ARRAY['Dore', 'Argent'],
  false, true, 20, 4.9, 28, true,
  'Cuir verni',
  'Senegal',
  'Chiffon doux humide.'
),
(
  'Oude Ceremonie Marron',
  'Elegance intemporelle pour les ceremonies importantes.',
  75000, NULL,
  ARRAY['/images/product-4.jpg'],
  'Ceremonie',
  ARRAY['38', '39', '40', '41', '42', '43', '44'],
  ARRAY['Marron', 'Noir'],
  true, false, 0, 4.7, 38, true,
  'Cuir pleine fleur',
  'Senegal',
  'Nettoyer avec un produit pour cuir.'
),
(
  'Oude Classique Blanc',
  'La blancheur immaculee de cette chaussure.',
  90000, NULL,
  ARRAY['/images/product-5.jpg'],
  'Classique',
  ARRAY['37', '38', '39', '40', '41', '42'],
  ARRAY['Blanc', 'Creme'],
  true, false, 0, 4.5, 22, true,
  'Cuir de veau',
  'Senegal',
  'Nettoyer avec une lingette speciale.'
),
(
  'Oude Moderne Noir',
  'Un design epure pour un look moderne.',
  70000, 80000,
  ARRAY['/images/product-6.jpg'],
  'Moderne',
  ARRAY['39', '40', '41', '42', '43', '44'],
  ARRAY['Noir'],
  false, true, 12, 4.3, 18, true,
  'Cuir lisse',
  'Senegal',
  'Chiffon doux avec du lait pour cuir.'
);

-- INSERTION DE L'ADMIN (mot de passe: admin123)
-- Pour générer un vrai hash bcrypt: https://bcrypt-generator.com/
INSERT INTO utilisateurs (email, password_hash, role, first_name, last_name)
VALUES (
  'admin@oudendakaru.com',
  '$2a$10$YVIfNlZJjH6BqL3nq3XU2.5dZqMqNqOqRqSqTqUqVqWqXqYqZqA',
  'admin',
  'Admin',
  'Oude Ndakaru'
) ON CONFLICT (email) DO NOTHING;

-- VUES UTILES
CREATE OR REPLACE VIEW stats_commandes AS
SELECT 
  COUNT(*) as total_commandes,
  SUM(total_price) as chiffre_affaires,
  COUNT(CASE WHEN status = 'en_attente' THEN 1 END) as en_attente,
  COUNT(CASE WHEN status = 'confirmee' THEN 1 END) as confirmees,
  COUNT(CASE WHEN status = 'expediee' THEN 1 END) as expediees,
  COUNT(CASE WHEN status = 'livree' THEN 1 END) as livrees,
  DATE_TRUNC('month', created_at) as mois
FROM commandes
GROUP BY mois
ORDER BY mois DESC;

CREATE OR REPLACE VIEW produits_populaires AS
SELECT 
  p.id,
  p.name,
  p.price,
  p.category,
  COUNT(c.id) as nombre_commandes
FROM produits p
LEFT JOIN commandes c ON c.items::text LIKE '%' || p.id || '%'
GROUP BY p.id
ORDER BY nombre_commandes DESC
LIMIT 10;