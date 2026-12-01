import { api, asArray } from './api'
import type { QueryRequest, QueryResult } from '../types'

// Vanna returns { question, sql, results, explanation, confidence, exec_time_ms }
// results is an array of row objects e.g. [{ buyer: "X", total_revenue: 1000 }, ...]
// We map it to the QueryResult shape: { columns, rows, chart }

function mapVannaResponse(data: Record<string, unknown>, question: string): QueryResult {
  const results = asArray<Record<string, unknown>>(data.results ?? data)

  // Derive columns from first row keys
  const columns: string[] = results.length > 0 ? Object.keys(results[0]) : []

  // Rows as string arrays
  const rows: string[][] = results.map(row =>
    columns.map(col => {
      const v = row[col]
      if (v == null) return '—'
      if (typeof v === 'number') return Number.isInteger(v) ? String(v) : v.toLocaleString('en-US', { maximumFractionDigits: 2 })
      return String(v)
    })
  )

  // Auto-generate chart if there are exactly 2 columns and second is numeric
  let chart: QueryResult['chart'] = null
  if (columns.length === 2 && results.length > 0) {
    const valueKey = columns[1]
    const firstVal = results[0][valueKey]
    if (typeof firstVal === 'number') {
      chart = {
        type: 'bar',
        data: results.map(row => ({
          name:  String(row[columns[0]] ?? ''),
          value: Number(row[valueKey] ?? 0),
        })),
      }
    }
  }

  return {
    question:     String(data.question ?? question),
    sql:          String(data.sql ?? ''),
    confidence:   Number(data.confidence ?? 80),
    exec_time_ms: Number(data.exec_time_ms ?? 0),
    columns,
    rows,
    chart,
    explanation:  String(data.explanation ?? ''),
  }
}

export const queryService = {
  run: async (body: QueryRequest): Promise<QueryResult> => {
    console.log('[query] POST /query/ →', body)

    const res = await api.post('/query/', body, { timeout: 180000 })
    console.log('[query] response:', res.status, res.data)

    const data = res.data as Record<string, unknown>

    // If backend returned an error field, surface it
    if (data.error) {
      throw new Error(String(data.error))
    }

    return mapVannaResponse(data, body.question)
  },
}
