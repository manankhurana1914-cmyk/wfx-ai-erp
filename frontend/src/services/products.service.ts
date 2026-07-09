import { api, normalisePage, buildParams, asArray } from './api'
import type { FinishedGoodsProduct, FinishedGoodsProductListParams, PaginatedResponse, AiInsight, ImageSearchResult } from '../types'

export const productsService = {
  list: async (params: FinishedGoodsProductListParams = {}): Promise<PaginatedResponse<FinishedGoodsProduct>> => {
    const res = await api.get('/products', { params: buildParams(params) })
    return normalisePage<FinishedGoodsProduct>(res.data)
  },

  search: async (q: string): Promise<FinishedGoodsProduct[]> => {
    const res = await api.get('/products/search', { params: { q } })
    return asArray<FinishedGoodsProduct>(res.data)
  },

  getInsights: async (): Promise<AiInsight[]> => {
    try {
      return asArray<AiInsight>((await api.get('/products/insights')).data)
    } catch {
      return []
    }
  },

  imageSearch: async (file: File): Promise<ImageSearchResult[]> => {
    const form = new FormData()
    form.append('file', file)
    const res = await api.post('/products/image-search', form, {
      timeout: 120000,
    })
    return asArray<ImageSearchResult>(res.data)
  },
}
