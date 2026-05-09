import { startTransition, useEffect, useState, useRef, useCallback } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Clock, CheckCircle, ChefHat, Utensils, Home, Loader2, WifiOff } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { supabase } from '@/lib/supabase'

const POLLING_INTERVAL_MS = 30000
const REALTIME_TIMEOUT_MS = 10000

interface OrderItem {
  product_name: string
  unit_price: number
  quantity: number
  subtotal: number
  notes?: string
}

interface OrderData {
  id: string
  order_number: string
  customer_name: string | null
  customer_phone: string | null
  table_number: string | null
  total: number
  status: string
  notes: string | null
  items: OrderItem[]
  created_at: string
  updated_at: string
}

const STATUS_STEPS = [
  { key: 'pending', label: 'Pedido recibido', icon: Clock, color: 'text-yellow-600' },
  { key: 'confirmed', label: 'Confirmado', icon: CheckCircle, color: 'text-blue-600' },
  { key: 'preparing', label: 'En preparación', icon: ChefHat, color: 'text-orange-600' },
  { key: 'ready', label: 'Listo para servir', icon: Utensils, color: 'text-green-600' },
  { key: 'delivered', label: 'Entregado', icon: Home, color: 'text-teal-600' },
]

export function OrderPage() {
  const { orderId } = useParams<{ orderId: string }>()
  const [order, setOrder] = useState<OrderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isRealtimeConnected, setIsRealtimeConnected] = useState<boolean | null>(null)
  
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  const orderStatusRef = useRef<string | null>(null)

  useEffect(() => {
    orderStatusRef.current = order?.status || null
  }, [order?.status])

  const fetchOrder = useCallback(async () => {
    if (!orderId) return
    
    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single()

      if (orderError || !orderData) {
        setError('Pedido no encontrado')
        return
      }

      const { data: items } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId)

      setOrder({
        ...orderData,
        items: items || [],
      })
    } catch {
      setError('Error al cargar el pedido')
    }
  }, [orderId])

  useEffect(() => {
    if (!orderId) return

    startTransition(() => {
      setLoading(true)
      setError(null)

      void fetchOrder().finally(() => {
        setLoading(false)
      })
    })
  }, [orderId, fetchOrder])

  useEffect(() => {
    if (!orderId) return
    if (orderStatusRef.current === 'delivered') return

    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
    }

    const setupChannel = () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
      }

      const channel = supabase
        .channel(`order-${orderId}`)
        .on('postgres_changes', {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        }, (payload) => {
          setOrder(prev => prev ? { ...prev, ...payload.new } : null)
        })
        .subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setIsRealtimeConnected(true)
          } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
            setIsRealtimeConnected(false)
          }
        })

      channelRef.current = channel
      return channel
    }

    const startPolling = () => {
      if (pollingRef.current) return
      
      setIsRealtimeConnected(false)
      pollingRef.current = setInterval(async () => {
        if (orderStatusRef.current === 'delivered') {
          if (pollingRef.current) {
            clearInterval(pollingRef.current)
            pollingRef.current = null
          }
          return
        }
        await fetchOrder()
      }, POLLING_INTERVAL_MS)
    }

    setupChannel()

    const realtimeTimeout = setTimeout(() => {
      if (isRealtimeConnected === null) {
        startPolling()
      }
    }, REALTIME_TIMEOUT_MS)

    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'hidden') {
        if (channelRef.current) {
          await channelRef.current.unsubscribe()
        }
      } else if (document.visibilityState === 'visible' && orderStatusRef.current !== 'delivered') {
        await fetchOrder()
        
        if (!pollingRef.current) {
          setupChannel()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      clearTimeout(realtimeTimeout)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      if (pollingRef.current) {
        clearInterval(pollingRef.current)
        pollingRef.current = null
      }
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current)
        channelRef.current = null
      }
    }
  }, [orderId, fetchOrder, isRealtimeConnected])

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-peru mx-auto mb-4" />
          <p className="text-gray-600">Cargando pedido...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">{error}</h1>
          <Link to="/menu">
            <Button>Volver al Menú</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Pedido no encontrado</h1>
          <Link to="/menu">
            <Button>Volver al Menú</Button>
          </Link>
        </div>
      </div>
    )
  }

  const currentStepIndex = STATUS_STEPS.findIndex(s => s.key === order.status) || 0

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-teal text-white p-4">
        <div className="flex items-center justify-between">
          <Link to="/menu" className="flex items-center gap-2 text-white">
            <ArrowLeft className="w-5 h-5" />
            <span>Volver</span>
          </Link>
          {isRealtimeConnected === false && order.status !== 'delivered' && (
            <div className="flex items-center gap-1 text-xs bg-yellow-500/20 px-2 py-1 rounded">
              <WifiOff className="w-3 h-3" />
              <span>Modo offline</span>
            </div>
          )}
        </div>
      </header>

      <div className="max-w-md mx-auto p-4">
        <div className="bg-white rounded-xl p-6 mb-6 shadow-lg">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Pedido #{order.order_number}</h1>
            <p className="text-gray-500 text-sm mt-1">
              {new Date(order.created_at).toLocaleString('es-PE', {
                dateStyle: 'medium',
                timeStyle: 'short',
              })}
            </p>
          </div>

          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />
            
            <div className="space-y-6 relative">
              {STATUS_STEPS.map((step, index) => {
                const Icon = step.icon
                const isCompleted = index <= currentStepIndex
                const isCurrent = index === currentStepIndex
                
                return (
                  <div key={step.key} className="flex items-center gap-4">
                    <div
                      className={`relative z-10 w-12 h-12 rounded-full flex items-center justify-center ${
                        isCompleted
                          ? 'bg-peru text-white'
                          : 'bg-gray-100 text-gray-400'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className={isCompleted ? 'text-gray-800' : 'text-gray-400'}>
                      <p className={`font-medium ${isCurrent ? 'text-peru' : ''}`}>
                        {step.label}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 mb-6">
          <h2 className="font-semibold text-gray-800 mb-3">Resumen</h2>
          <div className="space-y-2">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.quantity}x {item.product_name}
                  {item.notes && <span className="text-gray-400 text-xs ml-1">({item.notes})</span>}
                </span>
                <span className="font-medium">
                  S/. {item.subtotal.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t mt-3 pt-3 flex justify-between font-bold">
            <span>Total:</span>
            <span className="text-peru">S/. {order.total.toFixed(2)}</span>
          </div>
        </div>

        {order.customer_name && (
          <div className="bg-white rounded-xl p-4 mb-6">
            <p className="text-sm text-gray-500">Cliente:</p>
            <p className="font-medium">{order.customer_name}</p>
            {order.table_number && (
              <p className="text-sm text-gray-500 mt-1">Mesa: {order.table_number}</p>
            )}
          </div>
        )}

        <Link to="/menu" className="block">
          <Button variant="outline" className="w-full">
            Hacer Nuevo Pedido
          </Button>
        </Link>
      </div>
    </div>
  )
}