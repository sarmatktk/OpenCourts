const streetTypes = new Set([
  'street', 'st', 'road', 'rd', 'avenue', 'ave', 'boulevard', 'blvd', 'drive', 'dr',
  'lane', 'ln', 'terrace', 'ter', 'court', 'ct', 'circle', 'cir', 'way', 'place', 'pl',
  'parkway', 'pkwy', 'highway', 'hwy', 'crescent', 'close', 'square', 'sq', 'trail', 'trl',
  'rue', 'straße', 'strasse', 'str', 'via', 'calle', 'avenida', 'straat', 'weg', 'gasse'
]);
const unitTerms = new Set(['apartment', 'apt', 'suite', 'unit', 'floor', 'fl', 'room']);

export function isStreetAddress(value: string): boolean {
  const words = value.toLocaleLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const hasLeadingStreetNumber = words.length >= 2 && words[0].length <= 6 && /^\p{N}+$/u.test(words[0]);
  return words.some(word => unitTerms.has(word)) || (hasLeadingStreetNumber && words.some(word => streetTypes.has(word)));
}
