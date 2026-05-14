import Papa from 'papaparse'

const RABOBANK_COLUMNS = [
  'IBAN/BBAN', 'Munt', 'BIC', 'Volgnr', 'Datum', 'Rentedatum',
  'Beginsaldo', 'Eindsaldo', 'Tegenrekening IBAN/BBAN', 'Naam tegenpartij',
  'Naam uiteindelijke partij', 'Naam initierende partij', 'BIC tegenpartij',
  'Code', 'Batch ID', 'Transactiereferentie', 'Machtigingskenmerk',
  'Incassant ID', 'Betalingskenmerk', 'Omschrijving-1', 'Omschrijving-2',
  'Omschrijving-3', 'Reden retour', 'Oorspr bedrag', 'Oorspr munt', 'Koers'
]

function parseNLAmount(str) {
  if (!str || str === '') return 0
  // Dutch format: 1.234,56 -> 1234.56
  const cleaned = str.replace(/\./g, '').replace(',', '.')
  return parseFloat(cleaned) || 0
}

function computeAmount(row) {
  const eind = parseNLAmount(row['Eindsaldo'])
  const begin = parseNLAmount(row['Beginsaldo'])
  // If Eindsaldo and Beginsaldo present, compute delta
  if (row['Eindsaldo'] !== undefined && row['Beginsaldo'] !== undefined) {
    const delta = eind - begin
    return parseFloat(delta.toFixed(2))
  }
  return 0
}

export function parseRabobankCSV(csvText, fileName = '') {
  const result = Papa.parse(csvText, {
    delimiter: ';',
    header: true,
    skipEmptyLines: true,
    transformHeader: h => h.trim(),
  })

  if (result.errors.length > 0 && result.data.length === 0) {
    throw new Error(`CSV parse fout: ${result.errors[0].message}`)
  }

  const transactions = []
  let ibanSeen = null

  for (const row of result.data) {
    const iban = (row['IBAN/BBAN'] || '').trim()
    if (!iban) continue
    if (!ibanSeen) ibanSeen = iban

    const datum = (row['Datum'] || '').trim()
    if (!datum) continue

    // Validate date is >= 2026-01-01
    if (datum < '2026-01-01') continue

    const amount = computeAmount(row)
    const description = [
      row['Omschrijving-1'],
      row['Omschrijving-2'],
      row['Omschrijving-3'],
    ].filter(Boolean).map(s => s.trim()).join(' ').trim()

    transactions.push({
      id: `${iban}-${row['Volgnr'] || datum}-${Math.random().toString(36).slice(2, 7)}`,
      iban,
      date: datum,
      counterIban: (row['Tegenrekening IBAN/BBAN'] || '').trim(),
      counterName: (row['Naam tegenpartij'] || '').trim(),
      ultimateName: (row['Naam uiteindelijke partij'] || '').trim(),
      code: (row['Code'] || '').trim(),
      amount,
      description,
      reference: (row['Transactiereferentie'] || '').trim(),
      currency: (row['Munt'] || 'EUR').trim(),
      category: null,
      sourceFile: fileName,
    })
  }

  return { transactions, iban: ibanSeen }
}

export function detectAccountType(iban, accountLabels) {
  if (!iban) return null
  return accountLabels[iban] || null
}

// Generate synthetic Rabobank CSV for testing
export function generateTestCSV(iban, label, months = ['2026-01', '2026-02', '2026-03', '2026-04']) {
  const transactionTemplates = {
    'Privé': [
      { name: 'Albert Heijn', desc: 'Boodschappen', amounts: [-45, -62, -38, -91, -55] },
      { name: 'Jumbo', desc: 'Boodschappen', amounts: [-33, -77] },
      { name: 'Shell', desc: 'Brandstof', amounts: [-85, -90] },
      { name: 'KNAB', desc: 'Hypotheek', amounts: [-1240] },
      { name: 'Netflix', desc: 'Abonnement', amounts: [-17.99] },
      { name: 'Spotify', desc: 'Abonnement', amounts: [-9.99] },
      { name: 'Zorgverzekeraar', desc: 'Zorgverzekering', amounts: [-148] },
      { name: 'Salaris', desc: 'Salaris maand', amounts: [4500] },
      { name: 'Restaurant Blauw', desc: 'Diner', amounts: [-65, -44] },
      { name: 'Apple', desc: 'iCloud', amounts: [-0.99] },
    ],
    'Gezamenlijk': [
      { name: 'Albert Heijn', desc: 'Boodschappen', amounts: [-120, -95, -140] },
      { name: 'Coolblue', desc: 'Apparatuur', amounts: [-299] },
      { name: 'IKEA', desc: 'Meubels', amounts: [-185] },
      { name: 'Bol.com', desc: 'Bestelling', amounts: [-42, -88] },
      { name: 'GWL', desc: 'Gas Water Licht', amounts: [-180] },
      { name: 'VvE', desc: 'VvE bijdrage', amounts: [-95] },
      { name: 'Kinderopvang De Speeldoos', desc: 'Kinderopvang', amounts: [-890] },
      { name: 'H', desc: 'Overmaking Heleen', amounts: [800] },
      { name: 'Tandarts', desc: 'Behandeling', amounts: [-85] },
    ],
    'Holding': [
      { name: 'Klant A BV', desc: 'Factuurnummer 2026-001', amounts: [4500, 3750] },
      { name: 'Klant B Holding', desc: 'Factuurnummer 2026-002', amounts: [8900] },
      { name: 'Microsoft', desc: 'Office 365', amounts: [-12.5] },
      { name: 'AWS', desc: 'Cloud hosting', amounts: [-180, -220] },
      { name: 'Belastingdienst', desc: 'BTW afdracht', amounts: [-1890] },
      { name: 'DGA Salaris', desc: 'Salaris DGA', amounts: [-4500] },
      { name: 'Accountant & Partners', desc: 'Jaarrekening', amounts: [-850] },
      { name: 'LinkedIn', desc: 'Premium abonnement', amounts: [-39.99] },
      { name: 'Klant C GmbH', desc: 'Invoice INV-2026-003', amounts: [12000] },
    ],
  }

  const templates = transactionTemplates[label] || transactionTemplates['Privé']
  const rows = [RABOBANK_COLUMNS.join(';')]

  let volgnr = 1000
  let saldo = 15000

  for (const month of months) {
    const [year, mon] = month.split('-')
    const daysInMonth = new Date(parseInt(year), parseInt(mon), 0).getDate()

    for (const tmpl of templates) {
      const amt = tmpl.amounts[Math.floor(Math.random() * tmpl.amounts.length)]
      const day = String(Math.floor(Math.random() * 25) + 1).padStart(2, '0')
      const datum = `${year}-${mon}-${day}`
      const begin = saldo.toFixed(2).replace('.', ',')
      saldo = saldo + amt
      const eind = saldo.toFixed(2).replace('.', ',')

      const row = [
        iban, 'EUR', 'RABONL2U', volgnr++, datum, datum,
        begin, eind,
        'NL00TEST0000000001', tmpl.name, '', '',
        'INGBNL2A', amt < 0 ? 'D' : 'C', '', `REF${volgnr}`,
        '', '', '', tmpl.desc, '', '', '', '', '', ''
      ].join(';')
      rows.push(row)
    }
  }

  return rows.join('\n')
}
