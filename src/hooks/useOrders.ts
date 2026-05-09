import { useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Product } from '@/types'

interface OrderItem {
  id?: string
  order_id?: string
  product_id: string
  product_name: string
  unit_price: number
  quantity: number
  subtotal: number
  notes?: string
}

interface Order {
  id: string
  order_number: string
  customer_name: string | null
  customer_phone: string | null
  table_id: string | null
  table_number: string | null
  total: number
  status: string
  notes: string | null
  items: OrderItem[]
  created_at: string
  updated_at: string
}

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })

      if (ordersError) {
        throw new Error(ordersError.message)
      }

      if (!ordersData || ordersData.length === 0) {
        setOrders([])
        setLoading(false)
        return
      }

      const { data: itemsData, error: itemsError } = await supabase
        .from('order_items')
        .select('*')

      if (itemsError) {
        throw new Error(itemsError.message)
      }

      const ordersWithItems = ordersData.map(order => ({
        ...order,
        items: itemsData?.filter(item => item.order_id === order.id) || [],
      }))

      setOrders(ordersWithItems)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load orders'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
  void (async () => {
    await loadOrders()
  })()
}, [loadOrders])

  useEffect(() => {
    const channel = supabase
      .channel('orders-changes')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'orders',
      }, () => {
        loadOrders()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [loadOrders])

  const createOrder = async (orderData: {
    customerName: string
    customerPhone?: string
    tableNumber: string | null
    items: Array<{
      product: Product
      quantity: number
      notes?: string
    }>
    total: number
    notes?: string
  }) => {
    try {
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`

      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          order_number: orderNumber,
          customer_name: orderData.customerName || 'Cliente',
          customer_phone: orderData.customerPhone || null,
          table_number: orderData.tableNumber,
          total: orderData.total,
          status: 'pending',
          notes: orderData.notes || null,
        })
        .select()
        .single()

      if (orderError) {
        throw new Error(orderError.message)
      }

      const orderItems = orderData.items.map(item => ({
        order_id: order.id,
        product_id: item.product.id,
        product_name: item.product.name,
        unit_price: item.product.price,
        quantity: item.quantity,
        subtotal: item.product.price * item.quantity,
        notes: item.notes || null,
      }))

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) {
        throw new Error(itemsError.message)
      }

      await loadOrders()
      return { id: order.id, orderNumber: order.order_number, error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create order'
      return { error: new Error(errorMessage) }
    }
  }

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', orderId)

      if (error) {
        throw new Error(error.message)
      }

      await loadOrders()
      return { error: null }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update order'
      return { error: new Error(errorMessage) }
    }
  }

  // const getOrderById = async (orderId: string): Promise<Order | null> => {
  //   try {
  //     const { data: order, error } = await supabase
  //       .from('orders')
  //       .select('*')
  //       .eq('id', orderId)
  //       .single()

  //     if (error || !order) return null

  //     const { data: items } = await supabase
  //       .from('order_items')
  //       .select('*')
  //       .eq('order_id', orderId)

  //     return {
  //       ...order,
  //       items: items || [],
  //     }
  //   } catch (err) {
  //     console.error('Error fetching order:', err)
  //     return null
  //   }
  // }

  return {
    orders,
    loading,
    error,
    refresh: loadOrders,
    createOrder,
    updateOrderStatus,
    // getOrderById,
  }
}