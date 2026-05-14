import { useState, useMemo } from 'react'
import {
  LayoutDashboard, Upload, Table, PieChart,
  TrendingUp, Building2, Settings as SettingsIcon,
  ChevronRight
} from 'lucide-react'
import Dashboard from './components/Dashboard.jsx'
import UploadZone from './components/UploadZone.jsx'
import TransactionTable from './components/TransactionTable.jsx'
import CategoryChart from './components/CategoryChart.jsx'
import WealthOverview from './components/WealthOverview.jsx'
import BusinessValuation from './components/BusinessValuation.jsx'
import Settings from './components/Settings.jsx'
import { useTransactions } from './hooks/useTransactions.js'
import { useCategories } from './hooks/useCategories.js'
import { useWealth } from './hooks/useWealth.js'

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'import', label: 'Importeren', icon: Upload },
  { id: 'transactions', label: 'Transacties', icon: Table },
  { id: 'categories', label: 'Categorieën', icon: PieChart },
  { id: 'wealth', label: 'Vermogen', icon: TrendingUp },
  { id: 'valuation', label: 'Onderneming', icon: Building2 },
  { id: 'settings', label: 'Instellingen', icon: SettingsIcon },
]

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)

  const { rules, addRule, removeRule, resetRules } = useCategories()
  const {
    transactions, accountLabels, knownIbans,
    addTransactions, setAccountLabel, setCategoryOverride,
    setBulkCategoryOverride, removeAccount, clearAll, importData, exportData,
  } = useTransactions(rules)
  const { getQuarter, setQuarter, calcNetWorth, allQuarterKeys, importWealth, exportWealth } = useWealth()

  const handleExport = () => {
    const blob = new Blob([JSON.stringify({
      ...exportData(),
      wealth: exportWealth(),
    }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `financieel-dashboard-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleImport = (data) => {
    if (data.transactions || data.accountLabels || data.manualOverrides) {
      importData(data)
    }
    if (data.wealth) {
      importWealth(data.wealth)
    }
  }

  // Current quarter key
  const currentQKey = useMemo(() => {
    const now = new Date()
    const q = Math.ceil((now.getMonth() + 1) / 3)
    return `${now.getFullYear()}-Q${q}`
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-bg-base">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-52' : 'w-14'} shrink-0 border-r border-bg-border flex flex-col transition-all duration-200`}>
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-bg-border">
          <div className="w-7 h-7 bg-accent-blue rounded flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-white font-mono">FD</span>
          </div>
          {sidebarOpen && (
            <div>
              <p className="text-xs font-semibold text-white">Financieel</p>
              <p className="text-[10px] text-gray-600">Dashboard</p>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-2.5 py-2 rounded text-sm transition-all duration-150
                ${activeTab === id
                  ? 'bg-accent-blue/10 text-accent-blue'
                  : 'text-gray-500 hover:text-white hover:bg-bg-hover'
                }`}
            >
              <Icon size={15} className="shrink-0" />
              {sidebarOpen && <span className="truncate">{label}</span>}
              {sidebarOpen && activeTab === id && <ChevronRight size={12} className="ml-auto" />}
            </button>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarOpen(o => !o)}
          className="m-2 p-2 text-gray-600 hover:text-white hover:bg-bg-hover rounded transition-colors"
          title={sidebarOpen ? 'Inklappen' : 'Uitklappen'}
        >
          <ChevronRight size={14} className={`transition-transform duration-200 ${sidebarOpen ? 'rotate-180' : ''}`} />
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-6 py-6">

          {activeTab === 'dashboard' && (
            <Dashboard
              transactions={transactions}
              accountLabels={accountLabels}
            />
          )}

          {activeTab === 'import' && (
            <div className="space-y-6 max-w-2xl">
              <div>
                <h2 className="text-lg font-semibold mb-1">CSV importeren</h2>
                <p className="text-xs text-gray-600">Rabobank CSV-bestanden importeren en rekeningen labelen.</p>
              </div>
              <UploadZone
                accountLabels={accountLabels}
                onTransactions={addTransactions}
                onLabelChange={setAccountLabel}
              />
              {knownIbans.length > 0 && (
                <div className="card p-4">
                  <p className="label-sm mb-3">Geïmporteerde rekeningen</p>
                  <div className="space-y-2">
                    {knownIbans.map(iban => {
                      const txCount = transactions.filter(t => t.iban === iban).length
                      return (
                        <div key={iban} className="flex items-center gap-3 text-sm">
                          <span className="font-mono text-xs text-gray-400 flex-1">{iban}</span>
                          <span className="text-gray-500 text-xs">{txCount} transacties</span>
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-sm
                            ${accountLabels[iban] === 'Privé' ? 'bg-accent-blue/10 text-accent-blue' :
                              accountLabels[iban] === 'Gezamenlijk' ? 'bg-accent-green/10 text-accent-green' :
                              accountLabels[iban] === 'Holding' ? 'bg-accent-orange/10 text-accent-orange' :
                              'bg-gray-800 text-gray-500'}`}>
                            {accountLabels[iban] || 'Geen label'}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'transactions' && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold mb-1">Transacties</h2>
                <p className="text-xs text-gray-600">Alle geïmporteerde transacties, filterbaar en exporteerbaar.</p>
              </div>
              <TransactionTable
                transactions={transactions}
                accountLabels={accountLabels}
                onCategoryChange={setCategoryOverride}
                onBulkCategoryChange={setBulkCategoryOverride}
              />
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Categorie-analyse</h2>
                <p className="text-xs text-gray-600">Overzicht van alle uitgaven per categorie.</p>
              </div>
              {transactions.length > 0 ? (
                <>
                  <div className="card p-5">
                    <p className="label-sm mb-4">Alle periodes gecombineerd</p>
                    <CategoryChart transactions={transactions} />
                  </div>
                  {/* Per account breakdown */}
                  {knownIbans.map(iban => {
                    const label = accountLabels[iban] || iban
                    const acctTxs = transactions.filter(t => t.iban === iban)
                    if (!acctTxs.length) return null
                    return (
                      <div key={iban} className="card p-5">
                        <p className="label-sm mb-4">{label}</p>
                        <CategoryChart transactions={acctTxs} />
                      </div>
                    )
                  })}
                </>
              ) : (
                <div className="text-center py-16 text-gray-600">
                  Importeer eerst transactiedata.
                </div>
              )}
            </div>
          )}

          {activeTab === 'wealth' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Vermogen & Schulden</h2>
                <p className="text-xs text-gray-600">Kwartaaloverzicht van bezittingen, schulden en eigen vermogen.</p>
              </div>
              <WealthOverview
                getQuarter={getQuarter}
                setQuarter={setQuarter}
                calcNetWorth={calcNetWorth}
                allQuarterKeys={allQuarterKeys}
              />
            </div>
          )}

          {activeTab === 'valuation' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Ondernemingswaarde</h2>
                <p className="text-xs text-gray-600">Hypothetische waardering van de Holding op basis van winst × multiple.</p>
              </div>
              <BusinessValuation
                quarterKey={currentQKey}
                getQuarter={getQuarter}
                setQuarter={setQuarter}
                transactions={transactions}
                accountLabels={accountLabels}
              />
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-1">Instellingen</h2>
                <p className="text-xs text-gray-600">Rekening labels, categorisatieregels en databeheer.</p>
              </div>
              <Settings
                knownIbans={knownIbans}
                accountLabels={accountLabels}
                onLabelChange={setAccountLabel}
                onRemoveAccount={removeAccount}
                rules={rules}
                onAddRule={addRule}
                onRemoveRule={removeRule}
                onResetRules={resetRules}
                onExport={handleExport}
                onImport={handleImport}
                onClearAll={clearAll}
              />
            </div>
          )}

        </div>
      </main>
    </div>
  )
}
