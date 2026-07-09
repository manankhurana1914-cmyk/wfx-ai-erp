import { api, normalisePage, buildParams, asArray } from './api'
import type { SalesInvoice, InvoiceListParams, PaginatedResponse, AiInsight } from '../types'

const emptyPage = (params: InvoiceListParams = {}): PaginatedResponse<SalesInvoice> => ({
  data: [],
  total: 0,
  page: params.page ?? 1,
  page_size: params.page_size ?? 10,
  total_pages: 1,
})

export const invoicesService = {
  list: async (params: InvoiceListParams = {}): Promise<PaginatedResponse<SalesInvoice>> => {
    try {
      const res = await api.get('/invoices/', { params: buildParams(params) })
      return normalisePage<SalesInvoice>(res.data)
    } catch {
      return emptyPage(params)
    }
  },
  get: async (id: string): Promise<SalesInvoice> => {
    return (await api.get(`/invoices/${id}`)).data
  },
  getInsights: async (): Promise<AiInsight[]> => {
    try {
      return asArray<AiInsight>((await api.get('/invoices/insights')).data)
    } catch {
      return []
    }
  },
}
