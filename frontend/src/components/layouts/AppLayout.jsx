import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const sidebarWidth = collapsed ? 60 : 220

  return (
    <div className="min-h-screen" style={{ background: 'linear-gradient(180deg, #f8f9fb 0%, #f1f3f7 100%)' }}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
      <TopBar sidebarWidth={sidebarWidth} />
      <main
        className="transition-all duration-200 pt-14"
        style={{ marginLeft: sidebarWidth }}
      >
        <div className="p-6 max-w-[1600px]">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
