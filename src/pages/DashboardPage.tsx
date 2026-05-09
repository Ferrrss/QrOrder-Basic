import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Utensils, LayoutGrid, QrCode, Clock, CheckCircle, ChefHat, Bell, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { useOrders } from '@/hooks/useOrders'
import { useAuth } from '@/hooks/useAuth'

const STATUS_OPTIONS = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled']
const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  preparing: 'En preparación',
  ready: 'Listo',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

export function DashboardPage() {
  const navigate = useNavigate()
  const { orders, loading, error, updateOrderStatus } = useOrders()
  const { user, signOut } = useAuth()
  const [selectedStatus, setSelectedStatus] = useState<string>('all')

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [navigate, user])

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const handleStatusUpdate = async (orderId: string, newStatus: string) => {
    await updateOrderStatus(orderId, newStatus)
  }

  const pendingCount = orders.filter(o => o.status === 'pending').length

  const filteredOrders = selectedStatus === 'all' 
    ? orders 
    : orders.filter(o => o.status === selectedStatus)

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-peru" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-teal text-white p-4 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">La Casa del Sabor - Admin</h1>
          </div>
          <nav className="flex items-center gap-2">
            <Link to="/admin" className="p-2 bg-white/20 rounded-lg hover:bg-white/30">
              <Utensils className="w-5 h-5" />
            </Link>
            <Link to="/admin/menu" className="p-2 bg-white/20 rounded-lg hover:bg-white/30">
              <LayoutGrid className="w-5 h-5" />
            </Link>
            <Link to="/admin/tables" className="p-2 bg-white/20 rounded-lg hover:bg-white/30">
              <QrCode className="w-5 h-5" />
            </Link>
            <button onClick={handleLogout} className="p-2 bg-white/20 rounded-lg hover:bg-white/30">
              <LogOut className="w-5 h-5" />
            </button>
          </nav>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-yellow-100 rounded-xl p-4 text-center">
            <Clock className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-yellow-800">{pendingCount}</p>
            <p className="text-sm text-yellow-700">Pendientes</p>
          </div>
          <div className="bg-orange-100 rounded-xl p-4 text-center">
            <ChefHat className="w-8 h-8 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-orange-800">
              {orders.filter(o => o.status === 'preparing').length}
            </p>
            <p className="text-sm text-orange-700">En preparación</p>
          </div>
          <div className="bg-green-100 rounded-xl p-4 text-center">
            <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-800">
              {orders.filter(o => o.status === 'ready').length}
            </p>
            <p className="text-sm text-green-700">Listos</p>
          </div>
          <div className="bg-blue-100 rounded-xl p-4 text-center">
            <Bell className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-800">
              {orders.filter(o => o.status === 'confirmed').length}
            </p>
            <p className="text-sm text-blue-700">Confirmados</p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm mb-6">
          <div className="p-4 border-b flex gap-2 overflow-x-auto">
            <button
              onClick={() => setSelectedStatus('all')}
              className={`px-4 py-2 rounded-full whitespace-nowrap ${
                selectedStatus === 'all' ? 'bg-peru text-white' : 'bg-gray-100 text-gray-700'
              }`}
            >
              Todos ({orders.length})
            </button>
            {STATUS_OPTIONS.filter(s => s !== 'cancelled').map(status => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-4 py-2 rounded-full whitespace-nowrap ${
                  selectedStatus === status ? 'bg-peru text-white' : 'bg-gray-100 text-gray-700'
                }`}
              >
                {STATUS_LABELS[status]} ({orders.filter(o => o.status === status).length})
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Utensils className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No hay pedidos</p>
            </div>
          ) : (
            filteredOrders.map(order => (
              <div key={order.id} className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  <div>
                    <h3 className="font-bold text-lg">#{order.order_number}</h3>
                    <p className="text-gray-500 text-sm">
                      {order.customer_name || 'Cliente'} - Mesa {order.table_number || '-'}
                    </p>
                    <p className="text-gray-400 text-xs">
                      {new Date(order.created_at).toLocaleString('es-PE')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        order.status === 'ready' ? 'success' :
                        order.status === 'preparing' ? 'warning' :
                        order.status === 'pending' ? 'warning' :
                        order.status === 'delivered' ? 'info' :
                        'default'
                      }
                    >
                      {STATUS_LABELS[order.status]}
                    </Badge>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 mb-4">
                  <div className="space-y-1">
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {item.quantity}x {item.product_name}
                          {item.notes && <span className="text-gray-400 text-xs ml-1">({item.notes})</span>}
                        </span>
                        <span className="text-gray-600">S/. {item.subtotal.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t mt-2 pt-2 flex justify-between font-bold">
                    <span>Total:</span>
                    <span className="text-peru">S/. {order.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {order.status === 'pending' && (
                    <Button size="sm" onClick={() => handleStatusUpdate(order.id, 'confirmed')}>
                      Confirmar
                    </Button>
                  )}
                  {order.status === 'confirmed' && (
                    <Button size="sm" onClick={() => handleStatusUpdate(order.id, 'preparing')}>
                      Iniciar Preparación
                    </Button>
                  )}
                  {order.status === 'preparing' && (
                    <Button size="sm" onClick={() => handleStatusUpdate(order.id, 'ready')}>
                      Marcar Listo
                    </Button>
                  )}
                  {order.status === 'ready' && (
                    <Button size="sm" onClick={() => handleStatusUpdate(order.id, 'delivered')}>
                      Entregado
                    </Button>
                  )}
                  {order.status !== 'delivered' && order.status !== 'cancelled' && (
                    <Button size="sm" variant="danger" onClick={() => handleStatusUpdate(order.id, 'cancelled')}>
                      Cancelar
                    </Button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}