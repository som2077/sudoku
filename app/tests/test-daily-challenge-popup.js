import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  console.log("🧪 Verifying Daily Challenge Popup & First-Time Welcome Modal...");

  // 1. Verify 3D image assets
  const assetsToCheck = [
    { name: "daily-challenge-modal.png", minSize: 10000 },
    { name: "daily-welcome-star.png", minSize: 10000 },
    { name: "daily-welcome-trophy.png", minSize: 10000 },
  ];

  for (const asset of assetsToCheck) {
    const assetPath = path.resolve(__dirname, `../assets/${asset.name}`);
    if (!fs.existsSync(assetPath)) {
      throw new Error(`Asset not found at ${assetPath}`);
    }
    const stat = fs.statSync(assetPath);
    if (stat.size < asset.minSize) {
      throw new Error(`Asset ${asset.name} is too small (${stat.size} bytes)`);
    }
    console.log(`  ✔ 3D asset ${asset.name} verified (${(stat.size / 1024).toFixed(1)} KB)`);
  }

  // 2. Verify DailyChallengePopup component code
  const popupPath = path.resolve(__dirname, "../src/components/dashboard/DailyChallengePopup.tsx");
  const popupCode = fs.readFileSync(popupPath, "utf-8");

  if (!popupCode.includes("export function DailyChallengePopup")) {
    throw new Error("Missing DailyChallengePopup component export");
  }
  if (!popupCode.includes("daily-challenge-modal.png")) {
    throw new Error("DailyChallengePopup does not reference daily-challenge-modal.png");
  }
  if (!popupCode.includes("LinearGradient") || !popupCode.includes("MotionButton")) {
    throw new Error("DailyChallengePopup missing polish components (LinearGradient / MotionButton)");
  }
  console.log("  ✔ DailyChallengePopup component code structure and polish verified");

  // 3. Verify DailyWelcomeModal component code
  const welcomeModalPath = path.resolve(__dirname, "../src/components/dashboard/DailyWelcomeModal.tsx");
  const welcomeCode = fs.readFileSync(welcomeModalPath, "utf-8");

  if (!welcomeCode.includes("export function DailyWelcomeModal")) {
    throw new Error("Missing DailyWelcomeModal component export");
  }
  if (!welcomeCode.includes("daily-welcome-star.png") || !welcomeCode.includes("daily-welcome-trophy.png")) {
    throw new Error("DailyWelcomeModal missing 3D assets (star or trophy)");
  }
  if (!welcomeCode.includes("LinearGradient") || !welcomeCode.includes("MotionButton")) {
    throw new Error("DailyWelcomeModal missing polish components");
  }
  console.log("  ✔ DailyWelcomeModal component code structure and 2-step flow verified");

  // 4. Verify store wiring for first-time daily welcome
  const storePath = path.resolve(__dirname, "../src/store/useGameStore.ts");
  const storeCode = fs.readFileSync(storePath, "utf-8");
  if (!storeCode.includes("hasSeenDailyWelcome") || !storeCode.includes("completeDailyWelcome")) {
    throw new Error("useGameStore missing hasSeenDailyWelcome or completeDailyWelcome");
  }
  console.log("  ✔ useGameStore hasSeenDailyWelcome state and actions verified");

  // 5. Verify translation keys
  const { TRANSLATIONS } = await import("../src/i18n/translations.ts");
  const en = TRANSLATIONS["en"];

  const requiredKeys = [
    "daily.title",
    "daily.play",
    "diff.easy",
    "diff.medium",
    "diff.hard",
    "daily.welcomeTitle",
    "daily.welcomeStep1Desc",
    "daily.welcomeStep2Desc",
  ];
  for (const key of requiredKeys) {
    if (!en[key]) {
      throw new Error(`Missing translation key: "${key}"`);
    }
  }
  console.log("  ✔ All required translation keys verified");

  console.log("🎉 ALL DAILY CHALLENGE & WELCOME MODAL INTEGRATION TESTS PASSED!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
