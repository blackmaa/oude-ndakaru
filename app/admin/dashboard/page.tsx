'use client'

import { useEffect, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, ShoppingBag, Users, TrendingUp, LogOut, Eye, ChevronDown, ChevronUp, Bell } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { toast } from 'sonner'

// Interfaces
interface OrderItem {
  id: string
  name: string
  price: number
  quantity: number
  selectedSize: string
  images?: string[]
}

interface Order {
  id: string
  order_number: string
  customer: {
    firstName: string
    lastName: string
    email: string
    phone: string
    address: string
    city: string
    deliveryInstructions?: string
  }
  items: OrderItem[]
  total_price: number
  status: string
  payment_method: string
  created_at: string
}

export default function AdminDashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [orders, setOrders] = useState<Order[]>([])
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)
  const [newOrdersCount, setNewOrdersCount] = useState(0)
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalRevenue: 0,
    pendingOrders: 0,
    totalProducts: 0,
  })
  const [isLoading, setIsLoading] = useState(true)
  const [lastCheck, setLastCheck] = useState<Date>(new Date())

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/admin/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchOrders()
      const interval = setInterval(checkNewOrders, 30000)
      return () => clearInterval(interval)
    }
  }, [status])

  const fetchOrders = async () => {
    setIsLoading(true)
    try {
      const { data, error } = await supabase
        .from('commandes')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      console.log('📦 Données brutes de Supabase:', data)

      // Transformer les données pour s'assurer que items est un tableau
      const formattedOrders = (data || []).map((order: any) => {
        // Si items est un string JSON, le parser
        let items = order.items
        if (typeof items === 'string') {
          try {
            items = JSON.parse(items)
          } catch (e) {
            console.error('Erreur parsing items:', e)
            items = []
          }
        }
        // Si items n'est pas un tableau, le convertir
        if (!Array.isArray(items)) {
          items = []
        }

        // S'assurer que customer est un objet
        let customer = order.customer
        if (typeof customer === 'string') {
          try {
            customer = JSON.parse(customer)
          } catch (e) {
            console.error('Erreur parsing customer:', e)
            customer = {
              firstName: 'Client',
              lastName: 'Inconnu',
              email: '',
              phone: '',
              address: '',
              city: '',
            }
          }
        }

        return {
          ...order,
          items,
          customer,
        }
      })

      setOrders(formattedOrders)

      // Compter les commandes en attente
      const pending = formattedOrders.filter((order: any) => order.status === 'en_attente')
      setNewOrdersCount(pending.length)

      const statsData = {
        totalOrders: formattedOrders.length,
        totalRevenue: formattedOrders.reduce((sum: number, order: any) => sum + order.total_price, 0),
        pendingOrders: pending.length,
        totalProducts: 6,
      }
      setStats(statsData)

      console.log('📊 Commandes formatées:', formattedOrders)

    } catch (error) {
      console.error('❌ Erreur chargement commandes:', error)
      toast.error('Erreur', {
        description: 'Impossible de charger les commandes',
      })
    } finally {
      setIsLoading(false)
    }
  }

  const checkNewOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('commandes')
        .select('*')
        .eq('status', 'en_attente')
        .gt('created_at', lastCheck.toISOString())

      if (error) throw error

      if (data && data.length > 0) {
        toast.success(`📦 Nouvelle commande reçue !`, {
          description: `${data.length} commande${data.length > 1 ? 's' : ''} en attente de traitement.`,
          duration: 10000,
          action: {
            label: 'Voir',
            onClick: () => {
              document.getElementById('orders-list')?.scrollIntoView({ behavior: 'smooth' })
              fetchOrders()
            },
          },
        })
        fetchOrders()
        setLastCheck(new Date())
      }
    } catch (error) {
      console.error('❌ Erreur vérification:', error)
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('commandes')
        .update({ status: newStatus })
        .eq('id', orderId)

      if (error) throw error
      
      fetchOrders()
      toast.success(`✅ Statut mis à jour`)
    } catch (error) {
      console.error('❌ Erreur mise à jour:', error)
      toast.error('❌ Erreur', {
        description: 'Impossible de mettre à jour le statut',
      })
    }
  }

  const toggleOrderDetails = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId)
  }

  if (status === 'loading' || isLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gold-500"></div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return null
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="font-display text-3xl">Tableau de bord</h1>
          <p className="text-muted-foreground">Bienvenue, {session?.user?.name}</p>
        </div>
        <div className="flex gap-3 items-center">
          {newOrdersCount > 0 && (
            <div className="relative">
              <Bell className="w-5 h-5 text-gold-500 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                {newOrdersCount}
              </span>
            </div>
          )}
          <Button
            variant="outline"
            onClick={() => window.open('/', '_blank')}
            className="flex items-center"
          >
            <Eye className="w-4 h-4 mr-2" />
            Voir le site
          </Button>
          <Button
            variant="outline"
            onClick={() => signOut()}
            className="text-red-500 hover:text-red-600"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Déconnexion
          </Button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          { label: 'Total commandes', value: stats.totalOrders, icon: Package },
          { label: 'Chiffre d\'affaires', value: `${stats.totalRevenue.toLocaleString()} FCFA`, icon: TrendingUp },
          { 
            label: 'Commandes en attente', 
            value: stats.pendingOrders, 
            icon: ShoppingBag,
            highlight: stats.pendingOrders > 0
          },
          { label: 'Produits en ligne', value: stats.totalProducts, icon: Users },
        ].map((stat, index) => (
          <Card key={index} className={stat.highlight ? 'border-gold-500' : ''}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className={`w-4 h-4 ${stat.highlight ? 'text-gold-500' : 'text-gold-500'}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stat.highlight ? 'text-gold-500' : ''}`}>
                {stat.value}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Liste des commandes */}
      <div id="orders-list" className="bg-white rounded-2xl shadow-sm border p-6">
        <h2 className="font-semibold text-lg mb-4">
          Dernières commandes
          {newOrdersCount > 0 && (
            <span className="ml-2 text-sm text-gold-500 font-normal">
              ({newOrdersCount} nouvelle{newOrdersCount > 1 ? 's' : ''})
            </span>
          )}
        </h2>
        {orders.length === 0 ? (
          <p className="text-muted-foreground text-center py-8">Aucune commande pour le moment</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className={`border rounded-xl overflow-hidden transition-all ${
                order.status === 'en_attente' ? 'border-gold-200 bg-gold-50/10' : ''
              }`}>
                {/* En-tête de la commande */}
                <div className="p-4 bg-beige-50/50 hover:bg-beige-50 transition-colors">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <button
                        onClick={() => toggleOrderDetails(order.id)}
                        className="p-1 hover:bg-beige-200 rounded-lg transition-colors"
                      >
                        {expandedOrder === order.id ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                      <div>
                        <p className="font-mono text-sm font-medium">{order.order_number}</p>
                        <p className="text-sm text-muted-foreground">
                          {order.customer?.firstName || 'Client'} {order.customer?.lastName || 'Inconnu'}
                        </p>
                      </div>
                      {order.status === 'en_attente' && (
                        <span className="px-2 py-0.5 bg-gold-500 text-white text-[10px] font-medium rounded-full animate-pulse">
                          NOUVEAU
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="text-right">
                        <p className="font-semibold">{order.total_price?.toLocaleString() || '0'} FCFA</p>
                        <p className="text-xs text-muted-foreground capitalize">
                          {order.payment_method || 'N/A'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          order.status === 'en_attente' ? 'bg-yellow-100 text-yellow-700' :
                          order.status === 'confirmee' ? 'bg-blue-100 text-blue-700' :
                          order.status === 'expediee' ? 'bg-purple-100 text-purple-700' :
                          order.status === 'livree' ? 'bg-green-100 text-green-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {order.status === 'en_attente' ? 'En attente' :
                           order.status === 'confirmee' ? 'Confirmée' :
                           order.status === 'expediee' ? 'Expédiée' :
                           order.status === 'livree' ? 'Livrée' : 'Annulée'}
                        </span>

                        <select
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className="text-sm border rounded-lg px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-gold-500"
                        >
                          <option value="en_attente">En attente</option>
                          <option value="confirmee">Confirmer</option>
                          <option value="expediee">Expédier</option>
                          <option value="livree">Livrer</option>
                          <option value="annulee">Annuler</option>
                        </select>
                      </div>

                      <span className="text-xs text-muted-foreground">
                        {order.created_at ? new Date(order.created_at).toLocaleDateString('fr-FR', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        }) : 'N/A'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Détails de la commande - Version corrigée */}
                {expandedOrder === order.id && (
                  <div className="p-4 border-t bg-white">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Informations client */}
                      <div>
                        <h4 className="font-medium text-sm mb-2 text-muted-foreground">Informations client</h4>
                        <div className="space-y-1 text-sm">
                          <p><span className="text-muted-foreground">Email :</span> {order.customer?.email || 'N/A'}</p>
                          <p><span className="text-muted-foreground">Téléphone :</span> {order.customer?.phone || 'N/A'}</p>
                          <p><span className="text-muted-foreground">Adresse :</span> {order.customer?.address || 'N/A'}</p>
                          <p><span className="text-muted-foreground">Ville :</span> {order.customer?.city || 'N/A'}</p>
                          {order.customer?.deliveryInstructions && (
                            <p><span className="text-muted-foreground">Instructions :</span> {order.customer.deliveryInstructions}</p>
                          )}
                        </div>
                      </div>

                      {/* Articles commandés */}
                      <div>
                        <h4 className="font-medium text-sm mb-2 text-muted-foreground">Articles commandés</h4>
                        {order.items && order.items.length > 0 ? (
                          <div className="space-y-2">
                            {order.items.map((item, index) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-beige-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 bg-white rounded-lg overflow-hidden flex-shrink-0">
                                    <img
                                      src={item.images?.[0] || '/images/placeholder.svg'}
                                      alt={item.name || 'Produit'}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div>
                                    <p className="font-medium text-sm">{item.name || 'Produit inconnu'}</p>
                                    <p className="text-xs text-muted-foreground">
                                      Taille {item.selectedSize || 'N/A'} × {item.quantity || 1}
                                    </p>
                                  </div>
                                </div>
                                <p className="font-semibold text-sm">
                                  {((item.price || 0) * (item.quantity || 1)).toLocaleString()} FCFA
                                </p>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground">Aucun article trouvé</p>
                        )}
                        <div className="mt-3 pt-2 border-t flex justify-between font-semibold">
                          <span>Total</span>
                          <span className="text-gold-500">{order.total_price?.toLocaleString() || '0'} FCFA</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}