import { startTransition, useState, useEffect, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import type { Category, Product } from '@/types'

interface Table {
  id: string
  table_number: string
  qr_token: string
  capacity: number
  is_active: boolean
}

export function useAdminData() {
 const [data, setData] = useState<{
    categories: Category[]
    products: Product[]
    tables: Table[]
  }>({
    categories: [],
    products: [],
    tables: [],
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const [catsRes, prodsRes, tablesRes] = await Promise.all([
        supabase.from('categories').select('*').order('sort_order'),
        supabase.from('products').select('*').order('name'),
        supabase.from('tables').select('*').order('table_number'),
      ])

      if (catsRes.error) throw new Error(catsRes.error.message)
      if (prodsRes.error) throw new Error(prodsRes.error.message)
      if (tablesRes.error) throw new Error(tablesRes.error.message)

      if (!catsRes.data || catsRes.data.length === 0) {
        throw new Error('No categories found in database')
      }

      setData({
        categories: catsRes.data.map(c => ({
          id: c.id,
          name: c.name,
          sort_order: c.sort_order,
          is_active: c.is_active,
          created_at: c.created_at,
          updated_at: c.updated_at,
        })),

        products: prodsRes.data.map(p => ({
          id: p.id,
          category_id: p.category_id,
          name: p.name,
          description: p.description,
          price: p.price,
          image_url: p.image_url,
          is_available: p.is_available,
          created_at: p.created_at,
          updated_at: p.updated_at,
        })),

        tables: tablesRes.data || [],
      })
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load admin data'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    startTransition(() => {
      void loadData()
    })
  }, [loadData])

  const addCategory = async (name: string, sortOrder: number) => {
    const { data, error } = await supabase
      .from('categories')
      .insert({ name, sort_order: sortOrder, is_active: true })
      .select()
      .single()

    if (error) return { error: new Error(error.message) }
    await loadData()
    return { id: data.id, error: null }
  }

  const updateCategory = async (id: string, name: string, sortOrder: number) => {
    const { error } = await supabase
      .from('categories')
      .update({ name, sort_order: sortOrder, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) return { error: new Error(error.message) }
    await loadData()
    return { error: null }
  }

  const deleteCategory = async (id: string) => {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)

    if (error) return { error: new Error(error.message) }
    await loadData()
    return { error: null }
  }

  const addProduct = async (product: {
    category_id: string
    name: string
    description: string
    price: number
    image_url?: string
    is_available?: boolean
  }) => {
    const { data, error } = await supabase
      .from('products')
      .insert({ ...product, is_available: product.is_available ?? true })
      .select()
      .single()

    if (error) return { error: new Error(error.message) }
    await loadData()
    return { id: data.id, error: null }
  }

  const updateProduct = async (id: string, product: {
    category_id?: string
    name?: string
    description?: string
    price?: number
    image_url?: string
    is_available?: boolean
  }) => {
    const { error } = await supabase
      .from('products')
      .update({ ...product, updated_at: new Date().toISOString() })
      .eq('id', id)

    if (error) return { error: new Error(error.message) }
    await loadData()
    return { error: null }
  }

  const deleteProduct = async (id: string) => {
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id)

    if (error) return { error: new Error(error.message) }
    await loadData()
    return { error: null }
  }

  const addTable = async (tableNumber: string, capacity: number) => {
    const qrToken = `table-${Date.now().toString(36)}`
    const { data, error } = await supabase
      .from('tables')
      .insert({ table_number: tableNumber, qr_token: qrToken, capacity, is_active: true })
      .select()
      .single()

    if (error) return { error: new Error(error.message) }
    await loadData()
    return { id: data.id, error: null }
  }

  const deleteTable = async (id: string) => {
    const { error } = await supabase
      .from('tables')
      .delete()
      .eq('id', id)

    if (error) return { error: new Error(error.message) }
    await loadData()
    return { error: null }
  }

  return {
    categories: data.categories,
    products: data.products,
    tables: data.tables,
    loading,
    error,
    refresh: loadData,
    addCategory,
    updateCategory,
    deleteCategory,
    addProduct,
    updateProduct,
    deleteProduct,
    addTable,
    deleteTable,
  }
}