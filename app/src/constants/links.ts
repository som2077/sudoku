/**
 * Official support email address
 */
export const SUPPORT_EMAIL_ADDRESS = "imperial.tech.opc@outlook.com";

/**
 * Creates a pre-filled support mailto URL with subject and template body.
 */
export const createSupportEmailUrl = (options?: {
  platform?: string;
  appVersion?: string;
  osVersion?: string | number;
}) => {
  const subject = "Sudoku King Support & Feedback";
  const platform = options?.platform || "Android";
  const appVersion = options?.appVersion || "3.56.1";
  const osInfo = options?.osVersion ? ` (OS: ${options.osVersion})` : "";

  const body = `Hi Sudoku King Support Team,

[Please describe your issue, question, or feedback here]

---
App: Sudoku King v${appVersion}
Platform: ${platform}${osInfo}
`;

  return `mailto:${SUPPORT_EMAIL_ADDRESS}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
};

/**
 * Application external links and URL configurations
 */
export const APP_LINKS = {
  /**
   * Official Sudoku King website rules route
   */
  RULES_URL: "https://sudokuking.imperialtech.me/rules",

  /**
   * Official Sudoku King website homepage
   */
  WEBSITE_HOME: "https://sudokuking.imperialtech.me",

  /**
   * Official Terms and Conditions URL
   */
  TERMS_URL: "https://sudokuking.imperialtech.me/terms",

  /**
   * Official Privacy Policy URL
   */
  PRIVACY_URL: "https://sudokuking.imperialtech.me/privacy",

  /**
   * Reference rules URL
   */
  REFERENCE_RULES_URL: "https://sudoku.com/sudoku-rules/",

  /**
   * Support contact email address
   */
  SUPPORT_EMAIL_ADDRESS,

  /**
   * Support contact email
   */
  SUPPORT_EMAIL: createSupportEmailUrl(),
} as const;

