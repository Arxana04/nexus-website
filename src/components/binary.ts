export const nexusBytes = ['01001110', '01000101', '01011000', '01010101', '01010011']

// Rotate through the letters of NEXUS, or flip the shorter groups in place.
export function binaryValue(index: number, step: number) {
  if (index % 7 === 0) return nexusBytes[(index / 7 + step) % nexusBytes.length]
  if (index % 3 === 0) return ['10', '11', '01', '00'][(index + step) % 4]
  return String((index + step) % 2)
}
