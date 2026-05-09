import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Utensils, LayoutGrid, QrCode, Plus, Edit2, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { CRUDModal } from '@/components/CRUDModal'
import { useAdminData } from '@/hooks/useAdminData'
import { useAuth } from '@/hooks/useAuth'

type ModalType = 'addCategory' | 'editCategory' | 'addProduct' | 'editProduct' | null

export function MenuManagerPage() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const { categories, products, loading, addCategory, updateCategory, deleteCategory, addProduct, updateProduct, deleteProduct } = useAdminData()
  
  const [modalType, setModalType] = useState<ModalType>(null)
  const [selectedCategory, setSelectedCategory] = useState<{ id: string; name: string; sort_order: number } | null>(null)
  const [selectedProduct, setSelectedProduct] = useState<{
    id: string
    category_id: string
    name: string
    description: string
    price: number
    image_url: string
  } | null>(null)

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [navigate, user])

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const handleAddCategory = async (values: Record<string, string | number>) => {
    await addCategory(values.name as string, values.sort_order as number)
  }

  const handleEditCategory = async (values: Record<string, string | number>) => {
    if (selectedCategory) {
      await updateCategory(selectedCategory.id, values.name as string, values.sort_order as number)
    }
  }

  const handleDeleteCategory = async (id: string) => {
    if (confirm('¿Eliminar esta categoría? También se eliminarán los productos asociados.')) {
      await deleteCategory(id)
    }
  }

  const handleAddProduct = async (values: Record<string, string | number>) => {
    await addProduct({
      category_id: values.category_id as string,
      name: values.name as string,
      description: values.description as string,
      price: values.price as number,
      image_url: values.image_url as string,
    })
  }

  const handleEditProduct = async (values: Record<string, string | number>) => {
    if (selectedProduct) {
      await updateProduct(selectedProduct.id, {
        category_id: values.category_id as string,
        name: values.name as string,
        description: values.description as string,
        price: values.price as number,
        image_url: values.image_url as string,
      })
    }
  }

  const handleDeleteProduct = async (id: string) => {
    if (confirm('¿Eliminar este producto?')) {
      await deleteProduct(id)
    }
  }

  const openEditCategory = (cat: { id: string; name: string; sort_order: number }) => {
    setSelectedCategory(cat)
    setModalType('editCategory')
  }

  const openEditProduct = (prod: {
    id: string
    category_id: string
    name: string
    description: string
    price: number
    image_url: string
  }) => {
    setSelectedProduct(prod)
    setModalType('editProduct')
  }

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
            <h1 className="text-xl font-bold">Gestión del Menú</h1>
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
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Categorías</h2>
          <Button onClick={() => setModalType('addCategory')} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nueva Categoría
          </Button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {categories.map((cat) => (
            <Card key={cat.id} variant="outlined" className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-gray-800">{cat.name}</span>
                <div className="flex gap-1">
                  <button 
                    onClick={() => openEditCategory({ id: cat.id, name: cat.name, sort_order: cat.sort_order })}
                    className="p-1 text-gray-400 hover:text-peru"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button 
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="p-1 text-gray-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {products.filter(p => p.category_id === cat.id).length} productos
              </p>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Productos</h2>
          <Button onClick={() => setModalType('addProduct')} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nuevo Producto
          </Button>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Producto</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Categoría</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Precio</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Estado</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-600">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((prod) => {
                const cat = categories.find(c => c.id === prod.category_id)
                return (
                  <tr key={prod.id} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {prod.image_url && (
                          <img src={prod.image_url} alt={prod.name} className="w-10 h-10 rounded-lg object-cover" />
                        )}
                        <div>
                          <p className="font-medium text-gray-800">{prod.name}</p>
                          <p className="text-xs text-gray-500 line-clamp-1">{prod.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600">{cat?.name || '-'}</td>
                    <td className="px-4 py-3 text-sm font-medium">S/. {prod.price.toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${prod.is_available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {prod.is_available ? 'Disponible' : 'No disponible'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-1">
                        <button 
                          onClick={() => openEditProduct({
                            id: prod.id,
                            category_id: prod.category_id,
                            name: prod.name,
                            description: prod.description || '',
                            price: prod.price,
                            image_url: prod.image_url || '',
                          })}
                          className="p-2 text-gray-400 hover:text-peru"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="p-2 text-gray-400 hover:text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <CRUDModal
        key={modalType}
        open={modalType === 'addCategory'}
        onClose={() => setModalType(null)}
        title="Nueva Categoría"
        fields={[
          { name: 'name', label: 'Nombre', type: 'text', required: true },
          { name: 'sort_order', label: 'Orden', type: 'number', required: true },
        ]}
        initialValues={{ name: '', sort_order: categories.length + 1 }}
        onSubmit={handleAddCategory}
      />

      <CRUDModal
        key={selectedCategory?.id || 'new-category'}
        open={modalType === 'editCategory'}
        onClose={() => { setModalType(null); setSelectedCategory(null) }}
        title="Editar Categoría"
        fields={[
          { name: 'name', label: 'Nombre', type: 'text', required: true },
          { name: 'sort_order', label: 'Orden', type: 'number', required: true },
        ]}
        initialValues={{
          name: selectedCategory?.name || '',
          sort_order: selectedCategory?.sort_order || 1,
        }}
        onSubmit={handleEditCategory}
      />

      <CRUDModal
        key={modalType}
        open={modalType === 'addProduct'}
        onClose={() => setModalType(null)}
        title="Nuevo Producto"
        fields={[
          { name: 'name', label: 'Nombre', type: 'text', required: true },
          { name: 'description', label: 'Descripción', type: 'text', required: true },
          { name: 'category_id', label: 'Categoría', type: 'select', options: categories.map(c => ({ value: c.id, label: c.name })), required: true },
          { name: 'price', label: 'Precio (S/.)', type: 'number', required: true },
          { name: 'image_url', label: 'URL de imagen', type: 'text' },
        ]}
        initialValues={{ name: '', description: '', category_id: '', price: 0, image_url: '' }}
        onSubmit={handleAddProduct}
      />

      <CRUDModal
        key={selectedProduct?.id || 'new-product'}
        open={modalType === 'editProduct'}
        onClose={() => { setModalType(null); setSelectedProduct(null) }}
        title="Editar Producto"
        fields={[
          { name: 'name', label: 'Nombre', type: 'text', required: true },
          { name: 'description', label: 'Descripción', type: 'text', required: true },
          { name: 'category_id', label: 'Categoría', type: 'select', options: categories.map(c => ({ value: c.id, label: c.name })), required: true },
          { name: 'price', label: 'Precio (S/.)', type: 'number', required: true },
          { name: 'image_url', label: 'URL de imagen', type: 'text' },
        ]}
        initialValues={{
          name: selectedProduct?.name || '',
          description: selectedProduct?.description || '',
          category_id: selectedProduct?.category_id || '',
          price: selectedProduct?.price || 0,
          image_url: selectedProduct?.image_url || '',
        }}
        onSubmit={handleEditProduct}
      />
    </div>
  )
}