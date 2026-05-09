import { useState, useEffect } from 'react'
import { supabase } from '@/lib/supabase'
import type { Category, Product } from '@/types'

interface DbCategory {
  id: string
  name: string
  sort_order: number
  is_active: boolean
  created_at: string
}

interface DbProduct {
  id: string
  category_id: string
  name: string
  description: string
  price: number
  image_url: string
  is_available: boolean
  created_at: string
}

export function useMenuData() {
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadData() {
      try {
        setError(null)

        const { data: cats, error: catError } = await supabase
          .from('categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order')

        if (catError) {
          throw new Error(catError.message)
        }

        if (!cats || cats.length === 0) {
          throw new Error('No categories found in database')
        }

        const { data: prods, error: prodError } = await supabase
          .from('products')
          .select('*')
          .eq('is_available', true)
          .order('name')

        if (prodError) {
          throw new Error(prodError.message)
        }

        if (!prods || prods.length === 0) {
          throw new Error('No products found in database')
        }

        setCategories(cats.map((c: DbCategory) => ({
          id: c.id,
          name: c.name,
          sort_order: c.sort_order,
          is_active: c.is_active,
          created_at: c.created_at,
        })))
        setProducts(prods.map((p: DbProduct) => ({
          id: p.id,
          category_id: p.category_id,
          name: p.name,
          description: p.description,
          price: p.price,
          image_url: p.image_url,
          is_available: p.is_available,
          created_at: p.created_at,
        })))
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to load menu data'
        setError(errorMessage)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  return { categories, products, loading, error }
}