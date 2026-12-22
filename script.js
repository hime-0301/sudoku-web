
const board = document.getElementById("game-board");

let selectedCell = null;
let memoMode = false;
let highlightedNumber = null;

const cellNotes = Array.from(
    { length: 81 },
    () => new Set()
);

const cellValues = Array(81).fill("");

const cellElements = [];

// =====================================
// 最初の問題
// 0 は空マス
// =====================================

const initialPuzzle = [
    "530070000",
    "600195000",
    "098000060",
    "800060003",
    "400803001",
    "700020006",
    "060000280",
    "000419005",
    "000080079"
];

// =====================================
// 初期数字の固定状態
// =====================================

const fixedCells = Array(81).fill(false);

// =====================================
// 色の設定
// =====================================

const COLOR_SELECTED = "#c8ddff";
const COLOR_PEER = "#e3edff";
const COLOR_HIGHLIGHT = "#fff0bd";
const COLOR_NORMAL = "#ffffff";

// =====================================
// 盤面の生成
// =====================================

function createBoard() {

    board.innerHTML = "";
    cellElements.length = 0;

    for (let i = 0; i < 81; i++) {

        const cell = document.createElement("div");
        cell.classList.add("cell");

        const valueArea = document.createElement("div");
        valueArea.classList.add("value-area");

        const noteArea = document.createElement("div");
        noteArea.classList.add("note-area");

        for (let number = 1; number <= 9; number++) {

            const note = document.createElement("span");
            note.classList.add("note");
            note.dataset.number = number;

            noteArea.appendChild(note);
        }

        cell.appendChild(valueArea);
        cell.appendChild(noteArea);

        cell.addEventListener("click", function() {
            selectCell(i);
        });

        board.appendChild(cell);
        cellElements.push(cell);
    }
}

// =====================================
// 初期配置の読み込み
// =====================================

function loadPuzzle() {

    for (let row = 0; row < 9; row++) {

        for (let col = 0; col < 9; col++) {

            const index = row * 9 + col;
            const value = initialPuzzle[row][col];

            cellValues[index] =
                value === "0" ? "" : Number(value);

            // 初期数字があるマスを固定する
            fixedCells[index] = value !== "0";

            renderCell(index);
        }
    }
}

// =====================================
// マスの選択
// =====================================

function selectCell(index) {

    selectedCell = index;

    const value = cellValues[index];

    if (value === "") {
        highlightedNumber = null;
    } else {
        highlightedNumber = value;
    }

    updateHighlights();
}

// =====================================
// ハイライトの更新
// =====================================

function updateHighlights() {

    let selectedRow = null;
    let selectedCol = null;
    let selectedBlockRow = null;
    let selectedBlockCol = null;

    if (selectedCell !== null) {

        selectedRow = Math.floor(selectedCell / 9);
        selectedCol = selectedCell % 9;

        selectedBlockRow = Math.floor(selectedRow / 3);
        selectedBlockCol = Math.floor(selectedCol / 3);
    }

    for (let i = 0; i < 81; i++) {

        const cell = cellElements[i];

        cell.classList.remove("selected");
        cell.classList.remove("number-highlight");
        cell.classList.remove("peer-highlight");

        const row = Math.floor(i / 9);
        const col = i % 9;

        const isSelected = i === selectedCell;

        const isSameRow =
            selectedCell !== null &&
            row === selectedRow;

        const isSameCol =
            selectedCell !== null &&
            col === selectedCol;

        const isSameBlock =
            selectedCell !== null &&
            Math.floor(row / 3) === selectedBlockRow &&
            Math.floor(col / 3) === selectedBlockCol;

        const isPeer =
            !isSelected &&
            (isSameRow || isSameCol || isSameBlock);

        const isHighlighted =
            highlightedNumber !== null &&
            cellValues[i] === highlightedNumber;

        if (isSelected) {
            cell.classList.add("selected");
        }

        if (isPeer) {
            cell.classList.add("peer-highlight");
        }

        if (isHighlighted) {
            cell.classList.add("number-highlight");
        }

        if (isHighlighted) {

            cell.style.backgroundColor = COLOR_HIGHLIGHT;

        } else if (isSelected) {

            cell.style.backgroundColor = COLOR_SELECTED;

        } else if (isPeer) {

            cell.style.backgroundColor = COLOR_PEER;

        } else {

            cell.style.backgroundColor = COLOR_NORMAL;
        }
    }
}

// =====================================
// メモモード
// =====================================

function toggleMemoMode() {

    memoMode = !memoMode;

    const button = document.getElementById("memo-toggle");

    if (memoMode) {

        button.textContent = "メモ：ON";
        button.classList.add("active");

    } else {

        button.textContent = "メモ：OFF";
        button.classList.remove("active");
    }
}

// =====================================
// 数字の入力
// =====================================

function inputNumber(number) {

    if (selectedCell === null) {
        return;
    }

    // 初期数字があるマスには入力できない
    if (fixedCells[selectedCell]) {
        return;
    }

    if (memoMode) {

        const notes = cellNotes[selectedCell];

        if (notes.has(number)) {
            notes.delete(number);
        } else {
            notes.add(number);
        }

        renderNotes(selectedCell);

    } else {

        cellValues[selectedCell] = number;

        cellNotes[selectedCell].clear();
        highlightedNumber = number;

        renderCell(selectedCell);

        updateHighlights();
    }
}

// =====================================
// 消去
// =====================================

function clearCell() {

    if (selectedCell === null) {
        return;
    }

    // 初期数字があるマスは消去できない
    if (fixedCells[selectedCell]) {
        return;
    }

    if (memoMode) {

        cellNotes[selectedCell].clear();

        renderNotes(selectedCell);

    } else {

        cellValues[selectedCell] = "";

        highlightedNumber = null;

        renderCell(selectedCell);
        updateHighlights();
    }
}

// =====================================
// マスの表示
// =====================================

function renderCell(index) {

    const cell = cellElements[index];

    // 初期数字と自分で入力した数字を区別する
    cell.classList.toggle("given", fixedCells[index]);

    cell.classList.toggle(
        "user-entry",
        !fixedCells[index] && cellValues[index] !== ""
    );

    cell.querySelector(".value-area").textContent =
        cellValues[index];

    renderNotes(index);
}

// =====================================
// メモの表示
// =====================================

function renderNotes(index) {

    const cell = cellElements[index];
    const noteArea = cell.querySelector(".note-area");

    for (let number = 1; number <= 9; number++) {

        const note = noteArea.querySelector(
            `[data-number="${number}"]`
        );

        note.textContent = cellNotes[index].has(number)
            ? number
            : "";
    }
}

// =====================================
// ゲーム開始
// =====================================

createBoard();
loadPuzzle();
