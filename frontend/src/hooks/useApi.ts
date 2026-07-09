import { useQuery, useMutation, keepPreviousData } from '@tanstack/react-query'
import { dashboardService, type DashboardResponse } from '../services/dashboard.service'
import { buyersService } from '../services/buyers.service'
import { suppliersService } from '../services/suppliers.service'
import { ordersService } from '../services/orders.service'
import { invoicesService } from '../services/invoices.service'
import { productsService } from '../services/products.service'
import { queryService } from '../services/query.service'
import type {
  BuyerListParams, SupplierListParams, SalesOrderListParams,
  InvoiceListParams, FinishedGoodsListParams, FinishedGoodsProductListParams, QueryRequest,
} from '../types'
import { finishedGoodsService } from '../services/finishedGoods.service'

// ── Dashboard ────────────────────────────────────────────────────────────────
export const useDashboard = () =>
  useQuery<DashboardResponse>({ queryKey: ['dashboard'], queryFn: dashboardService.getData, staleTime: 60_000 })

export const useDashboardInsights = () =>
  useQuery({ queryKey: ['dashboard', 'insights'], queryFn: dashboardService.getInsights, staleTime: 60_000 })

// ── Buyers ───────────────────────────────────────────────────────────────────
export const useBuyers = (params: BuyerListParams = {}) =>
  useQuery({
    queryKey: ['buyers', params],
    queryFn: () => buyersService.list(params),
    placeholderData: keepPreviousData,
  })

export const useBuyerInsights = () =>
  useQuery({ queryKey: ['buyers', 'insights'], queryFn: buyersService.getInsights, staleTime: 120_000 })

// ── Suppliers ────────────────────────────────────────────────────────────────
export const useSuppliers = (params: SupplierListParams = {}) =>
  useQuery({
    queryKey: ['suppliers', params],
    queryFn: () => suppliersService.list(params),
    placeholderData: keepPreviousData,
  })

export const useSupplierInsights = () =>
  useQuery({ queryKey: ['suppliers', 'insights'], queryFn: suppliersService.getInsights, staleTime: 120_000 })

// ── Orders ───────────────────────────────────────────────────────────────────
export const useOrders = (params: SalesOrderListParams = {}) =>
  useQuery({
    queryKey: ['orders', params],
    queryFn: () => ordersService.list(params),
    placeholderData: keepPreviousData,
  })

export const useOrderInsights = () =>
  useQuery({ queryKey: ['orders', 'insights'], queryFn: ordersService.getInsights, staleTime: 120_000 })

// ── Invoices ─────────────────────────────────────────────────────────────────
export const useInvoices = (params: InvoiceListParams = {}) =>
  useQuery({
    queryKey: ['invoices', params],
    queryFn: () => invoicesService.list(params),
    placeholderData: keepPreviousData,
  })

export const useInvoiceInsights = () =>
  useQuery({ queryKey: ['invoices', 'insights'], queryFn: invoicesService.getInsights, staleTime: 120_000 })

// ── Finished Goods ───────────────────────────────────────────────────────────
export const useFinishedGoods = (params: FinishedGoodsListParams = {}) =>
  useQuery({
    queryKey: ['finished-goods', params],
    queryFn: () => finishedGoodsService.list(params),
    placeholderData: keepPreviousData,
  })

export const useFinishedGoodsInsights = () =>
  useQuery({ queryKey: ['finished-goods', 'insights'], queryFn: finishedGoodsService.getInsights, staleTime: 120_000 })

// ── Products (─────────────────────────────────────────────────────────────────
export const useProducts = (params: FinishedGoodsProductListParams = {}) =>
  useQuery({
    queryKey: ['products', params],
    queryFn: () => productsService.list(params),
    placeholderData: keepPreviousData,
  })

export const useProductSearch = (q: string) =>
  useQuery({
    queryKey: ['products', 'search', q],
    queryFn: () => productsService.search(q),
    enabled: q.trim().length > 0,
    staleTime: 30_000,
  })

export const useProductInsights = () =>
  useQuery({ queryKey: ['products', 'insights'], queryFn: productsService.getInsights, staleTime: 120_000 })

export const useImageSearch = () => {
  const m = useMutation({ mutationFn: (file: File) => productsService.imageSearch(file) })
  // Provide `isPending` alias for historical usage in components.
  // `isPending` maps to react-query's `isLoading` for mutations.
  return Object.assign(m, { isPending: m.isLoading })
}

// ── AI Query ─────────────────────────────────────────────────────────────────
export const useRunQuery = () =>
  useMutation({ mutationFn: (body: QueryRequest) => queryService.run(body) })
