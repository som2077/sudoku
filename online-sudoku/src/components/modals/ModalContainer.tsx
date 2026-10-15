"use client";

import dynamic from "next/dynamic";
import { useSudokuStore } from "@/store/useSudokuStore";

const NewGameModal = dynamic(
  () => import("./NewGameModal").then((m) => m.NewGameModal),
  { ssr: false },
);
const SettingsModal = dynamic(
  () => import("./SettingsModal").then((m) => m.SettingsModal),
  { ssr: false },
);
const StatsModal = dynamic(
  () => import("./StatsModal").then((m) => m.StatsModal),
  { ssr: false },
);
const GameOverModal = dynamic(
  () => import("./GameOverModal").then((m) => m.GameOverModal),
  { ssr: false },
);
const VictoryModal = dynamic(
  () => import("./VictoryModal").then((m) => m.VictoryModal),
  { ssr: false },
);
const DailyChallengeModal = dynamic(
  () => import("./DailyChallengeModal").then((m) => m.DailyChallengeModal),
  { ssr: false },
);
const HowToPlayModal = dynamic(
  () => import("./HowToPlayModal").then((m) => m.HowToPlayModal),
  { ssr: false },
);
const RewardedAdModal = dynamic(
  () => import("@/components/ads/RewardedAdModal").then((m) => m.RewardedAdModal),
  { ssr: false },
);

export function ModalContainer() {
  const activeModal = useSudokuStore((s) => s.activeModal);
  const rewardedAdType = useSudokuStore((s) => s.rewardedAdType);
  const closeModal = useSudokuStore((s) => s.closeModal);
  const rewardHint = useSudokuStore((s) => s.rewardHint);
  const secondChance = useSudokuStore((s) => s.secondChance);

  if (!activeModal || activeModal === "none") {
    return null;
  }

  return (
    <>
      {activeModal === "new-game" && <NewGameModal />}
      {activeModal === "settings" && <SettingsModal />}
      {activeModal === "stats" && <StatsModal />}
      {activeModal === "game-over" && <GameOverModal />}
      {activeModal === "victory" && <VictoryModal />}
      {activeModal === "daily" && <DailyChallengeModal />}
      {activeModal === "how-to-play" && <HowToPlayModal />}
      {activeModal === "rewarded-ad" && (
        <RewardedAdModal
          isOpen={true}
          rewardType={rewardedAdType || "hint"}
          onClose={closeModal}
          onRewardClaimed={() => {
            if (rewardedAdType === "revive") {
              secondChance();
            } else {
              rewardHint();
            }
          }}
        />
      )}
    </>
  );
}
