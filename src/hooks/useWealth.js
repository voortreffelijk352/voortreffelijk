import { useState, useEffect, useCallback } from 'react'

const WEALTH_KEY = 'fd_wealth'

const EMPTY_QUARTER = {
  assets: {
    woning: 0,
    spaartegoed: [],
    beleggingen: [],
    auto: 0,
    overige: 0,
  },
  liabilities: {
    hypotheek: 0,
    leningen: 0,
    rcSchuldBV: 0,
    overige: 0,
  },
  business: {
    jaarwinst: 0,
    multiple: 5,
    bvSchulden: 0,
  },
}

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

export function useWealth() {
  const [quarters, setQuarters] = useState(() => load(WEALTH_KEY, {}))

  useEffect(() => { save(WEALTH_KEY, quarters) }, [quarters])

  const getQuarter = useCallback((key) => {
    return quarters[key] || structuredClone(EMPTY_QUARTER)
  }, [quarters])

  const setQuarter = useCallback((key, data) => {
    setQuarters(prev => ({ ...prev, [key]: data }))
  }, [])

  const deleteQuarter = useCallback((key) => {
    setQuarters(prev => {
      const next = { ...prev }
      delete next[key]
      return next
    })
  }, [])

  const calcNetWorth = useCallback((key) => {
    const q = getQuarter(key)
    const spaartotaal = (q.assets.spaartegoed || []).reduce((s, r) => s + (r.value || 0), 0)
    const belegtotaal = (q.assets.beleggingen || []).reduce((s, r) => s + (r.value || 0), 0)
    const totalAssets = (q.assets.woning || 0) + spaartotaal + belegtotaal + (q.assets.auto || 0) + (q.assets.overige || 0)
    const totalLiabilities = (q.liabilities.hypotheek || 0) + (q.liabilities.leningen || 0) + (q.liabilities.rcSchuldBV || 0) + (q.liabilities.overige || 0)
    const personalNetWorth = totalAssets - totalLiabilities

    const enterpriseValue = (q.business.jaarwinst || 0) * (q.business.multiple || 5)
    const equityValue = Math.max(0, enterpriseValue - (q.business.bvSchulden || 0))
    const totalNetWorth = personalNetWorth + equityValue

    return { totalAssets, totalLiabilities, personalNetWorth, enterpriseValue, equityValue, totalNetWorth }
  }, [getQuarter])

  const allQuarterKeys = Object.keys(quarters).sort()

  const importWealth = useCallback((data) => {
    setQuarters(data)
  }, [])

  return {
    quarters,
    allQuarterKeys,
    getQuarter,
    setQuarter,
    deleteQuarter,
    calcNetWorth,
    emptyQuarter: EMPTY_QUARTER,
    importWealth,
    exportWealth: () => quarters,
  }
}
