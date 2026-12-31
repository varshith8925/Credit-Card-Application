export const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const PHONE_REGEX = /^\+?[0-9]{7,15}$/;
export const PASSWORD_POLICY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,72}$/;
export const FOUR_DIGIT_PIN_REGEX = /^[0-9]{4}$/;
export const SIXTEEN_DIGIT_CARD_REGEX = /^[0-9]{16}$/;

export function isValidLuhn(cardNumber: string): boolean {
  if (!SIXTEEN_DIGIT_CARD_REGEX.test(cardNumber)) {
    return false;
  }
  let sum = 0;
  let shouldDouble = false;
  for (let i = cardNumber.length - 1; i >= 0; i -= 1) {
    let digit = Number(cardNumber.charAt(i));
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function formatCardNumberGroups(cardNumber: string): string {
  const cleaned = cardNumber.replace(/\s+/g, '');
  if (/^[0-9]{16}$/.test(cleaned)) {
    return cleaned.replace(/(.{4})/g, '$1 ').trim();
  }
  return cardNumber;
}
