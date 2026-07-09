import { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { User, Building, Bell, Shield, Zap, ChevronRight } from 'lucide-react'
import { cn } from '@/utils'

const SECTIONS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'company', label: 'Company', icon: Building },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'integrations', label: 'Integrations', icon: Zap },
]

const INTEGRATIONS = [
  { name: 'SAP ERP', desc: 'Sync orders and inventory with SAP', connected: true },
  { name: 'Slack', desc: 'Get notifications in your Slack workspace', connected: true },
  { name: 'Salesforce', desc: 'Sync buyer and CRM data', connected: false },
  { name: 'QuickBooks', desc: 'Sync invoices and financial data', connected: false },
]

export default function Settings() {
  const [active, setActive] = useState('profile')

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-semibold text-[#0f172a]">Settings</h1>
        <p className="text-sm text-[#64748b] mt-0.5">Manage your account and platform preferences.</p>
      </div>

      <div className="flex gap-5">
        {/* Sidebar */}
        <div className="w-48 shrink-0">
          <nav className="space-y-0.5">
            {SECTIONS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActive(id)}
                className={cn(
                  'w-full flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-sm transition-colors',
                  active === id ? 'bg-[#eff6ff] text-[#2563eb] font-medium' : 'text-[#64748b] hover:bg-[#f1f3f5] hover:text-[#0f172a]'
                )}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4">
          {active === 'profile' && (
            <Card>
              <CardHeader><CardTitle>Profile Information</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#2563eb] flex items-center justify-center text-white text-2xl font-semibold">M</div>
                  <Button variant="secondary" size="sm">Change photo</Button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">First name</label><Input defaultValue="Manan" /></div>
                  <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Last name</label><Input defaultValue="Khurana" /></div>
                  <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Email</label><Input defaultValue="manan@wfx.com" type="email" /></div>
                  <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Role</label><Input defaultValue="Admin" /></div>
                </div>
                <Button size="sm">Save changes</Button>
              </CardContent>
            </Card>
          )}

          {active === 'company' && (
            <Card>
              <CardHeader><CardTitle>Company Settings</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2"><label className="text-xs font-medium text-[#64748b] block mb-1.5">Company name</label><Input defaultValue="WFX Global" /></div>
                  <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Industry</label><Input defaultValue="Apparel Sourcing" /></div>
                  <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Country</label><Input defaultValue="Bangladesh" /></div>
                  <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Currency</label><Input defaultValue="USD" /></div>
                  <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Timezone</label><Input defaultValue="Asia/Dhaka (UTC+6)" /></div>
                </div>
                <Button size="sm">Save changes</Button>
              </CardContent>
            </Card>
          )}

          {active === 'notifications' && (
            <Card>
              <CardHeader><CardTitle>Notification Preferences</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {[
                  { label: 'New order received', desc: 'When a new purchase order is created' },
                  { label: 'Shipment updates', desc: 'When shipment status changes' },
                  { label: 'Invoice approvals', desc: 'When an invoice needs your approval' },
                  { label: 'Supplier alerts', desc: 'Compliance and performance alerts' },
                  { label: 'Weekly digest', desc: 'Summary of activity every Monday' },
                ].map(({ label, desc }) => (
                  <div key={label} className="flex items-center justify-between py-2 border-b border-[#f3f4f6] last:border-0">
                    <div>
                      <div className="text-sm font-medium text-[#0f172a]">{label}</div>
                      <div className="text-xs text-[#64748b]">{desc}</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" defaultChecked className="sr-only peer" />
                      <div className="w-9 h-5 bg-[#e5e7eb] peer-checked:bg-[#2563eb] rounded-full transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                    </label>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {active === 'security' && (
            <Card>
              <CardHeader><CardTitle>Security</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Current password</label><Input type="password" placeholder="••••••••" /></div>
                <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">New password</label><Input type="password" placeholder="••••••••" /></div>
                <div><label className="text-xs font-medium text-[#64748b] block mb-1.5">Confirm new password</label><Input type="password" placeholder="••••••••" /></div>
                <Button size="sm">Update password</Button>
                <div className="border-t border-[#f3f4f6] pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-[#0f172a]">Two-factor authentication</div>
                      <div className="text-xs text-[#64748b]">Add an extra layer of security</div>
                    </div>
                    <Button variant="secondary" size="sm">Enable 2FA</Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {active === 'integrations' && (
            <Card>
              <CardHeader><CardTitle>Integrations</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {INTEGRATIONS.map(({ name, desc, connected }) => (
                  <div key={name} className="flex items-center justify-between p-3 rounded-[6px] border border-[#f3f4f6] hover:border-[#e5e7eb] transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-[6px] bg-[#f1f3f5] flex items-center justify-center text-sm font-bold text-[#64748b]">
                        {name[0]}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-[#0f172a] flex items-center gap-2">
                          {name}
                          {connected && <Badge variant="green">Connected</Badge>}
                        </div>
                        <div className="text-xs text-[#64748b]">{desc}</div>
                      </div>
                    </div>
                    <Button variant={connected ? 'secondary' : 'primary'} size="sm">
                      {connected ? 'Disconnect' : 'Connect'}
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
