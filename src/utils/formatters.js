export function formatEUR(amount, opts = {}) {
  const { sign = false, compact = false } = opts
  const abs = Math.abs(amount)
  let formatted

  if (compact && abs >= 1_000_000) {
    formatted = (abs / 1_000_000).toFixed(1).replace('.', ',') + 'M'
  } else if (compact && abs >= 1_000) {
    formatted = (abs / 1_000).toFixed(1).replace('.', ',') + 'k'
  } else {
    formatted = new Intl.NumberFormat('nl-NL', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(abs)
  }

  if (sign && amount > 0) return `+${formatted}`
  if (amount < 0) return `-${formatted}`
  return formatted
}

export function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return new Intl.DateTimeFormat('nl-NL', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(d)
}

export function formatMonthYear(dateStr) {
  if (!dateStr) return ''
  const [year, month] = dateStr.split('-')
  const d = new Date(parseInt(year), parseInt(month) - 1, 1)
  return new Intl.DateTimeFormat('nl-NL', { month: 'long', year: 'numeric' }).format(d)
}

export function getMonthKey(dateStr) {
  if (!dateStr) return ''
  return dateStr.slice(0, 7)
}

export function getQuarterKey(dateStr) {
  if (!dateStr) return ''
  const [year, month] = dateStr.split('-')
  const q = Math.ceil(parseInt(month) / 3)
  return `${year}-Q${q}`
}

export function sortMonthKeys(keys) {
  return [...keys].sort((a, b) => a.localeCompare(b))
}

export function monthKeyToLabel(key) {
  if (!key) return ''
  const [year, month] = key.split('-')
  const d = new Date(parseInt(year), parseInt(month) - 1, 1)
  return new Intl.DateTimeFormat('nl-NL', { month: 'short', year: 'numeric' }).format(d)
}

export function quarterKeyToLabel(key) {
  if (!key) return key
  return key.replace('-', ' ')
}
