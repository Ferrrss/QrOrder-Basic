import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ShoppingCart, Plus, Minus, ArrowLeft, Phone, MessageCircle, Loader2, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Sheet } from '@/components/ui/Sheet'
import { useCartStore } from '@/stores/cartStore'
import { useMenuData } from '@/hooks/useMenuData'
import { supabase } from '@/lib/supabase'
import { RESTAURANT } from '@/lib/constants'
import type { Product } from '@/types'

export function MenuPage() {
  const [searchParams] = useSearchParams()
  const tableToken = searchParams.get('table')
  
  const { categories, products, loading } = useMenuData()
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [cartOpen, setCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [productNotes, setProductNotes] = useState('')
  const [tableError, setTableError] = useState<string | null>(null)
  const [tableNumber, setTableNumber] = useState<string | null>(null)

  const { items, addItem, updateQuantity, getTotal, getItemCount } = useCartStore()

  useEffect(() => {
    async function validateTable() {
      if (!tableToken) {
        setTableError('Código QR inválido. Por favor escanea el código de la mesa.')
        return
      }

      const { data: table, error } = await supabase
        .from('tables')
        .select('table_number, qr_token, is_active')
        .eq('qr_token', tableToken)
        .eq('is_active', true)
        .single()

      if (error || !table) {
        setTableError('Mesa no encontrada. Por favor escanea el código QR de una mesa válida.')
        setTableNumber(null)
      } else {
        setTableNumber(table.table_number)
        setTableError(null)
      }
    }

    validateTable()
  }, [tableToken])

  if (tableError) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center p-4">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Código QR Inválido</h1>
          <p className="text-gray-600 mb-6">{tableError}</p>
          <Link to="/">
            <Button>Volver al inicio</Button>
          </Link>
        </div>
      </div>
    )
  }

  const firstCategory = categories[0]?.id || null
  const activeCategory = selectedCategory || firstCategory

  const filteredProducts = activeCategory
    ? products.filter(p => p.category_id === activeCategory)
    : products

  const openProductModal = (product: Product) => {
    setSelectedProduct(product)
    setQuantity(1)
    setProductNotes('')
  }

  const addToCart = () => {
    if (selectedProduct) {
      addItem(selectedProduct, quantity, productNotes)
      setSelectedProduct(null)
    }
  }

  const formatPrice = (price: number) => `S/. ${price.toFixed(2)}`

  return (
    <div className="min-h-screen bg-cream pb-32">
      <header className="bg-teal text-white p-4 sticky top-0 z-40 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold">{RESTAURANT.name}</h1>
            {tableNumber && !tableError && (
              <p className="text-sm text-white/80">Mesa {tableNumber}</p>
            )}
          </div>
          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2 bg-white/20 rounded-full hover:bg-white/30 transition-colors"
          >
            <ShoppingCart className="w-6 h-6" />
            {getItemCount() > 0 && (
              <span className="absolute -top-1 -right-1 bg-goldenrod text-teal text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {getItemCount()}
              </span>
            )}
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto p-4">
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-peru" />
          </div>
        ) : (
          <>
        <div className="flex gap-2 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-peru text-white shadow-md'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-peru'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          {filteredProducts.map((product) => (
            <Card key={product.id} variant="elevated" className="overflow-hidden">
              <div className="aspect-video relative">
                {product.image_url ? (
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-peru-light/30 flex items-center justify-center">
                    <span className="text-4xl">🍽️</span>
                  </div>
                )}
              </div>
              <CardContent className="p-3">
                <h3 className="font-semibold text-gray-800">{product.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                  {product.description}
                </p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-peru font-bold text-lg">
                    {formatPrice(product.price)}
                  </span>
                  <Button
                    size="sm"
                    onClick={() => openProductModal(product)}
                    className="flex items-center gap-1"
                  >
                    <Plus className="w-4 h-4" />
                    Agregar
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
          </>
        )}
      </div>

      <Sheet open={cartOpen} onClose={() => setCartOpen(false)} title="Tu Pedido">
        <div className="space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>Tu pedido está vacío</p>
            </div>
          ) : (
            <>
              {items.map((item) => (
                <div
                  key={item.product.id}
                  className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <h4 className="font-medium">{item.product.name}</h4>
                    <p className="text-sm text-gray-500">
                      {formatPrice(item.product.price)} c/u
                    </p>
                    {item.notes && (
                      <p className="text-xs text-gray-400 mt-1">Nota: {item.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                      className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-medium w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                      className="p-1 rounded-full bg-gray-200 hover:bg-gray-300"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{formatPrice(item.product.price * item.quantity)}</p>
                  </div>
                </div>
              ))}

              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between text-lg font-bold mb-4">
                  <span>Total:</span>
                  <span className="text-peru">{formatPrice(getTotal())}</span>
                </div>
                <a
                  href={`/checkout?table=${tableNumber || ''}`}
                  className="block"
                >
                  <Button className="w-full" size="lg">
                    Confirmar Pedido
                  </Button>
                </a>
              </div>
            </>
          )}
        </div>
      </Sheet>

      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setSelectedProduct(null)}
          />
          <div className="relative bg-white rounded-t-2xl sm:rounded-xl w-full sm:max-w-md max-h-[80vh] overflow-y-auto">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-2 bg-gray-100 rounded-full z-10"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            {selectedProduct.image_url && (
              <img
                src={selectedProduct.image_url}
                alt={selectedProduct.name}
                className="w-full h-48 sm:h-64 object-cover"
              />
            )}
            <div className="p-4">
              <h2 className="text-2xl font-bold text-gray-800">{selectedProduct.name}</h2>
              <p className="text-gray-500 mt-2">{selectedProduct.description}</p>
              <p className="text-peru font-bold text-2xl mt-4">
                {formatPrice(selectedProduct.price)}
              </p>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cantidad
                </label>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="p-2 rounded-full bg-gray-200 hover:bg-gray-300"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <span className="text-xl font-semibold w-12 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(quantity + 1)}
                    className="p-2 rounded-full bg-gray-200 hover:bg-gray-300"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas (opcional)
                </label>
                <textarea
                  value={productNotes}
                  onChange={(e) => setProductNotes(e.target.value)}
                  placeholder="Sin cebolla, extra picante, etc."
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg resize-none"
                  rows={2}
                />
              </div>

              <Button onClick={addToCart} className="w-full mt-4" size="lg">
                Agregar al pedido - {formatPrice(selectedProduct.price * quantity)}
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 bg-white border-t p-3 flex justify-around">
        <a href={`tel:${RESTAURANT.phone}`} className="flex flex-col items-center text-gray-600">
          <Phone className="w-5 h-5" />
          <span className="text-xs mt-1">Llamar</span>
        </a>
        <a
          href={`https://wa.me/${RESTAURANT.whatsapp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center text-green-600"
        >
          <MessageCircle className="w-5 h-5" />
          <span className="text-xs mt-1">WhatsApp</span>
        </a>
      </div>
    </div>
  )
}