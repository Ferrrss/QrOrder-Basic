import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { LogOut, Utensils, LayoutGrid, QrCode, Plus, Download, Trash2, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { CRUDModal } from '@/components/CRUDModal'
import { QRCodeSVG } from 'qrcode.react'
import { useAdminData } from '@/hooks/useAdminData'
import { useAuth } from '@/hooks/useAuth'

const BASE_URL = typeof window !== 'undefined' 
  ? `${window.location.protocol}//${window.location.host}/menu` 
  : '/menu'

export function TableManagerPage() {
  const navigate = useNavigate()
  const { user, signOut } = useAuth()
  const { tables, loading, addTable, deleteTable } = useAdminData()
  
  const [showAddTable, setShowAddTable] = useState(false)

  useEffect(() => {
    if (!user) {
      navigate('/login')
    }
  }, [navigate, user])

  const handleLogout = async () => {
    await signOut()
    navigate('/login')
  }

  const getMenuUrl = (token: string) => {
    return `${BASE_URL}?table=${token}`
  }

  const downloadQR = (tableNumber: string, token: string) => {
    const svg = document.getElementById(`qr-${token}`)
    if (!svg) return

    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      canvas.width = img.width * 3
      canvas.height = img.height * 3
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height)
      
      const link = document.createElement('a')
      link.download = `Mesa-${tableNumber}-QR.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    }

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)))
  }

  const handleAddTable = async (values: Record<string, string | number>) => {
    await addTable(values.table_number as string, values.capacity as number)
    setShowAddTable(false)
  }

  const handleDeleteTable = async (id: string) => {
    if (confirm('¿Eliminar esta mesa?')) {
      await deleteTable(id)
    }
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
            <h1 className="text-xl font-bold">Gestión de Mesas</h1>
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
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Códigos QR por Mesa</h2>
            <p className="text-gray-500 mt-1">Imprime y pega estos códigos en cada mesa</p>
          </div>
          <Button onClick={() => setShowAddTable(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Nueva Mesa
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tables.map((table) => (
            <Card key={table.id} variant="elevated" className="overflow-hidden">
              <div className="bg-teal text-white p-3 text-center">
                <h3 className="text-xl font-bold">Mesa {table.table_number}</h3>
              </div>
              <CardContent className="p-6">
                <div className="flex justify-center mb-4">
                  <div className="bg-white p-2 rounded-xl border-2 border-gray-100">
                    <QRCodeSVG
                      id={`qr-${table.qr_token}`}
                      value={getMenuUrl(table.qr_token)}
                      size={160}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                </div>
                <p className="text-center text-sm text-gray-500 mb-4">
                  Capacidad: {table.capacity} personas
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1 flex items-center justify-center gap-2"
                    onClick={() => downloadQR(table.table_number, table.qr_token)}
                  >
                    <Download className="w-4 h-4" />
                    Descargar
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="p-2"
                    onClick={() => handleDeleteTable(table.id)}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-8 bg-blue-50 rounded-xl p-6">
          <h3 className="font-semibold text-blue-800 mb-2">📋 Instrucciones</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-blue-700">
            <li>Descarga el código QR de cada mesa</li>
            <li>Imprime los códigos en papel resistente (preferiblemente laminado)</li>
            <li>Pega cada código en la mesa correspondiente</li>
            <li>Los clientes escanean el código con su cámara o app de WhatsApp</li>
            <li>Serán redirigidos automáticamente al menú digital</li>
          </ol>
        </div>
      </div>

      <CRUDModal
        key="add-table"
        open={showAddTable}
        onClose={() => setShowAddTable(false)}
        title="Nueva Mesa"
        fields={[
          { name: 'table_number', label: 'Número de Mesa', type: 'text', required: true },
          { name: 'capacity', label: 'Capacidad (personas)', type: 'number', required: true },
        ]}
        initialValues={{ table_number: '', capacity: 4 }}
        onSubmit={handleAddTable}
      />
    </div>
  )
}