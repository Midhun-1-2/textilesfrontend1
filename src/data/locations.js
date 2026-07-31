import { Country, State } from 'country-state-city';

export function getAllCountries() {
  return Country.getAllCountries()
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function getStatesForCountry(countryIsoCode) {
  if (!countryIsoCode) return [];
  return State.getStatesOfCountry(countryIsoCode)
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function findCountryByIso(isoCode) {
  if (!isoCode) return null;
  return Country.getAllCountries().find((c) => c.isoCode === isoCode.toUpperCase()) || null;
}

export function findCountryByName(name) {
  if (!name) return null;
  const lower = name.toLowerCase();
  return Country.getAllCountries().find((c) => c.name.toLowerCase() === lower) || null;
}

// Nominatim/Google state names don't always exactly match the dataset's
// spelling (e.g. "Delhi" vs "NCT of Delhi"), so try an exact match first and
// fall back to a loose substring match before giving up.
export function findStateByName(countryIsoCode, name) {
  if (!countryIsoCode || !name) return null;
  const lower = name.toLowerCase();
  const states = getStatesForCountry(countryIsoCode);
  return (
    states.find((s) => s.name.toLowerCase() === lower) ||
    states.find((s) => s.name.toLowerCase().includes(lower) || lower.includes(s.name.toLowerCase())) ||
    null
  );
}
