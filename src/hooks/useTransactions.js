import { useState, useEffect, useCallback } from 'react'
import { categorizeAll } from '../utils/categorizer.js'
import { DEFAULT_RULES } from '../data/defaultCategories.js'

const STORAGE_KEY = 'fd_transactions'
const LABELS_KEY = 'fd_account_labels'
const OVERRIDES_KEY = 'fd_category_overrides'

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

export function useTransactions(rules) {
  const [rawTransactions, setRawTransactions] = useState(() => load(STORAGE_KEY, []))
  const [accountLabels, setAccountLabels] = useState(() => load(LABELS_KEY, {}))
  const [manualOverrides, setManualOverrides] = useState(() => load(OVERRIDES_KEY, {}))

  useEffect(() => { save(STORAGE_KEY, rawTransactions) }, [rawTransactions])
  useEffect(() => { save(LABELS_KEY, accountLabels) }, [accountLabels])
  useEffect(() => { save(OVERRIDES_KEY, manualOverrides) }, [manualOverrides])

  const activeRules = rules || DEFAULT_RULES

  const transactions = categorizeAll(rawTransactions, activeRules, manualOverrides)

  const addTransactions = useCallback((newTxs) => {
    setRawTransactions(prev => {
      const existingIds = new Set(prev.map(t => t.id))
      const deduped = newTxs.filter(t => !existingIds.has(t.id))
      return [...prev, ...deduped]
    })
  }, [])

  const setAccountLabel = useCallback((iban, label) => {
    setAccountLabels(prev => ({ ...prev, [iban]: label }))
  }, [])

  const setCategoryOverride = useCallback((txId, category) => {
    setManualOverrides(prev => ({ ...prev, [txId]: category }))
  }, [])

  const setBulkCategoryOverride = useCallback((txIds, category) => {
    setManualOverrides(prev => {
      const updates = {}
      txIds.forEach(id => { updates[id] = category })
      return { ...prev, ...updates }
    })
  }, [])

  const removeAccount = useCallback((iban) => {
    setRawTransactions(prev => prev.filter(t => t.iban !== iban))
    setAccountLabels(prev => {
      const next = { ...prev }
      delete next[iban]
      return next
    })
  }, [])

  const clearAll = useCallback(() => {
    setRawTransactions([])
    setAccountLabels({})
    setManualOverrides({})
  }, [])

  const importData = useCallback((data) => {
    if (data.transactions) setRawTransactions(data.transactions)
    if (data.accountLabels) setAccountLabels(data.accountLabels)
    if (data.manualOverrides) setManualOverrides(data.manualOverrides)
  }, [])

  const knownIbans = [...new Set(rawTransactions.map(t => t.iban))]

  const getTransactionsForMonth = useCallback((monthKey) => {
    return transactions.filter(t => t.date.startsWith(monthKey))
  }, [transactions])

  const getTransactionsForAccount = useCallback((iban) => {
    return transactions.filter(t => t.iban === iban)
  }, [transactions])

  return {
    transactions,
    rawTransactions,
    accountLabels,
    manualOverrides,
    knownIbans,
    addTransactions,
    setAccountLabel,
    setCategoryOverride,
    setBulkCategoryOverride,
    removeAccount,
    clearAll,
    importData,
    getTransactionsForMonth,
    getTransactionsForAccount,
    exportData: () => ({ transactions: rawTransactions, accountLabels, manualOverrides }),
  }
}
