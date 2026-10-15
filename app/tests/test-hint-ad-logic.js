import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function run() {
  console.log("🧪 Verifying 3 Hints Expiry -> Rewarded Ad Logic (No Paywall)...");

  // 1. Check TopBar.tsx
  const topBarPath = path.resolve(__dirname, "../src/components/game/TopBar.tsx");
  const topBarCode = fs.readFileSync(topBarPath, "utf-8");

  // Verify that hints dropping to 0 does NOT call onOpenPaywall
  const effectMatch = topBarCode.match(/hintsRemaining === 0[\s\S]*?prevHintsRef\.current = hintsRemaining;/);
  if (!effectMatch) {
    throw new Error("Could not find hintsRemaining === 0 effect in TopBar.tsx");
  }
  const effectCode = effectMatch[0];
  if (effectCode.includes("onOpenPaywall")) {
    throw new Error("TopBar.tsx still calls onOpenPaywall when hintsRemaining === 0! Must show ads instead.");
  }
  if (!effectCode.includes("watchAdPrompt") && !effectCode.includes("showRewardedAd")) {
    throw new Error("TopBar.tsx effect does not offer rewarded ad when hintsRemaining === 0");
  }
  console.log("  ✔ TopBar.tsx 0-hints effect verified: offers rewarded ad, no paywall");

  // Verify that clicking hint with 0 hints calls showRewardedAd / watchAdPrompt, NOT onOpenPaywall
  const hintClickMatch = topBarCode.match(/const handleHintClick = \(\) => {[\s\S]*?};/);
  if (!hintClickMatch) {
    throw new Error("Could not find handleHintClick in TopBar.tsx");
  }
  const hintClickCode = hintClickMatch[0];
  if (hintClickCode.includes("onOpenPaywall")) {
    throw new Error("handleHintClick still calls onOpenPaywall when hints are 0! Must offer rewarded ad.");
  }
  if (!hintClickCode.includes("showRewardedAd") || !hintClickCode.includes("watchAdPrompt")) {
    throw new Error("handleHintClick does not offer rewarded ad when hints are 0");
  }
  console.log("  ✔ TopBar.tsx handleHintClick verified: prompts for rewarded ad, no paywall");

  // 2. Check CellActionPopup.tsx
  const cellPopupPath = path.resolve(__dirname, "../src/components/game/CellActionPopup.tsx");
  const cellPopupCode = fs.readFileSync(cellPopupPath, "utf-8");
  if (cellPopupCode.includes("onOpenPaywall")) {
    throw new Error("CellActionPopup.tsx contains unexpected onOpenPaywall call");
  }
  if (!cellPopupCode.includes("showRewardedAd") || !cellPopupCode.includes("watchAdPrompt")) {
    throw new Error("CellActionPopup.tsx does not offer rewarded ad when hints are 0");
  }
  console.log("  ✔ CellActionPopup.tsx hint button verified: prompts for rewarded ad when hints are 0");

  console.log("🎉 ALL HINT AD LOGIC VERIFICATION TESTS PASSED!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
