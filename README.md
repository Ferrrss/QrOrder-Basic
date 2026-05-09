# QrOrder System

A digital menu and order management system for restaurants using QR codes. Customers scan a table's QR code to view the menu and place orders. Admins manage orders, menus, and tables through a protected dashboard.

## Features

### Customer Features
- **QR Code Menu Access**: Scan table QR code to access the menu
- **Table Validation**: Invalid QR codes show an error message
- **Shopping Cart**: Add items with quantity and notes
- **Order Confirmation**: Confirm orders with total preview
- **Real-time Order Tracking**: View order status updates in real-time
- **Offline Fallback**: Polling backup if real-time connection fails

### Admin Features
- **Order Management**: View and update order status (pending → confirmed → preparing → ready → delivered)
- **Menu Management**: Add/edit/delete categories and products
- **Table Management**: Generate QR codes for tables
- **Authentication**: Secure admin login with Supabase Auth

### Technical Features
- **Real-time Updates**: Supabase Realtime for instant status changes
- **Error Boundaries**: Graceful error handling across the app
- **Responsive Design**: Works on mobile and desktop
- **Row Level Security**: Database-level access control

## Tech Stack

- **Frontend**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand (with localStorage persistence)
- **Backend**: Supabase (PostgreSQL, Auth, Realtime)
- **Routing**: React Router v7

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm (or npm/yarn)
- Supabase project (local or cloud)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd system-order-qr
```

2. Install dependencies:
```bash
pnpm install
```

3. Configure restaurant info:

Edit `src/lib/constants.ts` and update these values:
```typescript
export const RESTAURANT = {
  name: 'Your Restaurant Name',
  slug: 'your-restaurant-slug',
  phone: '+1234567890',      // Your phone number
  whatsapp: '1234567890',    // WhatsApp number (without +)
  address: 'Your address',
}
```

4. Configure Supabase:

Create a `.env` file in the project root:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

5. Set up the database:

Run the migration file in Supabase SQL Editor:
```bash
supabase/migrations/20250507000000_initial_schema.sql
```

6. Enable Realtime:

In Supabase Dashboard:
- Go to Database → Table Editor → `orders`
- Click "Enable Realtime"

### Development

Start the development server:
```bash
pnpm dev
```

Open http://localhost:5173/menu

### Production Build

```bash
pnpm build
```

The build output will be in the `dist/` directory.

## Project Structure

```
src/
├── pages/                 # Route pages
│   ├── LandingPage.tsx   # Redirects to /menu
│   ├── MenuPage.tsx      # Customer menu (table-validated)
│   ├── CheckoutPage.tsx # Order confirmation
│   ├── OrderPage.tsx     # Real-time order tracking
│   ├── LoginPage.tsx     # Admin login
│   ├── DashboardPage.tsx # Admin order dashboard
│   ├── MenuManagerPage.tsx # Menu CRUD
│   └── TableManagerPage.tsx # QR code generation
├── components/
│   ├── ui/               # Reusable UI components
│   ├── ErrorBoundary.tsx # Error handling
│   └── CRUDModal.tsx     # Admin forms
├── hooks/                # Custom React hooks
├── stores/               # Zustand state stores
├── lib/                  # Utilities and config
└── types/                # TypeScript definitions
```

## User Flows

### Customer Flow
1. Scan QR code at table → `/menu?table={qr-table}`
2. View menu and add items to cart
3. Go to checkout → Confirm order
4. Redirect to order tracking page → View real-time status updates
5. Admin updates status → Customer sees updates instantly

### Admin Flow
1. Go to `/login` → Enter credentials
2. Dashboard shows all orders with status filters
3. Update order status (pending → confirmed → preparing → ready → delivered)
4. Manage menu: Add categories and products
5. Generate QR codes for new tables

## Supabase Configuration

### Required Tables
- `categories` - Menu categories
- `products` - Menu items
- `tables` - Restaurant tables with QR tokens
- `orders` - Customer orders
- `order_items` - Order line items

### RLS Policies
The migration file includes security policies:
- Public read for: categories, products, tables
- Public insert for: orders, order_items
- Authenticated update/delete for admin operations

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key |

## License

This project is intended for **educational purposes only**. If you wish to use it for commercial or other purposes, please request **permission**.