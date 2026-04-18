'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api'

type DailyReport = {
  date: string
  totalTransactions: number
  totalAmount: number
  successCount: number
  failedCount: number
}

export default function AnalyticsPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadReport()
    }
  }, [user, selectedDate])

  const loadReport = async () => {
    setDataLoading(true)
    const result = await apiClient.getDailyReport(selectedDate)
    if (result.success && result.data) {
      setDailyReport(result.data)
    }
    setDataLoading(false)
  }

  if (loading || !user) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center space-x-4">
            <a href="/dashboard" className="text-gray-500 hover:text-gray-700">← Dashboard</a>
            <h1 className="text-xl font-bold text-gray-900">Analytics</h1>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Date selector */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Select Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border rounded-lg"
          />
        </div>

        {/* Report cards */}
        {dataLoading ? (
          <div className="text-center py-8 text-gray-500">Loading report...</div>
        ) : dailyReport ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white rounded-xl shadow p-6">
              <div className="text-sm font-medium text-gray-500">Total Transactions</div>
              <div className="mt-2 text-3xl font-bold text-gray-900">
                {dailyReport.totalTransactions}
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="text-sm font-medium text-gray-500">Total Amount</div>
              <div className="mt-2 text-3xl font-bold text-gray-900">
                {dailyReport.totalAmount?.toLocaleString() ?? 0} VND
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="text-sm font-medium text-gray-500">Success</div>
              <div className="mt-2 text-3xl font-bold text-green-600">
                {dailyReport.successCount ?? 0}
              </div>
            </div>
            
            <div className="bg-white rounded-xl shadow p-6">
              <div className="text-sm font-medium text-gray-500">Failed</div>
              <div className="mt-2 text-3xl font-bold text-red-600">
                {dailyReport.failedCount ?? 0}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">No data available</div>
        )}

        {/* Transaction breakdown placeholder */}
        <div className="mt-8 bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Transaction Breakdown</h2>
          <p className="text-gray-500">
            Transaction data will be displayed here once the mobile app starts sending transaction records.
          </p>
        </div>
      </main>
    </div>
  )
}