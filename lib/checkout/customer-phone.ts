/**
 * Turns a phone number, however a customer typed it, into the one form the
 * shop dials and WhatsApp accepts: "+", country code, number, no spaces.
 *
 * "0300 1234567", "3001234567", "92 300 1234567" and "0092-300-1234567" all
 * become "+923001234567". A number typed with another country's code is kept as
 * it is. Null when it cannot be a real number — the shop rings every customer
 * to confirm the order, so a number that will not connect is a lost order.
 */
export function normalisePhoneNumber(typedNumber: string): string | null {
  const isInternational = /^\s*(\+|00)/.test(typedNumber)
  let digits = typedNumber.replace(/\D/g, "").replace(/^00/, "")

  if (isInternational && !digits.startsWith("92")) {
    return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null
  }

  // What is left is Pakistani: drop the country code, then the leading zero.
  if (digits.startsWith("92")) digits = digits.slice(2)
  digits = digits.replace(/^0/, "")

  const isMobile = /^3\d{9}$/.test(digits)
  const isLandline = /^[2-9]\d{8,9}$/.test(digits) && !digits.startsWith("3")
  return isMobile || isLandline ? `+92${digits}` : null
}
