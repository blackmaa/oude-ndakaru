import Link from 'next/link'
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-display text-xl mb-4">Oudé Ndakaru</h3>
            <p className="text-sm text-primary-foreground/60">
              Artisanat d'excellence pour chaussures religieuses sénégalaises.
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-4">Liens rapides</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              <li><Link href="/boutique" className="hover:text-gold-500 transition-colors">Boutique</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              <li className="flex items-center space-x-2">
                <Phone className="w-4 h-4" />
                <span>+221 76 390 91 35</span>
              </li>
              <li className="flex items-center space-x-2">
                <Mail className="w-4 h-4" />
                <span>contact@oudendakaru.com</span>
              </li>
              <li className="flex items-center space-x-2">
                <MapPin className="w-4 h-4" />
                <span>Dakar, Sénégal</span>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-medium mb-4">Suivez-nous</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-primary-foreground/60 hover:text-gold-500 transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-primary-foreground/60 hover:text-gold-500 transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-primary-foreground/60 hover:text-gold-500 transition-colors">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-primary-foreground/10 text-center text-sm text-primary-foreground/40">
          © 2026 Oudé Ndakaru. Tous droits réservés.
        </div>
      </div>
    </footer>
  )
}