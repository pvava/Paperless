import { diacritics } from 'normalize-diacritics/diacritics'

export type SearchTextValue =
  string | number | boolean | bigint | null | undefined

const normalizedCharacters = new Map<string, string>()

function normalizeCharacter(character: string): string {
  const cached = normalizedCharacters.get(character)
  if (cached !== undefined) {
    return cached
  }

  const match = diacritics.find(({ diacritics: pattern }) => {
    pattern.lastIndex = 0
    return pattern.test(character)
  })
  const normalized = match?.letter ?? character
  normalizedCharacters.set(character, normalized)
  return normalized
}

export function normalizeSearchText(value: SearchTextValue): string {
  return Array.from(String(value ?? ''), normalizeCharacter)
    .join('')
    .toLocaleLowerCase()
}

export function getSearchTerms(searchText: SearchTextValue): string[] {
  return normalizeSearchText(searchText).trim().split(/\s+/)
}

export function matchesSearchTerms(
  value: SearchTextValue,
  searchTerms: string[]
): boolean {
  const normalizedValue = normalizeSearchText(value)
  return searchTerms.every((term) => normalizedValue.includes(term))
}

export function matchesSearchText(
  value: SearchTextValue,
  searchText: SearchTextValue
): boolean {
  return matchesSearchTerms(value, getSearchTerms(searchText))
}
