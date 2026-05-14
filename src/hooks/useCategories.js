import { useState, useEffect, useCallback } from 'react'
import { DEFAULT_RULES } from '../data/defaultCategories.js'

const RULES_KEY = 'fd_cat_rules'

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

export function useCategories() {
  const [rules, setRules] = useState(() => load(RULES_KEY, DEFAULT_RULES))

  useEffect(() => { save(RULES_KEY, rules) }, [rules])

  const addRule = useCallback((rule) => {
    const newRule = { ...rule, id: `custom_${Date.now()}` }
    setRules(prev => [newRule, ...prev])
  }, [])

  const removeRule = useCallback((id) => {
    setRules(prev => prev.filter(r => r.id !== id))
  }, [])

  const updateRule = useCallback((id, updates) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, ...updates } : r))
  }, [])

  const resetRules = useCallback(() => {
    setRules(DEFAULT_RULES)
  }, [])

  return { rules, addRule, removeRule, updateRule, resetRules }
}
