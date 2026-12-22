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

    for (let i = 0; i < 81; i++) {

        const cell = cellElements[i];

        cell.classList.remove("selected");
        cell.classList.remove("number-highlight");

        const isSelected = i === selectedCell;

        const isHighlighted =
            highlightedNumber !== null &&
            cellValues[i] === highlightedNumber;

        if (isSelected) {
            cell.classList.add("selected");
        }

        if (isHighlighted) {
            cell.classList.add("number-highlight");
        }

        if (isHighlighted) {
            cell.style.backgroundColor = COLOR_HIGHLIGHT;
        } else if (isSelected) {
            cell.style.backgroundColor = COLOR_SELECTED;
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
// 消去ボタンのクリック処理
// =====================================

document.getElementById("clear-button").addEventListener(
    "click",
    clearCell
);

// =====================================
// ゲーム開始
// =====================================

createBoard();