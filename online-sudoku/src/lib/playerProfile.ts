export interface PlayerProfile {
  id?: string;
  username: string;
  countryCode: string;
  countryName: string;
  avatarSeed: string;
  isCustomCountry?: boolean;
}

const PROFILE_KEY = "sudoku_king_player_profile_v1";

export const COUNTRIES = [
  { code: "IN", name: "India", flag: "🇮🇳" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
  { code: "JP", name: "Japan", flag: "🇯🇵" },
  { code: "KR", name: "South Korea", flag: "🇰🇷" },
  { code: "BR", name: "Brazil", flag: "🇧🇷" },
  { code: "ES", name: "Spain", flag: "🇪🇸" },
  { code: "IT", name: "Italy", flag: "🇮🇹" },
  { code: "NL", name: "Netherlands", flag: "🇳🇱" },
  { code: "PK", name: "Pakistan", flag: "🇵🇰" },
  { code: "BD", name: "Bangladesh", flag: "🇧🇩" },
  { code: "AE", name: "United Arab Emirates", flag: "🇦🇪" },
  { code: "SA", name: "Saudi Arabia", flag: "🇸🇦" },
  { code: "SG", name: "Singapore", flag: "🇸🇬" },
  { code: "ID", name: "Indonesia", flag: "🇮🇩" },
  { code: "PH", name: "Philippines", flag: "🇵🇭" },
  { code: "MY", name: "Malaysia", flag: "🇲🇾" },
  { code: "TH", name: "Thailand", flag: "🇹🇭" },
  { code: "VN", name: "Vietnam", flag: "🇻🇳" },
  { code: "NP", name: "Nepal", flag: "🇳🇵" },
  { code: "LK", name: "Sri Lanka", flag: "🇱🇰" },
  { code: "MX", name: "Mexico", flag: "🇲🇽" },
  { code: "AR", name: "Argentina", flag: "🇦🇷" },
  { code: "ZA", name: "South Africa", flag: "🇿🇦" },
  { code: "NZ", name: "New Zealand", flag: "🇳🇿" },
  { code: "SE", name: "Sweden", flag: "🇸🇪" },
  { code: "CH", name: "Switzerland", flag: "🇨🇭" },
  { code: "PL", name: "Poland", flag: "🇵🇱" },
  { code: "TR", name: "Turkey", flag: "🇹🇷" },
  { code: "EG", name: "Egypt", flag: "🇪🇬" },
  { code: "NG", name: "Nigeria", flag: "🇳🇬" },
];

// Universal Unicode regional indicator flag generator: works for all 250+ country codes
export const getCountryFlag = (code?: string): string => {
  if (!code || code.length !== 2) return "🌐";
  const upper = code.toUpperCase();
  const first = upper.charCodeAt(0) - 65 + 0x1f1e6;
  const second = upper.charCodeAt(1) - 65 + 0x1f1e6;
  if (
    first < 0x1f1e6 ||
    first > 0x1f1ff ||
    second < 0x1f1e6 ||
    second > 0x1f1ff
  ) {
    return "🌐";
  }
  return String.fromCodePoint(first, second);
};

export const getCountryName = (code?: string): string => {
  if (!code || code.length !== 2) return "Global";
  const upper = code.toUpperCase();
  const found = COUNTRIES.find((c) => c.code === upper);
  if (found) return found.name;
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "region" });
    const name = dn.of(upper);
    if (name) return name;
  } catch {}
  return upper;
};

// Fast client-side timezone to ISO-3166-1 country code lookup
const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  "Asia/Kolkata": "IN",
  "Asia/Calcutta": "IN",
  "Asia/Karachi": "PK",
  "Asia/Dhaka": "BD",
  "Asia/Kathmandu": "NP",
  "Asia/Colombo": "LK",
  "Asia/Dubai": "AE",
  "Asia/Riyadh": "SA",
  "Asia/Tokyo": "JP",
  "Asia/Seoul": "KR",
  "Asia/Singapore": "SG",
  "Asia/Bangkok": "TH",
  "Asia/Jakarta": "ID",
  "Asia/Manila": "PH",
  "Asia/Kuala_Lumpur": "MY",
  "Asia/Hong_Kong": "HK",
  "Asia/Taipei": "TW",
  "Asia/Shanghai": "CN",
  "Europe/London": "GB",
  "Europe/Berlin": "DE",
  "Europe/Paris": "FR",
  "Europe/Madrid": "ES",
  "Europe/Rome": "IT",
  "Europe/Amsterdam": "NL",
  "Europe/Brussels": "BE",
  "Europe/Vienna": "AT",
  "Europe/Zurich": "CH",
  "Europe/Stockholm": "SE",
  "Europe/Oslo": "NO",
  "Europe/Copenhagen": "DK",
  "Europe/Helsinki": "FI",
  "Europe/Warsaw": "PL",
  "Europe/Prague": "CZ",
  "Europe/Budapest": "HU",
  "Europe/Bucharest": "RO",
  "Europe/Athens": "GR",
  "Europe/Dublin": "IE",
  "Europe/Lisbon": "PT",
  "Europe/Moscow": "RU",
  "Europe/Kyiv": "UA",
  "Europe/Istanbul": "TR",
  "America/New_York": "US",
  "America/Detroit": "US",
  "America/Kentucky/Louisville": "US",
  "America/Indiana/Indianapolis": "US",
  "America/Chicago": "US",
  "America/Denver": "US",
  "America/Los_Angeles": "US",
  "America/Phoenix": "US",
  "America/Anchorage": "US",
  "Pacific/Honolulu": "US",
  "America/Toronto": "CA",
  "America/Vancouver": "CA",
  "America/Montreal": "CA",
  "America/Edmonton": "CA",
  "America/Winnipeg": "CA",
  "America/Halifax": "CA",
  "America/Sao_Paulo": "BR",
  "America/Buenos_Aires": "AR",
  "America/Mexico_City": "MX",
  "America/Bogota": "CO",
  "America/Lima": "PE",
  "America/Santiago": "CL",
  "Australia/Sydney": "AU",
  "Australia/Melbourne": "AU",
  "Australia/Brisbane": "AU",
  "Australia/Perth": "AU",
  "Australia/Adelaide": "AU",
  "Australia/Darwin": "AU",
  "Australia/Hobart": "AU",
  "Pacific/Auckland": "NZ",
  "Africa/Cairo": "EG",
  "Africa/Johannesburg": "ZA",
  "Africa/Lagos": "NG",
  "Africa/Nairobi": "KE",
};

export function detectCountrySync(): { code: string; name: string } {
  if (typeof window === "undefined") {
    return { code: "IN", name: "India" };
  }

  // 1. Timezone matching
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_COUNTRY[tz]) {
      const code = TIMEZONE_TO_COUNTRY[tz];
      return { code, name: getCountryName(code) };
    }
  } catch {}

  // 2. Browser language / locale matching (e.g. "en-IN" -> "IN")
  try {
    const locales = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    for (const lang of locales) {
      if (!lang) continue;
      const locale = new Intl.Locale(lang);
      if (locale.region && locale.region.length === 2) {
        const code = locale.region.toUpperCase();
        return { code, name: getCountryName(code) };
      }
    }
  } catch {}

  return { code: "IN", name: "India" };
}

let isDetectingLocation = false;

export async function detectAndSyncLocation(): Promise<void> {
  if (typeof window === "undefined" || isDetectingLocation) return;
  isDetectingLocation = true;

  try {
    let detectedCode: string | null = null;

    // 1. Try internal edge API /api/geo
    try {
      const res = await fetch("/api/geo", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (
          data?.country &&
          typeof data.country === "string" &&
          data.country.length === 2
        ) {
          detectedCode = data.country.toUpperCase();
        }
      }
    } catch {}

    // 2. If running locally or no header, fallback to fast public Geo API
    if (!detectedCode) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        const res = await fetch("https://api.country.is/", {
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
        if (res.ok) {
          const data = await res.json();
          if (
            data?.country &&
            typeof data.country === "string" &&
            data.country.length === 2
          ) {
            detectedCode = data.country.toUpperCase();
          }
        }
      } catch {}
    }

    if (detectedCode) {
      const profile = getPlayerProfile();
      // If user hasn't explicitly set a custom country and the country differs
      if (!profile.isCustomCountry && profile.countryCode !== detectedCode) {
        const updated: PlayerProfile = {
          ...profile,
          countryCode: detectedCode,
          countryName: getCountryName(detectedCode),
        };
        savePlayerProfile(updated);
      }
    }
  } catch (err) {
    console.warn("Location detection failed:", err);
  } finally {
    isDetectingLocation = false;
  }
}

let cachedProfile: PlayerProfile | null = null;
const profileListeners = new Set<() => void>();

export const subscribePlayerProfile = (listener: () => void): (() => void) => {
  profileListeners.add(listener);
  return () => {
    profileListeners.delete(listener);
  };
};

export const getPlayerProfile = (): PlayerProfile => {
  if (cachedProfile) return cachedProfile;
  if (typeof window === "undefined") {
    return {
      id: "server-side-fallback",
      username: "SudokuPlayer",
      countryCode: "IN",
      countryName: "India",
      avatarSeed: "player",
    };
  }

  const detected = detectCountrySync();

  try {
    const stored = localStorage.getItem(PROFILE_KEY);
    if (stored) {
      cachedProfile = JSON.parse(stored) as PlayerProfile;
      let needsSave = false;
      if (!cachedProfile.id) {
        cachedProfile.id =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : Math.random().toString(36).substring(2, 15);
        needsSave = true;
      }
      // If user hasn't chosen custom country and old profile had wrong/default country, update it!
      if (
        !cachedProfile.isCustomCountry &&
        cachedProfile.countryCode !== detected.code
      ) {
        cachedProfile.countryCode = detected.code;
        cachedProfile.countryName = detected.name;
        needsSave = true;
      }
      if (needsSave) {
        localStorage.setItem(PROFILE_KEY, JSON.stringify(cachedProfile));
      }
      void detectAndSyncLocation();
      return cachedProfile;
    }
  } catch (error) {
    console.warn("Could not read player profile:", error);
  }

  const randomNum = Math.floor(1000 + Math.random() * 9000);
  cachedProfile = {
    id:
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : Math.random().toString(36).substring(2, 15),
    username: `Solver_${randomNum}`,
    countryCode: detected.code,
    countryName: detected.name,
    avatarSeed: String(randomNum),
    isCustomCountry: false,
  };

  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(cachedProfile));
  } catch (error) {
    console.warn("Could not save player profile:", error);
  }

  void detectAndSyncLocation();

  return cachedProfile;
};

export const savePlayerProfile = (profile: PlayerProfile): void => {
  const sanitized: PlayerProfile = {
    ...profile,
    username:
      (profile.username || "Player")
        .replace(/[<>'"&]/g, "")
        .replace(/[\x00-\x1F\x7F]/g, "")
        .trim()
        .slice(0, 24) || "Player",
  };
  cachedProfile = sanitized;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(sanitized));
    } catch (error) {
      console.warn("Could not save player profile:", error);
    }
  }
  profileListeners.forEach((listener) => listener());
};
