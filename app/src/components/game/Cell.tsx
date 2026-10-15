import React, { memo, useCallback, useEffect, useRef } from "react";
import { Animated, TouchableOpacity, View, StyleSheet } from "react-native";
import { Text } from "../Text";
import { haptics } from "../../utils/haptics";

const NOTE_DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as const;

interface CellProps {
  index: number;
  value: number | null;
  notes: number;
  isSelected: boolean;
  isLocked: boolean;
  isError: boolean;
  isHighlighted: boolean;
  isSameValue: boolean;
  isCorrectEntryAnimating: boolean;
  isCorrectGlowRow: boolean;
  correctNumberOpacity?: Animated.Value;
  correctNumberScale?: Animated.Value;
  correctGlowOpacity?: Animated.Value;
  isBlockCompleting: boolean;
  completionProgress?: Animated.Value;
  completionStage?: "flash" | "fill" | "pulse" | null;
  completionScale?: Animated.Value;
  onPress: (index: number) => void;
}

const Cell = ({
  index,
  value,
  notes,
  isSelected,
  isLocked,
  isError,
  isHighlighted,
  isSameValue,
  isCorrectEntryAnimating,
  isCorrectGlowRow,
  correctNumberOpacity,
  correctNumberScale,
  correctGlowOpacity,
  isBlockCompleting,
  completionProgress,
  completionStage,
  completionScale,
  onPress,
}: CellProps) => {
  const entryScale = useRef(new Animated.Value(1)).current;
  const shakeX = useRef(new Animated.Value(0)).current;
  const selectBounce = useRef(new Animated.Value(1)).current;
  const prevValue = useRef(value);
  const prevIsError = useRef(isError);
  const prevSelected = useRef(isSelected);
  const noteToneStyle =
    isSelected || isBlockCompleting
      ? styles.noteTextLight
      : styles.noteTextBlue;
  const handlePress = useCallback(() => {
    // Keep board selection tactile while respecting the user's vibration setting.
    haptics.selection();
    haptics.tapSound();
    onPress(index);
  }, [index, onPress]);

  // Pop animation on number entry (tactile feedback)
  useEffect(() => {
    if (value !== null && value !== prevValue.current && !isLocked) {
      entryScale.setValue(0.7);
      Animated.spring(entryScale, {
        toValue: 1,
        friction: 5,
        tension: 220,
        useNativeDriver: true,
      }).start();
    }
    prevValue.current = value;
  }, [value, isLocked, entryScale]);

  // Horizontal micro-shake on mistake
  useEffect(() => {
    if (isError && !prevIsError.current) {
      shakeX.setValue(0);
      Animated.sequence([
        Animated.timing(shakeX, {
          toValue: -4,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(shakeX, {
          toValue: 4,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(shakeX, {
          toValue: -3,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(shakeX, {
          toValue: 3,
          duration: 40,
          useNativeDriver: true,
        }),
        Animated.timing(shakeX, {
          toValue: 0,
          duration: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }
    prevIsError.current = isError;
  }, [isError, shakeX]);

  // Subtle tap scale bounce on selection
  useEffect(() => {
    if (isSelected && !prevSelected.current) {
      selectBounce.setValue(0.93);
      Animated.spring(selectBounce, {
        toValue: 1,
        friction: 6,
        tension: 250,
        useNativeDriver: true,
      }).start();
    }
    prevSelected.current = isSelected;
  }, [isSelected, selectBounce]);

  // ── Background Color Palette ──────────────────────────────────────────────
  let bg = "#FFFFFF";
  if (isBlockCompleting && completionStage === "fill") {
    bg = "#2563EB";
  } else if (isCorrectEntryAnimating) {
    bg = "#DBEAFE";
  } else if (isSelected) {
    bg = "#2563EB"; // Brand royal blue for active selected cell
  } else if (isError) {
    bg = "#FEE2E2"; // Soft error red
  } else if (isSameValue && value !== null) {
    bg = "#DBEAFE"; // Distinct soft blue highlight for matching numbers across the board
  } else if (isHighlighted) {
    bg = "#F0F4FF"; // Subtle lavender-blue guidance tint for row/col/block crosshair
  }

  // ── Text Color ──────────────────────────────────────────────────────────────
  let textColor = "#2563EB"; // Vibrant brand blue for user-entered numbers
  if (isSelected) {
    textColor = "#FFFFFF"; // Pure white text when cell is selected
  } else if (isError) {
    textColor = "#DC2626"; // Clear crimson red for errors
  } else if (isBlockCompleting) {
    textColor = "#FFFFFF";
  } else if (isLocked) {
    textColor = "#0F172A"; // Deep bold dark slate for initial given clues
  } else if (isSameValue) {
    textColor = "#1D4ED8"; // Deep saturated blue for matching numbers
  }

  // ── Notes (Pencil marks) Rendering ──────────────────────────────────────────
  const renderNotes = () => {
    if (notes === 0) return null;
    return (
      <View style={styles.notesGrid}>
        {NOTE_DIGITS.map((num) => {
          const active = !!(notes & (1 << num));
          return (
            <Text
              key={num}
              style={[
                styles.noteText,
                noteToneStyle,
                active ? styles.noteVisible : styles.noteHidden,
              ]}
            >
              {num}
            </Text>
          );
        })}
      </View>
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={0.65}
      onPress={handlePress}
      style={[
        styles.cell,
        { backgroundColor: bg },
        isBlockCompleting && completionScale
          ? { transform: [{ scale: completionScale }] }
          : null,
      ]}
    >
      <Animated.View
        style={[
          styles.cellInner,
          {
            transform: [{ translateX: shakeX }, { scale: selectBounce }],
          },
        ]}
      >
        {isBlockCompleting && completionProgress && (
          <Animated.View
            pointerEvents="none"
            style={[styles.completionOverlay, { opacity: completionProgress }]}
          />
        )}
        {isCorrectGlowRow && correctGlowOpacity && (
          <Animated.View
            pointerEvents="none"
            style={[styles.correctGlowOverlay, { opacity: correctGlowOpacity }]}
          />
        )}
        {value ? (
          <Animated.View
            style={[
              styles.numberAnimation,
              correctNumberOpacity ? { opacity: correctNumberOpacity } : null,
              {
                transform: [
                  ...(correctNumberScale
                    ? [{ scale: correctNumberScale }]
                    : []),
                  { scale: entryScale },
                ],
              },
            ]}
          >
            <Text
              style={[
                styles.valueText,
                {
                  color: textColor,
                  fontWeight: isLocked ? "700" : "600",
                },
              ]}
            >
              {value}
            </Text>
          </Animated.View>
        ) : (
          renderNotes()
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    width: "100%",
    height: "100%",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  cellInner: {
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  completionOverlay: {
    position: "absolute",
    top: 2,
    right: 2,
    bottom: 2,
    left: 2,
    borderRadius: 4,
    backgroundColor: "#2563EB",
  },
  correctGlowOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#60A5FA",
  },
  numberAnimation: {
    alignItems: "center",
    justifyContent: "center",
  },
  valueText: {
    fontSize: 25,
    textAlign: "center",
    includeFontPadding: false,
    textAlignVertical: "center",
  },
  notesGrid: {
    flex: 1,
    width: "100%",
    height: "100%",
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  noteText: {
    width: "33.33%",
    textAlign: "center",
    fontSize: 9.5,
    fontWeight: "700",
    includeFontPadding: false,
    lineHeight: 12,
  },
  noteTextBlue: {
    color: "#1D4ED8",
  },
  noteTextLight: {
    color: "#FFFFFF",
  },
  noteVisible: {
    opacity: 1,
  },
  noteHidden: {
    opacity: 0,
  },
});

export default memo(Cell);
