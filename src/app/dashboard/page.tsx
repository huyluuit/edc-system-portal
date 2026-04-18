'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { apiClient } from '@/lib/api'

type DeviceStatus = {
  total: number
  online: number
  offline: number
  active: number
}

type Device = {
  id: string
  deviceId: string
  name: string
  status: string
  lastOnline: string
  merchantId: string
}

export default function DashboardPage() {
  const { user, signOut, loading } = useAuth()
  const router = useRouter()
  const [deviceStatus, setDeviceStatus] = useState<DeviceStatus | null>(null)
  const [devices, setDevices] = useState<Device[]>([])
  const [dataLoading, setDataLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      loadData()
    }
  }, [user])

  const loadData = async () => {
    setDataLoading(true)
    
    const statusResult = await apiClient.getDevicesStatus()
    if (statusResult.success && statusResult.data) {
      setDeviceStatus(statusResult.data)
    }

    const devicesResult = await apiClient.getDevices({ limit: 10 })
    if (devicesResult.success && devicesResult.data) {
      setDevices(devicesResult.data)
    }

    setDataLoading(false)
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-900">EDC System Portal</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">{user.email}</span>
            <button
              onClick={signOut}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-sm font-medium text-gray-500">Total Devices</div>
            <div className="mt-2 text-3xl font-bold text-gray-900">
              {deviceStatus?.total ?? 0}
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-sm font-medium text-gray-500">Online</div>
            <div className="mt-2 text-3xl font-bold text-green-600">
              {deviceStatus?.online ?? 0}
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-sm font-medium text-gray-500">Offline</div>
            <div className="mt-2 text-3xl font-bold text-red-600">
              {deviceStatus?.offline ?? 0}
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow p-6">
            <div className="text-sm font-medium text-gray-500">Active</div>
            <div className="mt-2 text-3xl font-bold text-blue-600">
              {deviceStatus?.active ?? 0}
            </div>
          </div>
        </div>

        {/* Devices table */}
        <div className="bg-white rounded-xl shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Recent Devices</h2>
          </div>
          
          {dataLoading ? (
            <div className="p-6 text-center text-gray-500">Loading devices...</div>
          ) : devices.length === 0 ? (
            <div className="p-6 text-center text-gray-500">No devices found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Device ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Merchant
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Last Online
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {devices.map((device) => (
                    <tr key={device.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {device.deviceId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {device.name || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          device.status === 'active' ? 'bg-green-100 text-green-800' :
                          device.status === 'offline' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {device.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {device.merchantId || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {device.lastOnline ? new Date(device.lastOnline).toLocaleString() : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Quick actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <a
            href="/devices"
            className="bg-white rounded-xl shadow p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-lg font-semibold text-gray-900">Manage Devices</div>
            <div className="mt-2 text-sm text-gray-500">View, add, and configure EDC devices</div>
          </a>
          
          <a
            href="/analytics"
            className="bg-white rounded-xl shadow p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-lg font-semibold text-gray-900">Analytics</div>
            <div className="mt-2 text-sm text-gray-500">View transactions and reports</div>
          </a>
          
          <a
            href="/merchants"
            className="bg-white rounded-xl shadow p-6 hover:shadow-md transition-shadow"
          >
            <div className="text-lg font-semibold text-gray-900">Merchants</div>
            <div className="mt-2 text-sm text-gray-500">Configure merchant settings</div>
          </a>
        </div>
      </main>
    </div>
  )
}