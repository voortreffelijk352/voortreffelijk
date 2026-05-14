export const PRIVATE_JOINT_CATEGORIES = [
  { id: 'wonen', label: 'Wonen', color: '#3B82F6', accounts: ['Privé', 'Gezamenlijk'] },
  { id: 'boodschappen', label: 'Boodschappen', color: '#10B981', accounts: ['Privé', 'Gezamenlijk'] },
  { id: 'auto_transport', label: 'Auto & Transport', color: '#F59E0B', accounts: ['Privé', 'Gezamenlijk'] },
  { id: 'eten_uit', label: 'Eten & Uit', color: '#EF4444', accounts: ['Privé', 'Gezamenlijk'] },
  { id: 'abonnementen', label: 'Abonnementen', color: '#8B5CF6', accounts: ['Privé', 'Gezamenlijk'] },
  { id: 'gezondheid', label: 'Gezondheidszorg', color: '#06B6D4', accounts: ['Privé', 'Gezamenlijk'] },
  { id: 'kind_gezin', label: 'Kind & Gezin', color: '#F97316', accounts: ['Privé', 'Gezamenlijk'] },
  { id: 'sparen_beleggen', label: 'Sparen & Beleggen', color: '#14B8A6', accounts: ['Privé', 'Gezamenlijk'] },
  { id: 'overige', label: 'Overige', color: '#6B7280', accounts: ['Privé', 'Gezamenlijk'] },
]

export const HOLDING_CATEGORIES = [
  { id: 'salarissen', label: 'Salarissen & Loonkosten', color: '#EF4444', accounts: ['Holding'] },
  { id: 'software_tools', label: 'Software & Tools', color: '#8B5CF6', accounts: ['Holding'] },
  { id: 'marketing', label: 'Marketing & Advertenties', color: '#F59E0B', accounts: ['Holding'] },
  { id: 'kantoor', label: 'Kantoor & Faciliteiten', color: '#3B82F6', accounts: ['Holding'] },
  { id: 'belastingen', label: 'Belastingen & Afdrachten', color: '#EF4444', accounts: ['Holding'] },
  { id: 'uitkeringen', label: 'Uitkeringen (DGA)', color: '#10B981', accounts: ['Holding'] },
  { id: 'omzet', label: 'Omzet / Inkomsten', color: '#10B981', accounts: ['Holding'] },
  { id: 'overige_zakelijk', label: 'Overige zakelijk', color: '#6B7280', accounts: ['Holding'] },
]

export const ALL_CATEGORIES = [...PRIVATE_JOINT_CATEGORIES, ...HOLDING_CATEGORIES]

export const DEFAULT_RULES = [
  // Wonen
  { id: 'r1', field: 'counterName', contains: 'hypotheek', category: 'wonen', caseSensitive: false },
  { id: 'r2', field: 'description', contains: 'hypotheek', category: 'wonen', caseSensitive: false },
  { id: 'r3', field: 'counterName', contains: 'VvE', category: 'wonen', caseSensitive: false },
  { id: 'r4', field: 'counterName', contains: 'gas', category: 'wonen', caseSensitive: false },
  { id: 'r5', field: 'description', contains: 'GWL', category: 'wonen', caseSensitive: false },
  { id: 'r6', field: 'counterName', contains: 'GWL', category: 'wonen', caseSensitive: false },
  { id: 'r7', field: 'counterName', contains: 'energie', category: 'wonen', caseSensitive: false },

  // Boodschappen
  { id: 'r10', field: 'counterName', contains: 'Albert Heijn', category: 'boodschappen', caseSensitive: false },
  { id: 'r11', field: 'counterName', contains: 'Jumbo', category: 'boodschappen', caseSensitive: false },
  { id: 'r12', field: 'counterName', contains: 'Lidl', category: 'boodschappen', caseSensitive: false },
  { id: 'r13', field: 'counterName', contains: 'Aldi', category: 'boodschappen', caseSensitive: false },
  { id: 'r14', field: 'counterName', contains: 'Plus', category: 'boodschappen', caseSensitive: false },
  { id: 'r15', field: 'counterName', contains: 'Spar', category: 'boodschappen', caseSensitive: false },

  // Auto & Transport
  { id: 'r20', field: 'counterName', contains: 'Tesla', category: 'auto_transport', caseSensitive: false },
  { id: 'r21', field: 'counterName', contains: 'Shell', category: 'auto_transport', caseSensitive: false },
  { id: 'r22', field: 'counterName', contains: 'BP', category: 'auto_transport', caseSensitive: false },
  { id: 'r23', field: 'counterName', contains: 'Esso', category: 'auto_transport', caseSensitive: false },
  { id: 'r24', field: 'counterName', contains: 'NS ', category: 'auto_transport', caseSensitive: false },
  { id: 'r25', field: 'counterName', contains: 'parkeer', category: 'auto_transport', caseSensitive: false },

  // Eten & Uit
  { id: 'r30', field: 'counterName', contains: 'restaurant', category: 'eten_uit', caseSensitive: false },
  { id: 'r31', field: 'counterName', contains: 'Restaurant', category: 'eten_uit', caseSensitive: false },
  { id: 'r32', field: 'counterName', contains: 'cafe', category: 'eten_uit', caseSensitive: false },
  { id: 'r33', field: 'counterName', contains: 'pizza', category: 'eten_uit', caseSensitive: false },
  { id: 'r34', field: 'counterName', contains: 'Thuisbezorgd', category: 'eten_uit', caseSensitive: false },
  { id: 'r35', field: 'counterName', contains: 'Deliveroo', category: 'eten_uit', caseSensitive: false },
  { id: 'r36', field: 'counterName', contains: 'McDonalds', category: 'eten_uit', caseSensitive: false },

  // Abonnementen
  { id: 'r40', field: 'counterName', contains: 'Netflix', category: 'abonnementen', caseSensitive: false },
  { id: 'r41', field: 'counterName', contains: 'Spotify', category: 'abonnementen', caseSensitive: false },
  { id: 'r42', field: 'counterName', contains: 'Apple', category: 'abonnementen', caseSensitive: false },
  { id: 'r43', field: 'counterName', contains: 'Google', category: 'abonnementen', caseSensitive: false },
  { id: 'r44', field: 'counterName', contains: 'gym', category: 'abonnementen', caseSensitive: false },
  { id: 'r45', field: 'counterName', contains: 'fitness', category: 'abonnementen', caseSensitive: false },
  { id: 'r46', field: 'counterName', contains: 'Disney', category: 'abonnementen', caseSensitive: false },

  // Gezondheid
  { id: 'r50', field: 'counterName', contains: 'apotheek', category: 'gezondheid', caseSensitive: false },
  { id: 'r51', field: 'counterName', contains: 'tandarts', category: 'gezondheid', caseSensitive: false },
  { id: 'r52', field: 'counterName', contains: 'zorgverzeker', category: 'gezondheid', caseSensitive: false },
  { id: 'r53', field: 'counterName', contains: 'Zorgverzekeraar', category: 'gezondheid', caseSensitive: false },
  { id: 'r54', field: 'counterName', contains: 'dokter', category: 'gezondheid', caseSensitive: false },
  { id: 'r55', field: 'counterName', contains: 'huisarts', category: 'gezondheid', caseSensitive: false },

  // Kind & Gezin
  { id: 'r60', field: 'counterName', contains: 'kinderopvang', category: 'kind_gezin', caseSensitive: false },
  { id: 'r61', field: 'counterName', contains: 'Kinderopvang', category: 'kind_gezin', caseSensitive: false },
  { id: 'r62', field: 'counterName', contains: 'speelgoed', category: 'kind_gezin', caseSensitive: false },

  // Sparen & Beleggen
  { id: 'r70', field: 'description', contains: 'spaar', category: 'sparen_beleggen', caseSensitive: false },
  { id: 'r71', field: 'counterName', contains: 'DeGiro', category: 'sparen_beleggen', caseSensitive: false },

  // Holding: omzet
  { id: 'r80', field: 'description', contains: 'Factuur', category: 'omzet', caseSensitive: false },
  { id: 'r81', field: 'description', contains: 'Invoice', category: 'omzet', caseSensitive: false },
  { id: 'r82', field: 'description', contains: 'Factuurnummer', category: 'omzet', caseSensitive: false },

  // Holding: salarissen
  { id: 'r90', field: 'description', contains: 'Salaris DGA', category: 'salarissen', caseSensitive: false },
  { id: 'r91', field: 'counterName', contains: 'DGA', category: 'uitkeringen', caseSensitive: false },
  { id: 'r92', field: 'description', contains: 'DGA', category: 'uitkeringen', caseSensitive: false },

  // Holding: belastingen
  { id: 'r100', field: 'counterName', contains: 'Belastingdienst', category: 'belastingen', caseSensitive: false },
  { id: 'r101', field: 'description', contains: 'BTW', category: 'belastingen', caseSensitive: false },

  // Holding: software
  { id: 'r110', field: 'counterName', contains: 'Microsoft', category: 'software_tools', caseSensitive: false },
  { id: 'r111', field: 'counterName', contains: 'AWS', category: 'software_tools', caseSensitive: false },
  { id: 'r112', field: 'counterName', contains: 'GitHub', category: 'software_tools', caseSensitive: false },
  { id: 'r113', field: 'counterName', contains: 'LinkedIn', category: 'marketing', caseSensitive: false },
]
