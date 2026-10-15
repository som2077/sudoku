import React, { memo } from "react";
import { StyleSheet, TouchableOpacity, View, Alert } from "react-native";
import { RotateCcw, Eraser, Pencil, Lightbulb } from "lucide-react-native";
import { Text } from "../ui/Text";
import { useGameStore } from "../../store/useGameStore";
import { haptics } from "../../utils/haptics";
import { useTranslation } from "../../i18n";
import { showRewardedAd } from "../../services/adManager";

interface CellActionPopupProps {
  selectedCell: number;
  cellSize: number;
  boardSize: number;
  onClose?: () => void;
}

const NUM_ROW_1 = [1, 2, 3, 4, 5];
const NUM_ROW_2 = [6, 7, 8, 9];

function CellActionPopup({
  selectedCell,
  cellSize,
  boardSize,
  onClose,
}: CellActionPopupProps) {
  const placeNumber = useGameStore((s) => s.placeNumber);
  const toggleNote = useGameStore((s) => s.toggleNote);
  const isNotesMode = useGameStore((s) => s.isNotesMode);
  const toggleNotesMode = useGameStore((s) => s.toggleNotesMode);
  const undo = useGameStore((s) => s.undo);
  const erase = useGameStore((s) => s.erase);
  const triggerHint = useGameStore((s) => s.useHint);
  const hintsRemaining = useGameStore((s) => s.hintsRemaining);
  const isPremium = useGameStore((s) => s.isPremium);
  const { t } = useTranslation();

  // Cell position on the board grid
  const cellRow = Math.floor(selectedCell / 9);
  const cellCol = selectedCell % 9;
  const cellLeft =
    2 + cellCol * cellSize + Math.floor(cellCol / 3) * 2 + (cellCol % 3);
  const cellTop =
    2 + cellRow * cellSize + Math.floor(cellRow / 3) * 2 + (cellRow % 3);

  const popupWidth = Math.min(boardSize - 16, 330);
  const popupHeight = 202;

  // Place above for lower rows (5-8), place below for upper rows (0-4)
  const isAbove = cellRow >= 5;
  const popupTop = isAbove
    ? Math.max(-10, cellTop - popupHeight - 10)
    : Math.min(boardSize + 10, cellTop + cellSize + 10);
  const popupLeft = (boardSize - popupWidth) / 2;

  // Align caret arrow to center of selected cell
  const cellCenterX = cellLeft + cellSize / 2;
  const caretLeft = Math.max(
    22,
    Math.min(popupWidth - 36, cellCenterX - popupLeft - 7),
  );

  const handleNumberPress = (num: number) => {
    haptics.tapSound();
    if (isNotesMode) {
      toggleNote(num);
    } else {
      placeNumber(num);
      onClose?.();
    }
  };

  const handleHintPress = () => {
    haptics.impactLight();
    haptics.tapSound();
    if (isPremium || hintsRemaining > 0) {
      triggerHint();
    } else {
      Alert.alert(
        t("game.outOfHints"),
        t("game.watchAdPrompt"),
        [
          { text: t("game.cancel"), style: "cancel" },
          {
            text: t("game.watchAd"),
            onPress: () =>
              showRewardedAd(
                () => {
                  useGameStore.getState().addHint();
                  setTimeout(triggerHint, 500);
                },
                (errMsg) => Alert.alert("Ad Notice", errMsg),
                isPremium,
              ),
          },
        ],
        { cancelable: true },
      );
    }
  };

  return (
    <View
      style={[
        styles.popupCard,
        {
          width: popupWidth,
          top: popupTop,
          left: popupLeft,
        },
      ]}
      pointerEvents="box-none"
    >
      {/* ── Caret Arrow ── */}
      {isAbove ? (
        <View style={[styles.caretDown, { left: caretLeft }]} />
      ) : (
        <View style={[styles.caretUp, { left: caretLeft }]} />
      )}

      {/* ── Top Row: 4 Action Tool Buttons ── */}
      <View style={styles.toolsRow}>
        {/* Undo */}
        <TouchableOpacity
          onPress={() => {
            haptics.impactLight();
            haptics.tapSound();
            undo();
          }}
          style={styles.toolCol}
          activeOpacity={0.65}
          accessibilityRole="button"
          accessibilityLabel="Undo"
        >
          <View style={styles.toolIconWrapUndo}>
            <RotateCcw size={18} color="#94A3B8" strokeWidth={2.4} />
          </View>
          <Text style={styles.toolLabelMuted}>Undo</Text>
        </TouchableOpacity>

        {/* Erase */}
        <TouchableOpacity
          onPress={() => {
            haptics.impactLight();
            haptics.tapSound();
            erase();
          }}
          style={styles.toolCol}
          activeOpacity={0.65}
          accessibilityRole="button"
          accessibilityLabel="Erase"
        >
          <View style={styles.toolIconWrapDefault}>
            <Eraser size={18} color="#334155" strokeWidth={2.4} />
          </View>
          <Text style={styles.toolLabel}>Erase</Text>
        </TouchableOpacity>

        {/* Notes */}
        <TouchableOpacity
          onPress={() => {
            haptics.selection();
            haptics.tapSound();
            toggleNotesMode();
          }}
          style={styles.toolCol}
          activeOpacity={0.65}
          accessibilityRole="button"
          accessibilityLabel="Notes"
        >
          <View
            style={[
              styles.toolIconWrapDefault,
              isNotesMode && styles.toolIconWrapActive,
            ]}
          >
            <Pencil
              size={18}
              color={isNotesMode ? "#2563EB" : "#334155"}
              strokeWidth={2.4}
            />
          </View>
          <Text
            style={[styles.toolLabel, isNotesMode && styles.toolLabelActive]}
          >
            Notes
          </Text>
        </TouchableOpacity>

        {/* Hint */}
        <TouchableOpacity
          onPress={handleHintPress}
          style={styles.toolCol}
          activeOpacity={0.65}
          accessibilityRole="button"
          accessibilityLabel="Hint"
        >
          <View style={styles.toolIconWrapHint}>
            <Lightbulb size={18} color="#D97706" strokeWidth={2.4} />
          </View>
          <View style={styles.hintLabelWrap}>
            <Text style={styles.toolLabel}>Hint</Text>
            <View style={styles.hintBadge}>
              <Text style={styles.hintBadgeText}>
                {isPremium ? "∞" : hintsRemaining}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* ── Numbers Row 1: 1, 2, 3, 4, 5 ── */}
      <View style={styles.numberRow1}>
        {NUM_ROW_1.map((num) => (
          <TouchableOpacity
            key={`num-${num}`}
            onPress={() => handleNumberPress(num)}
            style={styles.numButton}
            activeOpacity={0.65}
            accessibilityRole="button"
            accessibilityLabel={`Number ${num}`}
          >
            <Text style={styles.numButtonText}>{num}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── Numbers Row 2: 6, 7, 8, 9 (Centered) ── */}
      <View style={styles.numberRow2}>
        {NUM_ROW_2.map((num) => (
          <TouchableOpacity
            key={`num-${num}`}
            onPress={() => handleNumberPress(num)}
            style={styles.numButton}
            activeOpacity={0.65}
            accessibilityRole="button"
            accessibilityLabel={`Number ${num}`}
          >
            <Text style={styles.numButtonText}>{num}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  popupCard: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 16,
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 12,
    zIndex: 999,
  },
  caretUp: {
    position: "absolute",
    top: -7,
    width: 14,
    height: 14,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderColor: "#E2E8F0",
    transform: [{ rotate: "45deg" }],
    zIndex: 1000,
  },
  caretDown: {
    position: "absolute",
    bottom: -7,
    width: 14,
    height: 14,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderRightWidth: 1,
    borderColor: "#E2E8F0",
    transform: [{ rotate: "45deg" }],
    zIndex: 1000,
  },
  toolsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  toolCol: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 54,
  },
  toolIconWrapUndo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  toolIconWrapDefault: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#F1F5F9",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  toolIconWrapActive: {
    backgroundColor: "#EFF6FF",
    borderWidth: 1.5,
    borderColor: "#3B82F6",
  },
  toolIconWrapHint: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#FEF3C7",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  toolLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
  },
  toolLabelMuted: {
    fontSize: 12,
    fontWeight: "600",
    color: "#94A3B8",
  },
  toolLabelActive: {
    color: "#2563EB",
  },
  hintLabelWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  hintBadge: {
    backgroundColor: "#F59E0B",
    borderRadius: 999,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  hintBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "800",
  },
  numberRow1: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  numberRow2: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 2,
  },
  numButton: {
    flex: 1,
    maxWidth: 54,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.2,
    borderColor: "#E2E8F0",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000000",
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  numButtonText: {
    fontSize: 23,
    fontWeight: "800",
    color: "#0F172A",
  },
});

export default memo(CellActionPopup);
