export interface Category {
  id: string
  name: string
  sort_order: number
  is_active: boolean
  created_at: string
}

export interface Product {
  id: string
  category_id: string
  name: string
  description: string | null
  price: number
  image_url: string | null
  is_available: boolean
  created_at: string
  category?: Category
}

export interface Table {
  id: string
  table_number: string
  qr_token: string
  capacity: number
  created_at: string
}

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled'

export interface Order {
  id: string
  table_id: string | null
  table?: Table
  customer_name: string | null
  customer_phone: string | null
  status: OrderStatus
  total_amount: number
  notes: string | null
  created_at: string
  updated_at: string
  order_items?: OrderItem[]
}

export interface OrderItem {
  id: string
  order_id: string
  product_id: string
  product?: Product
  quantity: number
  unit_price: number
  subtotal: number
  notes: string | null
  created_at: string
}

export interface CartItem {
  product: Product
  quantity: number
  notes?: string
}

export interface Restaurant {
  id: string
  name: string
  slug: string
  phone: string | null
  whatsapp: string | null
  logo_url: string | null
}