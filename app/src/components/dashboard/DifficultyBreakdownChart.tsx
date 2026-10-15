import React, { useState, useMemo } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import Svg, { Circle, Line, G } from "react-native-svg";
import { Text } from "../ui/Text";
import { Puzzle } from "lucide-react-native";
import { useGameStore } from "../../store/useGameStore";
import { calculateAverageTime, normalizeGameStats } from "../../utils/gameStats";

export interface DifficultyStat {
  level: string;
  color: string;
  lightBg: string;
  textDark: string;
  solved: number;
  best: string;
  avg: string;
  bestSec: number | null;
  avgSec: number;
}

export const DIFFICULTY_CONFIGS = [
  {
    level: "Fast",
    color: "#64748B",
    lightBg: "#F1F5F9",
    textDark: "#475569",
  },
  {
    level: "Easy",
    color: "#16A34A",
    lightBg: "#DCFCE7",
    textDark: "#15803D",
  },
  {
    level: "Medium",
    color: "#F59E0B",
    lightBg: "#FEF3C7",
    textDark: "#B45309",
  },
  {
    level: "Hard",
    color: "#EA580C",
    lightBg: "#FFEDD5",
    textDark: "#C2410C",
  },
  {
    level: "Expert",
    color: "#7C3AED",
    lightBg: "#EDE9FE",
    textDark: "#6D28D9",
  },
  {
    level: "Master",
    color: "#3B82F6",
    lightBg: "#DBEAFE",
    textDark: "#1D4ED8",
  },
  {
    level: "Extreme",
    color: "#EF4444",
    lightBg: "#FEE2E2",
    textDark: "#B91C1C",
  },
];

const CARD_SHADOW = {
  backgroundColor: "#FFFFFF",
  borderRadius: 20,
  borderWidth: 1,
  borderColor: "#EEF0F3",
  shadowColor: "#00000040",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.03,
  shadowRadius: 3,
  elevation: 4,
};

function formatTime(seconds: number | null): string {
  if (!seconds || seconds <= 0) return "--:--";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60)
    .toString()
    .padStart(2, "0");
  return `${m}:${s}`;
}

// SVG Geometry for Side-by-Side Layout
const SIZE = 142;
const CENTER = SIZE / 2;
const DONUT_RADIUS = 49;
const DONUT_STROKE = 13;
const CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;
const R_INNER = DONUT_RADIUS - DONUT_STROKE / 2;
const R_OUTER = DONUT_RADIUS + DONUT_STROKE / 2;

export function DifficultyBreakdownChart({
  stats: overrideStats,
}: {
  stats?: DifficultyStat[];
}) {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);

  // Read real persistent stats from useGameStore
  const storeDifficultyStats = useGameStore((s) => s.difficultyStats);

  // Resolve items based on real persistent stats
  const items: DifficultyStat[] = useMemo(() => {
    if (overrideStats && overrideStats.length > 0) return overrideStats;

    return DIFFICULTY_CONFIGS.map((cfg) => {
      const rec = normalizeGameStats(storeDifficultyStats?.[cfg.level]);
      const solved = rec.solved;
      const avgSec = calculateAverageTime(rec.totalSec, solved);
      return {
        ...cfg,
        solved,
        best: formatTime(rec.bestSec),
        avg: formatTime(avgSec),
        bestSec: rec.bestSec,
        avgSec,
      };
    });
  }, [overrideStats, storeDifficultyStats]);

  const totalSolved = useMemo(() => {
    return items.reduce((acc, item) => acc + item.solved, 0);
  }, [items]);

  const hasData = totalSolved > 0;

  // Compute donut segments and radial divider lines
  const { segments, dividers } = useMemo(() => {
    if (!hasData) return { segments: [], dividers: [] };

    const activeItems = items.filter((it) => it.solved > 0);
    let cumulative = 0;
    const segs: {
      level: string;
      color: string;
      arcLength: number;
      offset: number;
      solved: number;
      percentage: number;
    }[] = [];
    const divs: { x1: number; y1: number; x2: number; y2: number }[] = [];

    activeItems.forEach((item) => {
      const ratio = item.solved / totalSolved;
      const arcLength = ratio * CIRCUMFERENCE;
      const offset = cumulative;

      // Divider at boundary of slice (if multiple slices exist)
      if (activeItems.length > 1) {
        const angle = (cumulative / CIRCUMFERENCE) * 2 * Math.PI - Math.PI / 2;
        divs.push({
          x1: CENTER + (R_INNER - 1.5) * Math.cos(angle),
          y1: CENTER + (R_INNER - 1.5) * Math.sin(angle),
          x2: CENTER + (R_OUTER + 1.5) * Math.cos(angle),
          y2: CENTER + (R_OUTER + 1.5) * Math.sin(angle),
        });
      }

      segs.push({
        level: item.level,
        color: item.color,
        arcLength,
        offset,
        solved: item.solved,
        percentage: Math.round(ratio * 100),
      });

      cumulative += arcLength;
    });

    return { segments: segs, dividers: divs };
  }, [items, totalSolved, hasData]);

  const activeStat = items.find((it) => it.level === selectedLevel) || null;

  return (
    <View
      style={{
        ...CARD_SHADOW,
        padding: 16,
        marginTop: 10,
        height: 328,
        justifyContent: "space-between",
      }}
    >
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          height: 38,
        }}
      >
        <View>
          <Text style={{ fontSize: 17, fontWeight: "bold", color: "#1C1F2E" }}>
            Difficulty Breakdown
          </Text>
          <Text style={{ fontSize: 11, color: "#6B7280", marginTop: 1 }}>
            {hasData
              ? `${totalSolved} puzzles completed`
              : "0 puzzles completed"}
          </Text>
        </View>
      </View>

      {/* Side-by-Side: Chart on LEFT, All Modes on RIGHT */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          height: 196,
        }}
      >
        {/* LEFT: Donut Chart */}
        <View style={{ width: SIZE, height: SIZE, position: "relative" }}>
          <Svg width={SIZE} height={SIZE}>
            {hasData ? (
              <G>
                {/* Background track */}
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  r={DONUT_RADIUS}
                  stroke="#F3F4F6"
                  strokeWidth={DONUT_STROKE}
                  fill="none"
                />

                {/* Colored Slices */}
                {segments.map((seg) => {
                  const isSelected = selectedLevel === seg.level;
                  return (
                    <Circle
                      key={seg.level}
                      cx={CENTER}
                      cy={CENTER}
                      r={DONUT_RADIUS}
                      stroke={seg.color}
                      strokeWidth={isSelected ? DONUT_STROKE + 3 : DONUT_STROKE}
                      strokeDasharray={[
                        seg.arcLength,
                        CIRCUMFERENCE - seg.arcLength,
                      ]}
                      strokeDashoffset={-seg.offset}
                      fill="none"
                      strokeLinecap="butt"
                      opacity={selectedLevel === null || isSelected ? 1 : 0.4}
                    />
                  );
                })}

                {/* Clean White Radial Separators between segments */}
                {dividers.map((d, i) => (
                  <Line
                    key={i}
                    x1={d.x1}
                    y1={d.y1}
                    x2={d.x2}
                    y2={d.y2}
                    stroke="#FFFFFF"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                ))}
              </G>
            ) : (
              /* Empty State SVG Ring */
              <G>
                <Circle
                  cx={CENTER}
                  cy={CENTER}
                  r={DONUT_RADIUS}
                  stroke="#E5E7EB"
                  strokeWidth={DONUT_STROKE}
                  strokeDasharray={[6, 4]}
                  fill="none"
                />
              </G>
            )}
          </Svg>

          {/* Center Callout inside Donut Hole */}
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              },
            ]}
          >
            {hasData ? (
              activeStat ? (
                <>
                  <Text
                    style={{
                      fontSize: 10,
                      fontWeight: "bold",
                      color: activeStat.color,
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    {activeStat.level}
                  </Text>
                  <Text
                    style={{
                      fontSize: 18,
                      fontWeight: "800",
                      color: "#1C1F2E",
                      marginVertical: -2,
                    }}
                  >
                    {activeStat.solved}
                  </Text>
                  <Text
                    style={{ fontSize: 9, color: "#6B7280", fontWeight: "600" }}
                  >
                    {totalSolved > 0
                      ? `${Math.round((activeStat.solved / totalSolved) * 100)}%`
                      : "0%"}
                  </Text>
                </>
              ) : (
                <>
                  <Text
                    style={{
                      fontSize: 20,
                      fontWeight: "800",
                      color: "#1C1F2E",
                      lineHeight: 24,
                    }}
                  >
                    {totalSolved}
                  </Text>
                  <Text
                    style={{
                      fontSize: 9,
                      fontWeight: "700",
                      color: "#9CA3AF",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                    }}
                  >
                    SOLVED
                  </Text>
                </>
              )
            ) : (
              <View style={{ alignItems: "center", justifyContent: "center" }}>
                <Puzzle size={22} color="#9CA3AF" />
                <Text
                  style={{
                    fontSize: 8,
                    fontWeight: "700",
                    color: "#9CA3AF",
                    marginTop: 2,
                    textTransform: "uppercase",
                  }}
                >
                  NO DATA
                </Text>
              </View>
            )}
          </View>
        </View>

        {/* RIGHT: All Modes (Easy, Medium, Hard, Expert, Master, Extreme) */}
        <View
          style={{
            flex: 1,
            marginLeft: 12,
            justifyContent: "center",
            gap: 5,
            height: 196,
          }}
        >
          {!hasData ? (
            <View
              style={{
                backgroundColor: "#F9FAFB",
                borderRadius: 12,
                padding: 16,
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "#E5E7EB",
                borderStyle: "dashed",
                height: 196,
              }}
            >
              <Puzzle size={24} color="#9CA3AF" style={{ marginBottom: 6 }} />
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: "700",
                  color: "#374151",
                  marginBottom: 3,
                  textAlign: "center",
                }}
              >
                No Puzzles Yet
              </Text>
              <Text
                style={{
                  fontSize: 10.5,
                  color: "#9CA3AF",
                  textAlign: "center",
                  lineHeight: 14,
                }}
              >
                Solve puzzles in any difficulty to see your distribution!
              </Text>
            </View>
          ) : (
            items.map((item) => {
              const isSelected = selectedLevel === item.level;
              const pct =
                totalSolved > 0
                  ? Math.round((item.solved / totalSolved) * 100)
                  : 0;

              return (
                <TouchableOpacity
                  key={item.level}
                  activeOpacity={0.7}
                  onPress={() =>
                    setSelectedLevel(isSelected ? null : item.level)
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`${item.level}: ${item.solved} solved, ${pct} percent`}
                  accessibilityState={{ selected: isSelected }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 4,
                    paddingHorizontal: 9,
                    borderRadius: 8,
                    backgroundColor: isSelected ? item.lightBg : "#F9FAFB",
                    borderWidth: 1,
                    borderColor: isSelected ? item.color : "transparent",
                    height: 28,
                  }}
                >
                  {/* Mode Dot & Level Name */}
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 7,
                      flexShrink: 1,
                    }}
                  >
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: item.color,
                      }}
                    />
                    <Text
                      numberOfLines={1}
                      style={{
                        fontSize: 12.5,
                        fontWeight: isSelected ? "bold" : "600",
                        color: isSelected ? item.textDark : "#1C1F2E",
                      }}
                    >
                      {item.level}
                    </Text>
                  </View>

                  {/* Solved Count & Percentage Chip */}
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 5,
                    }}
                  >
                    <View
                      style={{
                        backgroundColor: isSelected ? "#FFFFFF" : "#E5E7EB",
                        paddingHorizontal: 7,
                        paddingVertical: 1.5,
                        borderRadius: 6,
                        minWidth: 48,
                        alignItems: "center",
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 10.5,
                          fontWeight: "700",
                          color: isSelected ? item.textDark : "#374151",
                        }}
                      >
                        {item.solved} ({pct}%)
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </View>

      {/* Bottom Info Bar: Shows Best & Avg time when a level is selected, or hint when not */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingTop: 6,
          borderTopWidth: 0.7,
          borderTopColor: "#F3F4F6",
          height: 28,
        }}
      >
        {hasData ? (
          activeStat ? (
            <>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
              >
                <View
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 3,
                    backgroundColor: activeStat.color,
                  }}
                />
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "700",
                    color: activeStat.textDark,
                  }}
                >
                  {activeStat.level}
                </Text>
              </View>
              <View
                style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
              >
                <Text style={{ fontSize: 11, color: "#6B7280" }}>
                  Best:{" "}
                  <Text style={{ fontWeight: "700", color: "#1C1F2E" }}>
                    {activeStat.best}
                  </Text>
                </Text>
                <Text style={{ fontSize: 11, color: "#6B7280" }}>
                  Avg:{" "}
                  <Text style={{ fontWeight: "700", color: "#1C1F2E" }}>
                    {activeStat.avg}
                  </Text>
                </Text>
              </View>
            </>
          ) : (
            <Text
              style={{
                fontSize: 10.5,
                color: "#9CA3AF",
                fontWeight: "500",
                textAlign: "center",
                width: "100%",
              }}
            >
              Tap any difficulty to view best & average time
            </Text>
          )
        ) : (
          <Text
            style={{
              fontSize: 10.5,
              color: "#9CA3AF",
              fontWeight: "500",
              textAlign: "center",
              width: "100%",
            }}
          >
            Solve your first puzzle to unlock difficulty breakdown
          </Text>
        )}
      </View>
    </View>
  );
}
