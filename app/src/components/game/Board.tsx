import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  View,
  useWindowDimensions,
  StyleSheet,
  Easing,
} from "react-native";
import { Text } from "../Text";
import Cell from "./Cell";
import CellActionPopup from "./CellActionPopup";
import {
  useGameStore,
  type CellState,
  type PuzzleInsight,
} from "../../store/useGameStore";
import { haptics } from "../../utils/haptics";
import {
  getRow,
  getCol,
  getBlock,
  SUDOKU_BLOCK_INDICES,
  SUDOKU_COLUMN_INDICES,
  SUDOKU_ROW_INDICES,
} from "../../utils/sudokuLogic";

const COLOR_BORDER = "#000000"; // Crisp premium dark border for 3x3 block borders & outer frame
const COLOR_THIN = "#00000030"; // Clean, elegant divider between individual cells

const BLOCK_AXIS = [0, 1, 2] as const;

const CELL_META = Array.from({ length: 81 }, (_, index) => ({
  index,
  row: getRow(index),
  col: getCol(index),
  block: getBlock(index),
}));

const BOARD_BLOCKS = Array.from({ length: 9 }, (_, block) => ({
  block,
  blockCol: block % 3,
  rows: Array.from({ length: 3 }, (_, subRow) =>
    Array.from({ length: 3 }, (_, subCol) => {
      const index =
        Math.floor(block / 3) * 27 + subRow * 9 + (block % 3) * 3 + subCol;
      return CELL_META[index];
    }),
  ),
}));

const DIFFICULTY_HOLES = {
  Fast: 36,
  Easy: 41,
  Medium: 47,
  Hard: 52,
  Expert: 56,
  Master: 58,
  Extreme: 60,
} as const;

const EMPTY_COMPLETED_GROUPS = {
  blocks: Array(9).fill(false) as boolean[],
  rows: Array(9).fill(false) as boolean[],
  cols: Array(9).fill(false) as boolean[],
};

export interface BoardProps {
  enableCellPopup?: boolean;
  showScoreBar?: boolean;
}

function Board({ enableCellPopup = false, showScoreBar }: BoardProps) {
  const { width: screenWidth } = useWindowDimensions();
  const board = useGameStore((s) => s.board);
  const solution = useGameStore((s) => s.solution);
  const selectedCell = useGameStore((s) => s.selectedCell);
  const selectCell = useGameStore((s) => s.selectCell);
  const highlightAreas = useGameStore(
    (s) => s.settings?.highlightAreas ?? true,
  );
  const highlightSameNumbers = useGameStore(
    (s) => s.settings?.highlightSameNumbers ?? true,
  );
  const difficulty = useGameStore((s) => s.difficulty);
  const puzzleInsight = useGameStore((s) => s.puzzleInsight);
  const dismissPuzzleInsight = useGameStore((s) => s.dismissPuzzleInsight);

  // Pixel-perfect cell, block and board calculation to guarantee 100% square cells with no sub-pixel jitter
  const { cellSize, blockSize, boardSize } = useMemo(() => {
    const availableWidth = Math.min(screenWidth - 8.5, 500);
    // Outer border (2px each side = 4px) + 6 thin dividers (1px each = 6px) + 2 thick dividers (2px each = 4px) = 14px
    const cell = Math.floor((availableWidth - 14) / 9);
    const block = cell * 3 + 2; // 3 cells + 2 thin (1px) dividers
    const total = block * 3 + 8; // 3 blocks + 2 thick (2px) dividers + 4px outer borders = cell * 9 + 14
    return { cellSize: cell, blockSize: block, boardSize: total };
  }, [screenWidth]);

  // Track completion of 3x3 blocks, rows, and columns
  const completedGroups = useMemo(() => {
    if (!board || board.length !== 81) return EMPTY_COMPLETED_GROUPS;

    const isCellComplete = (index: number) => {
      const cell = board[index];
      return (
        cell.value !== null && !cell.isError && solution[index] === cell.value
      );
    };

    const blocks = SUDOKU_BLOCK_INDICES.map((indices) =>
      indices.every(isCellComplete),
    );
    const rows = SUDOKU_ROW_INDICES.map((indices) =>
      indices.every(isCellComplete),
    );
    const cols = SUDOKU_COLUMN_INDICES.map((indices) =>
      indices.every(isCellComplete),
    );

    return { blocks, rows, cols };
  }, [board, solution]);

  const completionFillProgress = useRef(new Animated.Value(0)).current;
  const completionRowProgress = useRef(
    Array.from({ length: 3 }, () => new Animated.Value(0)),
  ).current;
  const completionRowScale = useRef(
    Array.from({ length: 3 }, () => new Animated.Value(1)),
  ).current;
  const feedbackOpacity = useRef(new Animated.Value(0)).current;
  const feedbackTranslateY = useRef(new Animated.Value(8)).current;
  const feedbackScale = useRef(new Animated.Value(0.85)).current;
  const correctNumberOpacity = useRef(new Animated.Value(0)).current;
  const correctNumberScale = useRef(new Animated.Value(0.82)).current;
  const correctGlowOpacity = useRef(new Animated.Value(0)).current;
  const feedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insightOpacity = useRef(new Animated.Value(0)).current;
  const lastInsightId = useRef<number | null>(null);
  const previousBoard = useRef<CellState[] | null>(null);
  const [entryFeedback, setEntryFeedback] = React.useState<{
    index: number;
    text: "+25" | "-25";
    tone: "positive" | "negative";
  } | null>(null);
  const [correctEntry, setCorrectEntry] = React.useState<{
    index: number;
    row: number;
  } | null>(null);
  const [visibleInsight, setVisibleInsight] =
    React.useState<PuzzleInsight | null>(null);
  const [completingBlock, setCompletingBlock] = React.useState<number | null>(
    null,
  );
  const [completingRow, setCompletingRow] = React.useState<number | null>(null);
  const [completingCol, setCompletingCol] = React.useState<number | null>(null);
  const lineGlowOpacity = useRef(new Animated.Value(0)).current;
  const [completionStage, setCompletionStage] = React.useState<
    "flash" | "fill" | "pulse" | null
  >(null);
  const completionTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const previousCompleted = useRef<{
    blocks: boolean[];
    rows: boolean[];
    cols: boolean[];
  } | null>(null);

  useEffect(() => {
    if (!puzzleInsight || puzzleInsight.id === lastInsightId.current) return;

    lastInsightId.current = puzzleInsight.id;
    setVisibleInsight(puzzleInsight);
    dismissPuzzleInsight();
    insightOpacity.stopAnimation();
    insightOpacity.setValue(0);
    Animated.timing(insightOpacity, {
      toValue: 1,
      duration: 180,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    if (insightTimer.current !== null) clearTimeout(insightTimer.current);
    insightTimer.current = setTimeout(() => {
      Animated.timing(insightOpacity, {
        toValue: 0,
        duration: 220,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setVisibleInsight(null);
      });
    }, 2600);
  }, [puzzleInsight, dismissPuzzleInsight, insightOpacity]);

  useEffect(() => {
    if (previousCompleted.current) {
      const newlyCompletedBlockIndices = completedGroups.blocks.reduce<
        number[]
      >((indices, done, idx) => {
        if (done && !previousCompleted.current?.blocks[idx]) {
          indices.push(idx);
        }
        return indices;
      }, []);
      const newlyCompletedRowIndices = completedGroups.rows.reduce<number[]>(
        (indices, done, idx) => {
          if (done && !previousCompleted.current?.rows[idx]) {
            indices.push(idx);
          }
          return indices;
        },
        [],
      );
      const newlyCompletedColIndices = completedGroups.cols.reduce<number[]>(
        (indices, done, idx) => {
          if (done && !previousCompleted.current?.cols[idx]) {
            indices.push(idx);
          }
          return indices;
        },
        [],
      );

      const completedBlockIndex = newlyCompletedBlockIndices[0];
      if (newlyCompletedBlockIndices.length > 0) {
        completionTimers.current.forEach(clearTimeout);
        completionTimers.current = [];
        completionFillProgress.stopAnimation();
        completionFillProgress.setValue(0);
        completionRowProgress.forEach((progress) => {
          progress.stopAnimation();
          progress.setValue(0);
        });
        completionRowScale.forEach((scale) => {
          scale.stopAnimation();
          scale.setValue(1);
        });
        setCompletingBlock(completedBlockIndex);
        setCompletionStage("flash");

        completionTimers.current.push(
          setTimeout(() => setCompletionStage("fill"), 60),
        );
        completionTimers.current.push(
          setTimeout(() => {
            haptics.success();
            haptics.blockCompleteSound();
          }, 60),
        );
        completionTimers.current.push(
          setTimeout(() => setCompletionStage("pulse"), 360),
        );
        Animated.sequence([
          Animated.delay(60),
          Animated.timing(completionFillProgress, {
            toValue: 1,
            duration: 180,
            easing: Easing.inOut(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.delay(120),
          Animated.parallel([
            Animated.timing(completionFillProgress, {
              toValue: 0,
              duration: 140,
              easing: Easing.inOut(Easing.cubic),
              useNativeDriver: true,
            }),
            Animated.stagger(
              45,
              completionRowProgress.map((progress, rowIndex) =>
                Animated.parallel([
                  Animated.timing(progress, {
                    toValue: 1,
                    duration: 120,
                    easing: Easing.inOut(Easing.cubic),
                    useNativeDriver: true,
                  }),
                  Animated.timing(completionRowScale[rowIndex], {
                    toValue: 1.04,
                    duration: 120,
                    easing: Easing.inOut(Easing.cubic),
                    useNativeDriver: true,
                  }),
                ]),
              ),
            ),
          ]),
          Animated.parallel([
            ...completionRowProgress.map((progress, rowIndex) =>
              Animated.parallel([
                Animated.timing(progress, {
                  toValue: 0,
                  duration: 160,
                  easing: Easing.inOut(Easing.cubic),
                  useNativeDriver: true,
                }),
                Animated.timing(completionRowScale[rowIndex], {
                  toValue: 1,
                  duration: 160,
                  easing: Easing.inOut(Easing.cubic),
                  useNativeDriver: true,
                }),
              ]),
            ),
          ]),
        ]).start(({ finished }) => {
          if (finished) {
            setCompletingBlock(null);
            setCompletionStage(null);
          }
        });
      } else if (newlyCompletedRowIndices.length > 0) {
        const rowIdx = newlyCompletedRowIndices[0];
        setCompletingRow(rowIdx);
        haptics.success();
        haptics.blockCompleteSound();
        lineGlowOpacity.stopAnimation();
        lineGlowOpacity.setValue(0);
        Animated.sequence([
          Animated.timing(lineGlowOpacity, {
            toValue: 0.45,
            duration: 140,
            useNativeDriver: true,
          }),
          Animated.timing(lineGlowOpacity, {
            toValue: 0,
            duration: 340,
            useNativeDriver: true,
          }),
        ]).start(({ finished }) => {
          if (finished) setCompletingRow(null);
        });
      } else if (newlyCompletedColIndices.length > 0) {
        const colIdx = newlyCompletedColIndices[0];
        setCompletingCol(colIdx);
        haptics.success();
        haptics.blockCompleteSound();
        lineGlowOpacity.stopAnimation();
        lineGlowOpacity.setValue(0);
        Animated.sequence([
          Animated.timing(lineGlowOpacity, {
            toValue: 0.45,
            duration: 140,
            useNativeDriver: true,
          }),
          Animated.timing(lineGlowOpacity, {
            toValue: 0,
            duration: 340,
            useNativeDriver: true,
          }),
        ]).start(({ finished }) => {
          if (finished) setCompletingCol(null);
        });
      }
    }
    previousCompleted.current = {
      blocks: [...completedGroups.blocks],
      rows: [...completedGroups.rows],
      cols: [...completedGroups.cols],
    };
  }, [
    completedGroups,
    completionFillProgress,
    completionRowProgress,
    completionRowScale,
    lineGlowOpacity,
  ]);

  useEffect(() => {
    return () => {
      completionTimers.current.forEach(clearTimeout);
      completionFillProgress.stopAnimation();
      completionRowProgress.forEach((progress) => progress.stopAnimation());
      completionRowScale.forEach((scale) => scale.stopAnimation());
      if (feedbackTimer.current !== null) clearTimeout(feedbackTimer.current);
      if (insightTimer.current !== null) clearTimeout(insightTimer.current);
      feedbackOpacity.stopAnimation();
      feedbackTranslateY.stopAnimation();
      feedbackScale.stopAnimation();
      correctNumberOpacity.stopAnimation();
      correctNumberScale.stopAnimation();
      correctGlowOpacity.stopAnimation();
      lineGlowOpacity.stopAnimation();
      insightOpacity.stopAnimation();
    };
  }, [
    completionFillProgress,
    completionRowProgress,
    completionRowScale,
    feedbackOpacity,
    feedbackTranslateY,
    feedbackScale,
    correctNumberOpacity,
    correctNumberScale,
    correctGlowOpacity,
    lineGlowOpacity,
    insightOpacity,
  ]);

  useEffect(() => {
    if (previousBoard.current) {
      const changedIndex = board.findIndex((cell, index) => {
        const previousCell = previousBoard.current?.[index];
        if (!previousCell) return false;
        const enteredValue =
          cell.value !== null &&
          (previousCell.value === null || previousCell.isError);
        return (
          enteredValue &&
          (cell.value !== previousCell.value ||
            cell.isError !== previousCell.isError)
        );
      });

      if (changedIndex !== -1) {
        const isCorrect = solution[changedIndex] === board[changedIndex].value;
        const completesBlock =
          isCorrect && completedGroups.blocks[getBlock(changedIndex)];
        setEntryFeedback({
          index: changedIndex,
          text: isCorrect ? "+25" : "-25",
          tone: isCorrect ? "positive" : "negative",
        });
        feedbackOpacity.stopAnimation();
        feedbackTranslateY.stopAnimation();
        feedbackScale.stopAnimation();
        feedbackOpacity.setValue(0);
        feedbackTranslateY.setValue(8);
        feedbackScale.setValue(0.85);
        if (feedbackTimer.current !== null) {
          clearTimeout(feedbackTimer.current);
        }

        Animated.parallel([
          Animated.timing(feedbackOpacity, {
            toValue: 1,
            duration: 160,
            useNativeDriver: true,
          }),
          Animated.timing(feedbackTranslateY, {
            toValue: 0,
            duration: 160,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(feedbackScale, {
            toValue: 1,
            friction: 6,
            tension: 120,
            useNativeDriver: true,
          }),
        ]).start();

        if (completesBlock) {
          correctNumberOpacity.stopAnimation();
          correctNumberScale.stopAnimation();
          correctGlowOpacity.stopAnimation();
          correctNumberOpacity.setValue(0);
          correctNumberScale.setValue(0.82);
          correctGlowOpacity.setValue(0);
          setCorrectEntry({
            index: changedIndex,
            row: getRow(changedIndex),
          });

          Animated.sequence([
            Animated.parallel([
              Animated.timing(correctNumberOpacity, {
                toValue: 1,
                duration: 180,
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
              }),
              Animated.spring(correctNumberScale, {
                toValue: 1,
                friction: 7,
                tension: 120,
                useNativeDriver: true,
              }),
            ]),
            Animated.delay(70),
            Animated.sequence([
              Animated.timing(correctGlowOpacity, {
                toValue: 0.42,
                duration: 120,
                easing: Easing.out(Easing.quad),
                useNativeDriver: true,
              }),
              Animated.timing(correctGlowOpacity, {
                toValue: 0,
                duration: 380,
                easing: Easing.inOut(Easing.cubic),
                useNativeDriver: true,
              }),
            ]),
          ]).start(({ finished }) => {
            if (finished) setCorrectEntry(null);
          });
        } else {
          correctNumberOpacity.stopAnimation();
          correctNumberScale.stopAnimation();
          correctGlowOpacity.stopAnimation();
          setCorrectEntry(null);
        }

        feedbackTimer.current = setTimeout(() => {
          Animated.parallel([
            Animated.timing(feedbackOpacity, {
              toValue: 0,
              duration: 260,
              useNativeDriver: true,
            }),
            Animated.timing(feedbackTranslateY, {
              toValue: -16,
              duration: 260,
              easing: Easing.in(Easing.cubic),
              useNativeDriver: true,
            }),
          ]).start(({ finished }) => {
            if (finished) setEntryFeedback(null);
          });
        }, 650);
      }
    }

    previousBoard.current = board.map((cell) => ({ ...cell }));
  }, [
    board,
    solution,
    completedGroups,
    feedbackOpacity,
    feedbackTranslateY,
    feedbackScale,
    correctNumberOpacity,
    correctNumberScale,
    correctGlowOpacity,
  ]);

  const [isCellPopupDismissed, setIsCellPopupDismissed] = useState(false);

  const handleCellPress = useCallback(
    (index: number) => {
      if (enableCellPopup && selectedCell === index && !isCellPopupDismissed) {
        setIsCellPopupDismissed(true);
      } else {
        setIsCellPopupDismissed(false);
        selectCell(index);
      }
    },
    [enableCellPopup, selectedCell, isCellPopupDismissed, selectCell],
  );

  if (!board || board.length !== 81) {
    return null;
  }

  const selectedVal =
    selectedCell !== null && board[selectedCell]
      ? board[selectedCell].value
      : null;
  const selectedMeta = selectedCell === null ? null : CELL_META[selectedCell];
  const selectedRow = selectedMeta?.row ?? -1;
  const selectedCol = selectedMeta?.col ?? -1;
  const selectedBlock = selectedMeta?.block ?? -1;

  const shouldShowScore =
    showScoreBar !== undefined ? showScoreBar : !enableCellPopup;

  const holesToDig = DIFFICULTY_HOLES[difficulty] ?? DIFFICULTY_HOLES.Medium;
  const initialClues = 81 - holesToDig;
  let currentFilledCount = 0;
  for (let index = 0; index < board.length; index++) {
    const cell = board[index];
    if (cell.value !== null && !cell.isError && solution[index] === cell.value)
      currentFilledCount++;
  }
  const filledByUser = Math.max(0, currentFilledCount - initialClues);
  const progressPercent = Math.max(
    0,
    Math.min(100, (filledByUser / holesToDig) * 100),
  );
  const score = filledByUser * 50;

  const feedbackRow = entryFeedback ? Math.floor(entryFeedback.index / 9) : 0;
  const feedbackCol = entryFeedback ? entryFeedback.index % 9 : 0;
  const feedbackLeft =
    2 +
    feedbackCol * cellSize +
    Math.floor(feedbackCol / 3) * 2 +
    (feedbackCol % 3);
  const feedbackTop =
    2 +
    feedbackRow * cellSize +
    Math.floor(feedbackRow / 3) * 2 +
    (feedbackRow % 3) -
    25;

  return (
    <View style={styles.boardWrapper}>
      {shouldShowScore && (
        <View style={{ width: boardSize, marginBottom: 10 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 4,
              marginLeft: 7,
              marginRight: 12,
            }}
          >
            <Text style={{ fontSize: 14, fontWeight: "600", color: "#000000" }}>
              Sudoku Score
            </Text>
            <Text style={{ fontSize: 14, fontWeight: "700", color: "#1E293B" }}>
              {Math.max(0, score)}
            </Text>
          </View>
          <View
            style={{
              width: "96.5%",
              marginLeft: 5,
              height: 10,
              backgroundColor: "#F1F5F9",
              borderRadius: 999,
              overflow: "hidden",
              borderWidth: 1,
              borderColor: "#E2E8F0",
            }}
          >
            <View
              style={{
                width: `${progressPercent}%`,
                height: "100%",
                backgroundColor: "#3B82F6",
                borderRadius: 999,
              }}
            />
          </View>
        </View>
      )}
      <View
        style={[styles.boardFrame, { width: boardSize, height: boardSize }]}
      >
        <View
          style={[
            styles.boardContainer,
            { width: boardSize, height: boardSize },
          ]}
        >
          {BLOCK_AXIS.map((blockRow) => (
            <React.Fragment key={`block-row-${blockRow}`}>
              <View style={[styles.blockRow, { height: blockSize }]}>
                {BOARD_BLOCKS.slice(blockRow * 3, blockRow * 3 + 3).map(
                  ({ block, blockCol, rows }) => (
                    <React.Fragment key={`block-${blockRow}-${blockCol}`}>
                      <View
                        style={[
                          styles.blockContainer,
                          { width: blockSize, height: blockSize },
                        ]}
                      >
                        {completingBlock === block && (
                          <Animated.View
                            pointerEvents="none"
                            style={[
                              styles.completedBlockFill,
                              { opacity: completionFillProgress },
                            ]}
                          />
                        )}
                        {rows.map((cells, subRow) => {
                          return (
                            <React.Fragment key={`sub-row-${subRow}`}>
                              <View
                                style={[styles.subRow, { height: cellSize }]}
                              >
                                {cells.map(({ index: i, row, col }, subCol) => {
                                  const cell = board[i];
                                  if (!cell) return null;
                                  let isHighlighted = false;
                                  let isSameValue = false;

                                  if (selectedCell !== null) {
                                    if (
                                      highlightAreas &&
                                      (row === selectedRow ||
                                        col === selectedCol ||
                                        block === selectedBlock)
                                    ) {
                                      isHighlighted = true;
                                    }
                                    if (
                                      highlightSameNumbers &&
                                      selectedVal !== null &&
                                      cell.value === selectedVal
                                    ) {
                                      isSameValue = true;
                                    }
                                  }

                                  return (
                                    <React.Fragment key={`cell-group-${i}`}>
                                      <View
                                        style={[
                                          styles.cellContainer,
                                          {
                                            width: cellSize,
                                            height: cellSize,
                                          },
                                        ]}
                                      >
                                        <Cell
                                          index={i}
                                          value={cell.value}
                                          notes={cell.notes}
                                          isSelected={selectedCell === i}
                                          isLocked={cell.isLocked}
                                          isError={cell.isError}
                                          isHighlighted={isHighlighted}
                                          isSameValue={isSameValue}
                                          isCorrectEntryAnimating={
                                            correctEntry?.index === i
                                          }
                                          isCorrectGlowRow={
                                            correctEntry?.row === row ||
                                            completingRow === row ||
                                            completingCol === col
                                          }
                                          correctNumberOpacity={
                                            correctEntry?.index === i
                                              ? correctNumberOpacity
                                              : undefined
                                          }
                                          correctNumberScale={
                                            correctEntry?.index === i
                                              ? correctNumberScale
                                              : undefined
                                          }
                                          correctGlowOpacity={
                                            correctEntry?.row === row
                                              ? correctGlowOpacity
                                              : completingRow === row ||
                                                  completingCol === col
                                                ? lineGlowOpacity
                                                : undefined
                                          }
                                          isBlockCompleting={
                                            completingBlock === block &&
                                            (completionStage === "fill" ||
                                              completionStage === "pulse")
                                          }
                                          completionProgress={
                                            completionRowProgress[subRow]
                                          }
                                          completionStage={completionStage}
                                          completionScale={
                                            completionRowScale[subRow]
                                          }
                                          onPress={handleCellPress}
                                        />
                                      </View>
                                      {subCol < 2 && (
                                        <View style={styles.verticalThin} />
                                      )}
                                    </React.Fragment>
                                  );
                                })}
                              </View>
                              {subRow < 2 && (
                                <View style={styles.horizontalThin} />
                              )}
                            </React.Fragment>
                          );
                        })}
                      </View>
                      {blockCol < 2 && <View style={styles.verticalThick} />}
                    </React.Fragment>
                  ),
                )}
              </View>
              {blockRow < 2 && <View style={styles.horizontalThick} />}
            </React.Fragment>
          ))}
        </View>
        {visibleInsight && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.insightCard,
              {
                top: Math.max(84, boardSize * 0.42 - 25),
                opacity: insightOpacity,
                transform: [
                  {
                    scale: insightOpacity.interpolate({
                      inputRange: [0, 1],
                      outputRange: [0.96, 1],
                    }),
                  },
                ],
              },
            ]}
          >
            <Text style={styles.insightText}>
              Only{" "}
              <Text style={styles.insightPercentage}>
                {visibleInsight.percentage}%
              </Text>{" "}
              {visibleInsight.message}
            </Text>
          </Animated.View>
        )}
        {entryFeedback && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.feedbackPill,
              {
                left: feedbackLeft,
                top: feedbackTop,
                opacity: feedbackOpacity,
                transform: [
                  { translateY: feedbackTranslateY },
                  { scale: feedbackScale },
                ],
              },
              entryFeedback.tone === "negative" && styles.feedbackPillNegative,
            ]}
          >
            <Text
              style={[
                styles.feedbackText,
                entryFeedback.tone === "negative" &&
                  styles.feedbackTextNegative,
              ]}
            >
              {entryFeedback.text}
            </Text>
          </Animated.View>
        )}
        {enableCellPopup &&
          !isCellPopupDismissed &&
          selectedCell !== null &&
          board[selectedCell] &&
          !board[selectedCell].isLocked && (
            <CellActionPopup
              selectedCell={selectedCell}
              cellSize={cellSize}
              boardSize={boardSize}
              onClose={() => setIsCellPopupDismissed(true)}
            />
          )}
      </View>
    </View>
  );
}

export default React.memo(Board);

const styles = StyleSheet.create({
  boardWrapper: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  boardFrame: {
    position: "relative",
  },
  boardContainer: {
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLOR_BORDER,
    backgroundColor: "#FFFFFF",
    overflow: "hidden",
    // shadowColor: "#1E3A8A",
    // shadowOpacity: 0.18,
    // shadowRadius: 12,
    // shadowOffset: { width: 0, height: 4 },
    // elevation: 8,
  },
  blockRow: {
    flexDirection: "row",
    width: "100%",
    // padding: 1,
  },
  blockContainer: {
    // padding: 1,
    position: "relative",
    flexDirection: "column",
  },
  completedBlockFill: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#2563EB",
  },
  subRow: {
    flexDirection: "row",
    width: "100%",
    // padding: 1,
  },
  cellContainer: {
    alignItems: "center",
    justifyContent: "center",
  },
  verticalThin: {
    width: 1,
    height: "100%",
    backgroundColor: COLOR_THIN,
  },
  verticalThick: {
    width: 2,
    height: "100%",
    backgroundColor: COLOR_BORDER,
  },
  horizontalThin: {
    height: 1,
    width: "100%",
    backgroundColor: COLOR_THIN,
  },
  horizontalThick: {
    height: 2,
    width: "100%",
    backgroundColor: COLOR_BORDER,
  },
  feedbackPill: {
    position: "absolute",
    zIndex: 20,
    minWidth: 44,
    height: 30,
    paddingHorizontal: 6,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DBEAFE",
    shadowColor: "#1D4ED8",
    shadowOpacity: 0.2,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  feedbackPillNegative: {
    borderColor: "#FECACA",
    shadowColor: "#DC2626",
  },
  feedbackText: {
    color: "#2563EB",
    fontSize: 16,
    fontWeight: "800",
    includeFontPadding: false,
  },
  feedbackTextNegative: {
    color: "#DC2626",
  },
  insightCard: {
    position: "absolute",
    left: 12,
    right: 12,
    top: 130,
    minHeight: 82,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3567C5",
    shadowColor: "#1E3A8A",
    shadowOpacity: 0.28,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
    zIndex: 25,
  },
  insightText: {
    color: "#FFFFFF",
    fontSize: 17,
    lineHeight: 23,
    fontWeight: "700",
    textAlign: "center",
  },
  insightPercentage: {
    color: "#FDE047",
    fontWeight: "900",
  },
});
