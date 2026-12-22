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
// 色の設定
// =====================================

const COLOR_SELECTED = "#dbeafe";
const COLOR_PEER = "#edf4ff";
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

        // 色の優先順位
        // 黄色 ＞ 選択中の青 ＞ 周囲の薄い青 ＞ 白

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

    if (memoMode) {

        // メモモード：メモをすべて消去

        cellNotes[selectedCell].clear();

        renderNotes(selectedCell);

    } else {

        // 通常モード：数字を消去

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