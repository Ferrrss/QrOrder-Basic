import { useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, MessageCircle, CheckCircle, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useCartStore } from '@/stores/cartStore'
import { useOrders } from '@/hooks/useOrders'
import { RESTAURANT } from '@/lib/constants'

export function CheckoutPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const tableNumber = searchParams.get('table')
  
  const { items, getTotal, clearCart } = useCartStore()
  const { createOrder } = useOrders()
  
  const [customerName, setCustomerName] = useState('')
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [orderId, setOrderId] = useState('')
  const [orderNumber, setOrderNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const formatPrice = (price: number) => `S/. ${price.toFixed(2)}`

  const handlePlaceOrder = async () => {
    if (!showConfirm) {
      setShowConfirm(true)
      return
    }

    setLoading(true)
    setShowConfirm(false)
    
    const result = await createOrder({
      customerName,
      tableNumber,
      items: items.map(item => ({
        product: item.product,
        quantity: item.quantity,
        notes: item.notes,
      })),
      total: getTotal(),
    })

    setLoading(false)

    if (result.error) {
      alert('Error al crear el pedido. Intenta de nuevo.')
      return
    }

    setOrderId(result.id)
    setOrderNumber(result.orderNumber)
    setOrderPlaced(true)
    clearCart()
  }

  const handleConfirmCancel = () => {
    setShowConfirm(false)
  }

  if (orderPlaced) {
    const orderMessage = encodeURIComponent(
      `*Nuevo Pedido #${orderNumber}*\n\n` +
      `*Cliente:* ${customerName || 'Cliente'}\n` +
      `*Mesa:* ${tableNumber || 'Sin asignar'}\n\n` +
      `*Pedido:*\n${items.map(i => `• ${i.quantity}x ${i.product.name} - S/.${(i.product.price * i.quantity).toFixed(2)}`).join('\n')}\n\n` +
      `*Total:* S/.${getTotal().toFixed(2)}`
    )

    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">¡Pedido Confirmado!</h1>
          <p className="text-gray-600 mb-4">
            Tu pedido #{orderNumber.slice(-6)} ha sido enviado a cocina
          </p>
          
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500">Tiempo estimado:</p>
            <p className="text-xl font-bold text-peru">15-20 minutos</p>
          </div>

          <a
            href={`https://wa.me/${RESTAURANT.whatsapp}?text=${orderMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="block mb-4"
          >
            <Button variant="outline" className="w-full flex items-center justify-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Confirmar por WhatsApp
            </Button>
          </a>

          <Button
            onClick={() => navigate(`/order/${orderId}`)}
            className="w-full"
          >
            Ver Estado del Pedido
          </Button>
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Tu pedido está vacío</h1>
          <Link to="/menu">
            <Button>Volver al Menú</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-cream">
      <header className="bg-teal text-white p-4">
        <Link to={`/menu${tableNumber ? `?table=${tableNumber}` : ''}`} className="flex items-center gap-2 text-white">
          <ArrowLeft className="w-5 h-5" />
          <span>Volver al menú</span>
        </Link>
      </header>

      <div className="max-w-md mx-auto p-4">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Confirmar Pedido</h1>

        <div className="bg-white rounded-xl p-4 mb-4">
          <h2 className="font-semibold text-gray-800 mb-3">Resumen del pedido</h2>
          <div className="space-y-2">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between text-sm">
                <span className="text-gray-600">
                  {item.quantity}x {item.product.name}
                  {item.notes && <span className="text-gray-400 text-xs ml-1">({item.notes})</span>}
                </span>
                <span className="font-medium">
                  {formatPrice(item.product.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="border-t mt-3 pt-3 flex justify-between font-bold text-lg">
            <span>Total:</span>
            <span className="text-peru">{formatPrice(getTotal())}</span>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 mb-4">
          <h2 className="font-semibold text-gray-800 mb-3">Datos del cliente</h2>
          <Input
            label="Nombre (opcional)"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Ingresa tu nombre"
          />
          {tableNumber && (
            <p className="text-sm text-gray-500 mt-2">Mesa: {tableNumber}</p>
          )}
        </div>

        <Button 
          onClick={handlePlaceOrder} 
          className="w-full" 
          size="lg"
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Procesando...
            </>
          ) : showConfirm ? (
            'Confirmar Ahora'
          ) : (
            'Confirmar Pedido'
          )}
        </Button>

        {showConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-sm w-full">
              <h3 className="text-lg font-bold text-gray-800 mb-4">¿Confirmar pedido?</h3>
              <p className="text-gray-600 mb-6">
                Total a pagar: <span className="font-bold text-peru">{formatPrice(getTotal())}</span>
              </p>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={handleConfirmCancel}
                >
                  Cancelar
                </Button>
                <Button 
                  className="flex-1"
                  onClick={handlePlaceOrder}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirmar'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}