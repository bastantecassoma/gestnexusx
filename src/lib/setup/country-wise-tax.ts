// Country-wise tax database inspired by ERPNext's setup wizard
// Provides default tax rates for countries around the world

// Country code to name mapping (simplified to avoid import issues)
// Includes all countries from the tax database plus additional ones
const countryCodeToName: Record<string, string> = {
  // Core countries from existing system (also in tax database)
  'US': 'United States',
  'GB': 'United Kingdom',
  'AU': 'Australia',
  'NZ': 'New Zealand',
  'IN': 'India',
  'LK': 'Sri Lanka',
  'PK': 'Pakistan',
  'BD': 'Bangladesh',
  'AE': 'United Arab Emirates',
  'SA': 'Saudi Arabia',
  'QA': 'Qatar',
  'KW': 'Kuwait',
  'BH': 'Bahrain',
  'OM': 'Oman',
  'SG': 'Singapore',
  'MY': 'Malaysia',
  'TH': 'Thailand',
  'ID': 'Indonesia',
  'PH': 'Philippines',
  'VN': 'Vietnam',
  'JP': 'Japan',
  'KR': 'South Korea',
  'CN': 'China',
  'HK': 'Hong Kong',
  'TW': 'Taiwan',
  'DE': 'Germany',
  'FR': 'France',
  'IT': 'Italy',
  'ES': 'Spain',
  'PT': 'Portugal',
  'NL': 'Netherlands',
  'BE': 'Belgium',
  'CH': 'Switzerland',
  'SE': 'Sweden',
  'NO': 'Norway',
  'DK': 'Denmark',
  'FI': 'Finland',
  'PL': 'Poland',
  'CZ': 'Czech Republic',
  'HU': 'Hungary',
  'RO': 'Romania',
  'BG': 'Bulgaria',
  'GR': 'Greece',
  'RU': 'Russia',
  'UA': 'Ukraine',
  'TR': 'Turkey',
  'EG': 'Egypt',
  'ZA': 'South Africa',
  'KE': 'Kenya',
  'TZ': 'Tanzania',
  'UG': 'Uganda',
  'MX': 'Mexico',
  'BR': 'Brazil',
  'AR': 'Argentina',
  'CL': 'Chile',
  'CO': 'Colombia',
  'VE': 'Venezuela',
  'MM': 'Myanmar',
  'KH': 'Cambodia',
  'MV': 'Maldives',
  'CA': 'Canada',
  
  // Additional countries from tax database (ensure no duplicates)
  'AL': 'Albania',
  'DZ': 'Algeria',
  'AD': 'Andorra',
  'AO': 'Angola',
  'AG': 'Antigua And Barbuda',
  'AM': 'Armenia',
  'AW': 'Aruba',
  'AZ': 'Azerbaijan',
  'BS': 'Bahamas',
  'BY': 'Belarus',
  'BZ': 'Belize',
  'BJ': 'Benin',
  'BT': 'Bhutan',
  'BO': 'Bolivia',
  'BA': 'Bosnia and Herzegovina',
  'BW': 'Botswana',
  'BN': 'Brunei',
  'BF': 'Burkina Faso',
  'BI': 'Burundi',
  'CV': 'Cape Verde',
  'CF': 'Central African Republic',
  'TD': 'Chad',
  'KM': 'Comoros',
  'CG': 'Congo',
  'CR': 'Costa Rica',
  'HR': 'Croatia',
  'CY': 'Cyprus',
  'DJ': 'Djibouti',
  'DM': 'Dominica',
  'DO': 'Dominican Republic',
  'TL': 'East Timor',
  'SV': 'El Salvador',
  'GQ': 'Equatorial Guinea',
  'ER': 'Eritrea',
  'EE': 'Estonia',
  'SZ': 'Eswatini',
  'ET': 'Ethiopia',
  'FJ': 'Fiji',
  'GA': 'Gabon',
  'GM': 'Gambia',
  'GE': 'Georgia',
  'GD': 'Grenada',
  'GT': 'Guatemala',
  'GN': 'Guinea',
  'GW': 'Guinea-Bissau',
  'GY': 'Guyana',
  'HT': 'Haiti',
  'HN': 'Honduras',
  'IS': 'Iceland',
  'IR': 'Iran',
  'IQ': 'Iraq',
  'JM': 'Jamaica',
  'JO': 'Jordan',
  'KZ': 'Kazakhstan',
  'KI': 'Kiribati',
  'XK': 'Kosovo',
  'KG': 'Kyrgyzstan',
  'LV': 'Latvia',
  'LB': 'Lebanon',
  'LS': 'Lesotho',
  'LR': 'Liberia',
  'LY': 'Libya',
  'LI': 'Liechtenstein',
  'LT': 'Lithuania',
  'LU': 'Luxembourg',
  'MG': 'Madagascar',
  'MW': 'Malawi',
  'ML': 'Mali',
  'MT': 'Malta',
  'MH': 'Marshall Islands',
  'MR': 'Mauritania',
  'MU': 'Mauritius',
  'FM': 'Micronesia',
  'MD': 'Moldova',
  'MC': 'Monaco',
  'MN': 'Mongolia',
  'ME': 'Montenegro',
  'MA': 'Morocco',
  'MZ': 'Mozambique',
  'NA': 'Namibia',
  'NR': 'Nauru',
  'NI': 'Nicaragua',
  'NE': 'Niger',
  'MK': 'North Macedonia',
  'PW': 'Palau',
  'PA': 'Panama',
  'PG': 'Papua New Guinea',
  'PY': 'Paraguay',
  'RW': 'Rwanda',
  'KN': 'Saint Kitts and Nevis',
  'LC': 'Saint Lucia',
  'VC': 'Saint Vincent and the Grenadines',
  'WS': 'Samoa',
  'SM': 'San Marino',
  'ST': 'Sao Tome and Principe',
  'SN': 'Senegal',
  'RS': 'Serbia',
  'SC': 'Seychelles',
  'SL': 'Sierra Leone',
  'SK': 'Slovakia',
  'SI': 'Slovenia',
  'SB': 'Solomon Islands',
  'SO': 'Somalia',
  'SS': 'South Sudan',
  'SD': 'Sudan',
  'SR': 'Suriname',
  'SY': 'Syria',
  'TJ': 'Tajikistan',
  'TG': 'Togo',
  'TO': 'Tonga',
  'TT': 'Trinidad and Tobago',
  'TN': 'Tunisia',
  'TM': 'Turkmenistan',
  'TV': 'Tuvalu',
  'UY': 'Uruguay',
  'UZ': 'Uzbekistan',
  'VU': 'Vanuatu',
  'VA': 'Vatican City',
  'YE': 'Yemen',
  'ZM': 'Zambia',
  'ZW': 'Zimbabwe'
}

export interface CountryTaxTemplate {
  taxName: string
  taxRate: number
  accountName?: string
  isDefault?: boolean
}

export interface CountryTaxData {
  [countryName: string]: {
    [taxTemplateName: string]: CountryTaxTemplate
  }
}

/**
 * Country-wise tax database with default IVA/GST/Sales tax rates
 * Based on ERPNext's country_wise_tax.json but simplified for this system
 */
export const countryWiseTax: CountryTaxData = {
  "Albania": {
    "Albania IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Algeria": {
    "Algeria TVA 19%": {
      taxName: "TVA 19%",
      taxRate: 19.00,
      accountName: "TVA 19%",
      isDefault: true
    },
    "Algeria TVA 9%": {
      taxName: "TVA 9%",
      taxRate: 9.00,
      accountName: "TVA 9%"
    }
  },
  "Andorra": {
    "Andorra IVA": {
      taxName: "IVA",
      taxRate: 4.50,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Angola": {
    "IVA Angola (Regime Geral)": {
      "taxName": "IVA",
      "taxRate": 14.00,
      "accountName": "IVA a Pagar",
      "isDefault": true
    },
    "IVA Angola (Regime Simplificado)": {
      "taxName": "IVA Simplificado",
      "taxRate": 7.00,
      "accountName": "IVA a Pagar",
      "isDefault": false
    }
  },
  "Antigua And Barbuda": {
    "Antigua & Barbuda Sales Tax": {
      taxName: "ABST",
      taxRate: 15.00,
      accountName: "ABST",
      isDefault: true
    }
  },
  "Argentina": {
    "Argentina Tax": {
      taxName: "IVA",
      taxRate: 21.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Armenia": {
    "Armenia Tax": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Aruba": {
    "Aruba Tax": {
      taxName: "IVA",
      taxRate: 1.50,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Australia": {
    "Australia GST": {
      taxName: "GST",
      taxRate: 10.00,
      accountName: "GST Collected",
      isDefault: true
    }
  },
  "Austria": {
    "Austria IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Bahrain": {
    "Bahrain IVA": {
      taxName: "IVA",
      taxRate: 10.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Bangladesh": {
    "Bangladesh IVA": {
      taxName: "IVA",
      taxRate: 15.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Belgium": {
    "Belgium IVA": {
      taxName: "IVA",
      taxRate: 21.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Brazil": {
    "Brazil ICMS": {
      taxName: "ICMS",
      taxRate: 18.00,
      accountName: "ICMS",
      isDefault: true
    }
  },
  "Bulgaria": {
    "Bulgaria IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Canada": {
    "Canada GST/HST": {
      taxName: "GST/HST",
      taxRate: 5.00,
      accountName: "GST/HST",
      isDefault: true
    }
  },
  "Chile": {
    "Chile IVA": {
      taxName: "IVA",
      taxRate: 19.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "China": {
    "China IVA": {
      taxName: "IVA",
      taxRate: 13.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Colombia": {
    "Colombia IVA": {
      taxName: "IVA",
      taxRate: 19.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Croatia": {
    "Croatia IVA": {
      taxName: "IVA",
      taxRate: 25.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Cyprus": {
    "Cyprus IVA": {
      taxName: "IVA",
      taxRate: 19.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Czech Republic": {
    "Czech Republic IVA": {
      taxName: "IVA",
      taxRate: 21.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Denmark": {
    "Denmark IVA": {
      taxName: "IVA",
      taxRate: 25.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Egypt": {
    "Egypt IVA": {
      taxName: "IVA",
      taxRate: 14.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Estonia": {
    "Estonia IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Finland": {
    "Finland IVA": {
      taxName: "IVA",
      taxRate: 24.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "France": {
    "France IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Germany": {
    "Germany IVA": {
      taxName: "IVA",
      taxRate: 19.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Ghana": {
    "Ghana IVA": {
      taxName: "IVA",
      taxRate: 15.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Greece": {
    "Greece IVA": {
      taxName: "IVA",
      taxRate: 24.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Hong Kong": {
    "Hong Kong Profits Tax": {
      taxName: "Profits Tax",
      taxRate: 16.50,
      accountName: "Profits Tax",
      isDefault: true
    }
  },
  "Hungary": {
    "Hungary IVA": {
      taxName: "IVA",
      taxRate: 27.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Iceland": {
    "Iceland IVA": {
      taxName: "IVA",
      taxRate: 24.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "India": {
    "India GST": {
      taxName: "GST",
      taxRate: 18.00,
      accountName: "GST",
      isDefault: true
    }
  },
  "Indonesia": {
    "Indonesia IVA": {
      taxName: "IVA",
      taxRate: 11.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Ireland": {
    "Ireland IVA": {
      taxName: "IVA",
      taxRate: 23.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Israel": {
    "Israel IVA": {
      taxName: "IVA",
      taxRate: 17.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Italy": {
    "Italy IVA": {
      taxName: "IVA",
      taxRate: 22.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Japan": {
    "Japan Consumption Tax": {
      taxName: "Consumption Tax",
      taxRate: 10.00,
      accountName: "Consumption Tax",
      isDefault: true
    }
  },
  "Kenya": {
    "Kenya IVA": {
      taxName: "IVA",
      taxRate: 16.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Latvia": {
    "Latvia IVA": {
      taxName: "IVA",
      taxRate: 21.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Lithuania": {
    "Lithuania IVA": {
      taxName: "IVA",
      taxRate: 21.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Luxembourg": {
    "Luxembourg IVA": {
      taxName: "IVA",
      taxRate: 17.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Malaysia": {
    "Malaysia SST": {
      taxName: "SST",
      taxRate: 10.00,
      accountName: "SST",
      isDefault: true
    }
  },
  "Malta": {
    "Malta IVA": {
      taxName: "IVA",
      taxRate: 18.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Mexico": {
    "Mexico IVA": {
      taxName: "IVA",
      taxRate: 16.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Netherlands": {
    "Netherlands IVA": {
      taxName: "IVA",
      taxRate: 21.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "New Zealand": {
    "New Zealand GST": {
      taxName: "GST",
      taxRate: 15.00,
      accountName: "GST",
      isDefault: true
    }
  },
  "Nigeria": {
    "Nigeria IVA": {
      taxName: "IVA",
      taxRate: 7.50,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Norway": {
    "Norway IVA": {
      taxName: "IVA",
      taxRate: 25.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Pakistan": {
    "Pakistan Sales Tax": {
      taxName: "Sales Tax",
      taxRate: 17.00,
      accountName: "Sales Tax",
      isDefault: true
    }
  },
  "Philippines": {
    "Philippines IVA": {
      taxName: "IVA",
      taxRate: 12.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Poland": {
    "Poland IVA": {
      taxName: "IVA",
      taxRate: 23.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Portugal": {
    "Portugal IVA": {
      taxName: "IVA",
      taxRate: 23.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Qatar": {
    "Qatar IVA": {
      taxName: "IVA",
      taxRate: 5.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Romania": {
    "Romania IVA": {
      taxName: "IVA",
      taxRate: 19.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Russia": {
    "Russia IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Saudi Arabia": {
    "Saudi Arabia IVA": {
      taxName: "IVA",
      taxRate: 15.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Singapore": {
    "Singapore GST": {
      taxName: "GST",
      taxRate: 9.00,
      accountName: "GST",
      isDefault: true
    }
  },
  "Slovakia": {
    "Slovakia IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Slovenia": {
    "Slovenia IVA": {
      taxName: "IVA",
      taxRate: 22.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "South Africa": {
    "South Africa IVA": {
      taxName: "IVA",
      taxRate: 15.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "South Korea": {
    "South Korea IVA": {
      taxName: "IVA",
      taxRate: 10.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Spain": {
    "Spain IVA": {
      taxName: "IVA",
      taxRate: 21.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Sri Lanka": {
    "Sri Lanka IVA": {
      taxName: "IVA",
      taxRate: 15.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Sweden": {
    "Sweden IVA": {
      taxName: "IVA",
      taxRate: 25.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Switzerland": {
    "Switzerland IVA": {
      taxName: "IVA",
      taxRate: 7.70,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Taiwan": {
    "Taiwan IVA": {
      taxName: "IVA",
      taxRate: 5.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Thailand": {
    "Thailand IVA": {
      taxName: "IVA",
      taxRate: 7.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Turkey": {
    "Turkey IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "United Arab Emirates": {
    "UAE IVA": {
      taxName: "IVA",
      taxRate: 5.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "United Kingdom": {
    "UK IVA": {
      taxName: "IVA",
      taxRate: 20.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "United States": {
    "US Sales Tax (Avg)": {
      taxName: "Sales Tax",
      taxRate: 7.25,
      accountName: "Sales Tax",
      isDefault: true
    }
  },
  "Uruguay": {
    "Uruguay IVA": {
      taxName: "IVA",
      taxRate: 22.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Vietnam": {
    "Vietnam IVA": {
      taxName: "IVA",
      taxRate: 10.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Zambia": {
    "Zambia IVA": {
      taxName: "IVA",
      taxRate: 16.00,
      accountName: "IVA",
      isDefault: true
    }
  },
  "Zimbabwe": {
    "Zimbabwe IVA": {
      taxName: "IVA",
      taxRate: 14.50,
      accountName: "IVA",
      isDefault: true
    }
  }
}

/**
 * Get default tax rate for a country
 * Returns the default tax rate or 0 if not found
 */
export function getDefaultTaxRate(countryName: string): number {
  const countryData = countryWiseTax[countryName]
  if (!countryData) return 0
  
  // Find the default tax template
  for (const templateName in countryData) {
    const template = countryData[templateName]
    if (template.isDefault) {
      return template.taxRate
    }
  }
  
  // If no default, return the first tax rate
  const firstTemplate = Object.values(countryData)[0]
  return firstTemplate?.taxRate || 0
}

/**
 * Get tax data for a country
 * Returns all tax templates for the country or empty array if not found
 */
export function getTaxDataForCountry(countryName: string): CountryTaxTemplate[] {
  const countryData = countryWiseTax[countryName]
  if (!countryData) return []
  
  return Object.values(countryData)
}

/**
 * Get tax-inclusive preference for a country
 * Some countries typically use tax-inclusive pricing
 */
export function isTaxInclusiveCountry(countryName: string): boolean {
  // These countries typically use tax-inclusive pricing
  const taxInclusiveCountries = [
    'Australia', 'New Zealand', 'United Kingdom', 'Ireland',
    'Singapore', 'Malaysia', 'South Africa', 'Israel'
  ]
  
  return taxInclusiveCountries.includes(countryName)
}

/**
 * Get comprehensive tax suggestion for a country
 */
export interface TaxSuggestion {
  taxRate: number
  taxInclusive: boolean
  taxNote: string
}

export function getTaxSuggestionForCountry(countryName: string, businessType?: string): TaxSuggestion {
  const taxRate = getDefaultTaxRate(countryName)
  const taxInclusive = isTaxInclusiveCountry(countryName)
  
  let taxNote = ''
  
  if (taxRate > 0) {
    const countryData = countryWiseTax[countryName]
    let taxType = 'tax'
    
    if (countryData) {
      const defaultTemplate = Object.values(countryData).find(t => t.isDefault) || Object.values(countryData)[0]
      if (defaultTemplate) {
        taxType = defaultTemplate.taxName
      }
    }
    
    taxNote = `${countryName} standard ${taxType} rate is ${taxRate}%.`
    
    if (taxInclusive) {
      taxNote += ` Prices in ${countryName} are typically tax-inclusive.`
    } else {
      taxNote += ` Prices in ${countryName} are typically tax-exclusive.`
    }
    
    if (businessType) {
      taxNote += ` For ${businessType} businesses, this rate may vary by product category.`
    }
  } else {
    taxNote = `No standard tax rate found for ${countryName}. Please consult local tax authorities.`
  }
  
  return {
    taxRate,
    taxInclusive,
    taxNote
  }
}

/**
 * Get tax suggestion for a country code (ISO 3166-1 alpha-2)
 * Maps country code to country name first
 */
export function getTaxSuggestionForCountryCode(countryCode: string, businessType?: string): TaxSuggestion {
  const countryName = countryCodeToName[countryCode]
  if (!countryName) {
    return {
      taxRate: 0,
      taxInclusive: false,
      taxNote: `Country code ${countryCode} not recognized. Please check local tax regulations.`
    }
  }
  
  return getTaxSuggestionForCountry(countryName, businessType)
}
