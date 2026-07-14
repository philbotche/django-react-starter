const PREFIXES = {
  '01': 'Moov Mobile',
  '05': 'MTN Mobile',
  '07': 'Orange Mobile',
  '21': 'Moov Fixe',
  '25': 'MTN Fixe',
  '27': 'Orange Fixe',
}

/**
 * Normalise un numéro CI en retirant l'indicatif pays (+225 / 00225 / 225)
 * et les séparateurs, puis retourne les 10 chiffres bruts.
 */
function extractDigits(phone) {
  const clean = phone.replace(/[\s\-().]/g, '')
  if (clean.startsWith('+225')) return clean.slice(4)
  if (clean.startsWith('00225')) return clean.slice(5)
  if (/^225\d{10}$/.test(clean)) return clean.slice(3)
  return clean
}

/**
 * Valide un numéro de téléphone ivoirien (format 10 chiffres post-2021).
 * Retourne { valid, error?, operator?, normalized? }
 */
export function validateCIPhone(phone) {
  if (!phone || phone.trim() === '') return { valid: true }

  const digits = extractDigits(phone)

  if (!/^\d+$/.test(digits)) {
    return { valid: false, error: 'Le numéro ne doit contenir que des chiffres.' }
  }
  if (digits.length !== 10) {
    return { valid: false, error: `Numéro invalide — 10 chiffres requis (${digits.length} saisi(s)).` }
  }

  const prefix = digits.slice(0, 2)
  const operator = PREFIXES[prefix]
  if (!operator) {
    return {
      valid: false,
      error: `Préfixe « ${prefix} » non reconnu. Utilisez : 07/27 (Orange), 05/25 (MTN), 01/21 (Moov).`,
    }
  }

  return {
    valid: true,
    operator,
    normalized: `+225${digits}`,
    formatted: `+225 ${digits.slice(0, 2)} ${digits.slice(2, 4)} ${digits.slice(4, 6)} ${digits.slice(6, 8)} ${digits.slice(8, 10)}`,
  }
}
