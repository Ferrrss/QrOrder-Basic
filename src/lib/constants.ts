export const RESTAURANT = {
  name: 'QrOrder System',
  slug: 'qrorder-system',
  phone: '+{you-prefije}{you-phone}',
  whatsapp: '{you-phone}',
  address: '{you-address}',
}

export const COLORS = {
  primary: '#CD853F',
  primaryLight: '#D4A574',
  primaryDark: '#A0522D',
  secondary: '#8B4513',
  accent: '#DAA520',
  cream: '#FFFDD0',
  teal: '#1F4E4E',
  tealLight: '#2D6A6A',
  success: '#2E7D32',
  warning: '#F57C00',
  error: '#D32F2F',
  muted: '#6B7280',
  mutedLight: '#9CA3AF',
}

export const ORDER_STATUS_LABELS: Record<string, { label: string; color: string }> = {
  pending: { label: 'Pendiente', color: 'bg-yellow-100 text-yellow-800' },
  confirmed: { label: 'Confirmado', color: 'bg-blue-100 text-blue-800' },
  preparing: { label: 'En preparación', color: 'bg-orange-100 text-orange-800' },
  ready: { label: 'Listo', color: 'bg-green-100 text-green-800' },
  delivered: { label: 'Entregado', color: 'bg-gray-100 text-gray-800' },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800' },
}