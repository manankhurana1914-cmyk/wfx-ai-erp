import { createBrowserRouter, Navigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { AppLayout } from '@/components/layouts/AppLayout'
import { Skeleton } from '@/components/ui/Skeleton'

const Dashboard = lazy(() => import('@/pages/Dashboard'))
const AIQuery = lazy(() => import('@/pages/AIQuery'))
const ProductSearch = lazy(() => import('@/pages/ProductSearch'))
const ImageSearch = lazy(() => import('@/pages/ImageSearch'))
const FinishedGoods = lazy(() => import('@/pages/FinishedGoods'))
const Suppliers = lazy(() => import('@/pages/Suppliers'))
const Buyers = lazy(() => import('@/pages/Buyers'))
const SalesOrders = lazy(() => import('@/pages/SalesOrders'))
const Invoices = lazy(() => import('@/pages/Invoices'))
const Settings = lazy(() => import('@/pages/Settings'))

function PageLoader() {
  return (
    <div className="space-y-4 p-6">
      <Skeleton className="h-7 w-48" />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24 rounded-[8px]" />)}
      </div>
      <Skeleton className="h-64 rounded-[8px]" />
    </div>
  )
}

function wrap(Component) {
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  )
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard', element: wrap(Dashboard) },
      { path: 'ai-query', element: wrap(AIQuery) },
      { path: 'product-search', element: wrap(ProductSearch) },
      { path: 'image-search', element: wrap(ImageSearch) },
      { path: 'finished-goods', element: wrap(FinishedGoods) },
      { path: 'suppliers', element: wrap(Suppliers) },
      { path: 'buyers', element: wrap(Buyers) },
      { path: 'orders', element: wrap(SalesOrders) },
      { path: 'invoices', element: wrap(Invoices) },
      { path: 'settings', element: wrap(Settings) },
    ],
  },
])
