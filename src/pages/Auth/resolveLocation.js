import { findCountryByIso, findCountryByName, findStateByName } from '../../data/locations';

async function fromGoogle(latitude, longitude, key) {
  const res = await fetch(
    `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${key}`
  );
  const data = await res.json();
  const components = data.results?.[0]?.address_components;
  if (!components) return null;

  const find = (type) => components.find((c) => c.types.includes(type));
  const countryComp = find('country');
  const stateComp = find('administrative_area_level_1');
  const cityComp = find('locality') || find('postal_town') || find('administrative_area_level_2');
  const pincodeComp = find('postal_code');
  const streetNumber = find('street_number');
  const route = find('route');
  const sublocality = find('sublocality') || find('neighborhood');

  return {
    countryIso: countryComp?.short_name || null,
    countryName: countryComp?.long_name || null,
    stateName: stateComp?.long_name || null,
    city: cityComp?.long_name || null,
    pincode: pincodeComp?.long_name || null,
    houseNumber: streetNumber?.long_name || null,
    street: [route?.long_name, sublocality?.long_name].filter(Boolean).join(', '),
  };
}

async function fromNominatim(latitude, longitude) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&addressdetails=1`
  );
  const data = await res.json();
  const a = data.address;
  if (!a) return null;

  return {
    countryIso: a.country_code ? a.country_code.toUpperCase() : null,
    countryName: a.country || null,
    stateName: a.state || a.region || null,
    city: a.city || a.town || a.village || a.county || null,
    pincode: a.postcode || null,
    houseNumber: a.house_number || null,
    street: [a.road, a.suburb || a.neighbourhood].filter(Boolean).join(', '),
  };
}

// Resolves raw coordinates into form-ready fields, matching them against the
// country-state-city dataset so the Country/State selects can be set
// directly. Falls back to the free, keyless Nominatim service when no Google
// Maps key is configured — set VITE_GOOGLE_MAPS_API_KEY any time to switch to
// Google's results, no other code changes needed.
export async function resolveLocation(latitude, longitude) {
  const key = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
  let raw = null;
  try {
    raw = key ? await fromGoogle(latitude, longitude, key) : await fromNominatim(latitude, longitude);
  } catch {
    raw = null;
  }
  if (!raw) return null;

  const country = (raw.countryIso && findCountryByIso(raw.countryIso)) || findCountryByName(raw.countryName);
  const state = country && raw.stateName ? findStateByName(country.isoCode, raw.stateName) : null;

  return {
    countryIsoCode: country?.isoCode || '',
    stateIsoCode: state?.isoCode || '',
    city: raw.city || '',
    pincode: raw.pincode || '',
    houseNumber: raw.houseNumber || '',
    street: raw.street || '',
    matchedCountry: Boolean(country),
    matchedState: Boolean(state),
  };
}
