import { ALL_CATEGORIES, DEFAULT_RULES } from '../data/defaultCategories.js'

export function applyRules(transaction, rules) {
  for (const rule of rules) {
    const fieldVal = transaction[rule.field] || ''
    const needle = rule.caseSensitive ? rule.contains : rule.contains.toLowerCase()
    const haystack = rule.caseSensitive ? fieldVal : fieldVal.toLowerCase()
    if (haystack.includes(needle)) {
      return rule.category
    }
  }
  return null
}

export function categorizeTransaction(transaction, rules, manualOverrides) {
  if (manualOverrides && manualOverrides[transaction.id]) {
    return manualOverrides[transaction.id]
  }
  const auto = applyRules(transaction, rules)
  if (auto) return auto
  return 'overige'
}

export function categorizeAll(transactions, rules, manualOverrides) {
  return transactions.map(tx => ({
    ...tx,
    category: categorizeTransaction(tx, rules, manualOverrides),
  }))
}

export function getCategoryById(id) {
  return ALL_CATEGORIES.find(c => c.id === id) || { id, label: id, color: '#6B7280' }
}

export function getCategoriesForAccount(accountLabel) {
  if (accountLabel === 'Holding') {
    return ALL_CATEGORIES.filter(c => c.accounts.includes('Holding'))
  }
  return ALL_CATEGORIES.filter(c => c.accounts.includes('Privé'))
}
