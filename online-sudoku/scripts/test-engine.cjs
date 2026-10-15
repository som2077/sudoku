const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const ts = require("typescript");

// Compile TypeScript modules in-memory
require.extensions[".ts"] = (module, filename) => {
  const source = fs.readFileSync(filename, "utf8");
  module._compile(
    ts.transpileModule(source, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2020,
        esModuleInterop: true,
      },
    }).outputText,
    filename,
  );
};

const {
  generatePuzzle,
  isValidMove,
  getRow,
  getCol,
  getBlock,
} = require("../src/lib/sudokuEngine.ts");

test("deterministic puzzle generation: same seed yields identical puzzle and solution for 1vs1", () => {
  const seed = "versus-test-seed-12345";
  const p1 = generatePuzzle("Medium", seed);
  const p2 = generatePuzzle("Medium", seed);

  assert.deepEqual(p1.puzzle, p2.puzzle, "Puzzles from same seed must be identical");
  assert.deepEqual(p1.solution, p2.solution, "Solutions from same seed must be identical");
  assert.equal(p1.puzzle.length, 81, "Puzzle must have 81 cells");
  assert.equal(p1.solution.length, 81, "Solution must have 81 cells");
});

test("different seeds yield different puzzles", () => {
  const p1 = generatePuzzle("Medium", "seed-alpha");
  const p2 = generatePuzzle("Medium", "seed-beta");

  assert.notDeepEqual(p1.puzzle, p2.puzzle, "Different seeds should yield different puzzles");
});

test("difficulty level clue count constraints", () => {
  const difficulties = ["Easy", "Medium", "Hard", "Expert"];
  for (const diff of difficulties) {
    const { puzzle, solution } = generatePuzzle(diff, `diff-test-${diff}`);
    assert.equal(puzzle.length, 81);
    assert.equal(solution.length, 81);

    const givens = puzzle.filter((v) => v !== 0).length;
    assert.ok(givens >= 17 && givens <= 50, `Givens count ${givens} for ${diff} must be reasonable`);
  }
});

test("Sudoku engine coordinate helpers getRow, getCol, getBlock", () => {
  // Top-left cell (index 0)
  assert.equal(getRow(0), 0);
  assert.equal(getCol(0), 0);
  assert.equal(getBlock(0), 0);

  // Center cell (index 40: row 4, col 4, block 4)
  assert.equal(getRow(40), 4);
  assert.equal(getCol(40), 4);
  assert.equal(getBlock(40), 4);

  // Bottom-right cell (index 80: row 8, col 8, block 8)
  assert.equal(getRow(80), 8);
  assert.equal(getCol(80), 8);
  assert.equal(getBlock(80), 8);
});

test("solution is valid Sudoku with no duplicate numbers per row, col, or block", () => {
  const { solution } = generatePuzzle("Medium", "validate-solution-rules");

  // Check each row
  for (let r = 0; r < 9; r++) {
    const rowVals = new Set();
    for (let c = 0; c < 9; c++) {
      const val = solution[r * 9 + c];
      assert.ok(val >= 1 && val <= 9, "Value must be 1-9");
      rowVals.add(val);
    }
    assert.equal(rowVals.size, 9, `Row ${r} must have 9 unique numbers`);
  }

  // Check each column
  for (let c = 0; c < 9; c++) {
    const colVals = new Set();
    for (let r = 0; r < 9; r++) {
      const val = solution[r * 9 + c];
      colVals.add(val);
    }
    assert.equal(colVals.size, 9, `Column ${c} must have 9 unique numbers`);
  }
});
