export const AFRICAN_COUNTRIES = [
  ["Algeria", "DZD"], ["Angola", "AOA"], ["Benin", "XOF"], ["Botswana", "BWP"],
  ["Burkina Faso", "XOF"], ["Burundi", "BIF"], ["Cabo Verde", "CVE"], ["Cameroon", "XAF"],
  ["Central African Republic", "XAF"], ["Chad", "XAF"], ["Comoros", "KMF"], ["Republic of the Congo", "XAF"],
  ["Democratic Republic of the Congo", "CDF"], ["Côte d’Ivoire", "XOF"], ["Djibouti", "DJF"],
  ["Egypt", "EGP"], ["Equatorial Guinea", "XAF"], ["Eritrea", "ERN"], ["Eswatini", "SZL"],
  ["Ethiopia", "ETB"], ["Gabon", "XAF"], ["The Gambia", "GMD"], ["Ghana", "GHS"],
  ["Guinea", "GNF"], ["Guinea-Bissau", "XOF"], ["Kenya", "KES"], ["Lesotho", "LSL"],
  ["Liberia", "LRD"], ["Libya", "LYD"], ["Madagascar", "MGA"], ["Malawi", "MWK"],
  ["Mali", "XOF"], ["Mauritania", "MRU"], ["Mauritius", "MUR"], ["Morocco", "MAD"],
  ["Mozambique", "MZN"], ["Namibia", "NAD"], ["Niger", "XOF"], ["Nigeria", "NGN"],
  ["Rwanda", "RWF"], ["São Tomé and Príncipe", "STN"], ["Senegal", "XOF"], ["Seychelles", "SCR"],
  ["Sierra Leone", "SLE"], ["Somalia", "SOS"], ["South Africa", "ZAR"], ["South Sudan", "SSP"],
  ["Sudan", "SDG"], ["Tanzania", "TZS"], ["Togo", "XOF"], ["Tunisia", "TND"],
  ["Uganda", "UGX"], ["Zambia", "ZMW"], ["Zimbabwe", "ZWG"]
] as const;

export function currencyForCountry(country: string) {
  return AFRICAN_COUNTRIES.find(([name]) => name === country)?.[1] || "USD";
}

export function formatMoney(amount: number, currency = "NGN") {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(amount) || 0);
  } catch {
    return currency + " " + (Number(amount) || 0).toFixed(2);
  }
}
