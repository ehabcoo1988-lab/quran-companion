// Converts a non-negative integer to Arabic-Indic digits (٠-٩) purely by
// codepoint arithmetic — never hand-typed, since hand-typing Arabic
// characters through this toolchain has proven unreliable.
const ARABIC_INDIC_ZERO = 0x0660;

export function toArabicIndicDigits(value: number): string {
  return String(value)
    .split('')
    .map((digit) => String.fromCodePoint(ARABIC_INDIC_ZERO + Number(digit)))
    .join('');
}
