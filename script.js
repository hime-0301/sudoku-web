"use strict";

// =====================================
// HTML要素
// =====================================

const board = document.getElementById("game-board");
const memoButton = document.getElementById("memo-toggle");
const statusElement = document.getElementById("status");

// =====================================
// ゲームの状態
// =====================================

let selectedCell = null;
let memoMode = false;
let highlightedNumber = null;

const cellNotes = Array.from(
    { length: 81 },
    () => new Set()
);

const cellValues = Array(81).fill("");

const fixedCells = Array(81).fill(false);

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
// 最初の問題の正解
// =====================================

const solution = [
    "534678912",
    "672195348",
    "198342567",
    "859761423",
    "426853791",
    "713924856",
    "961537284",
    "287419635",
    "345286179"
];

// =====================================
// 色の設定
// =====================================

// 初期配置・正解入力の背景
const COLOR_HINT = "#e8eefc";

// 不正解入力の背景
const COLOR_WRONG = "#fce8e6";

// 空マス
const COLOR_NORMAL = "#ffffff";

// 選択中のマス
const COLOR_SELECTED = "#bde0fe";

// 選択マスと同じ行・列・ブロック
const COLOR_PEER = "#d6e6ff";

// 同じ数字のハイライト
const COLOR_HIGHLIGHT = "#facc15";

// =====================================
// 問題データの検証
// =====================================

function validatePuzzleData() {

    if (
        initialPuzzle.length !== 9 ||
        solution.length !== 9
    ) {
        throw new Error("問題データの行数が正しくありません。");
    }

    for (let row = 0; row < 9; row++) {

        if (
            initialPuzzle[row].length !== 9 ||
            solution[row].length !== 9
        ) {
            throw new Error("問題データの列数が正しくありません。");
        }

        for (let col = 0; col < 9; col++) {

            const initialValue = initialPuzzle[row][col];
            const answerValue = solution[row][col];

            if (!/^[0-9]$/.test(initialValue)) {
                throw new Error("初期配置に不正な文字があります。");
            }

            if (!/^[1-9]$/.test(answerValue)) {
                throw new Error("正解データに不正な文字があります。");
            }

            if (
                initialValue !== "0" &&
                initialValue !== answerValue
            ) {
                throw new Error("初期配置と正解が一致しません。");
            }
        }
    }

    // 正解の各行を検証
    for (let row = 0; row < 9; row++) {

        const numbers = new Set(solution[row]);

        if (numbers.size !== 9) {
            throw new Error("正解の行に重複があります。");
        }
    }

    // 正解の各列を検証
    for (let col = 0; col < 9; col++) {

        const numbers = new Set();

        for (let row = 0; row < 9; row++) {
            numbers.add(solution[row][col]);
        }

        if (numbers.size !== 9) {
            throw new Error("正解の列に重複があります。");
        }
    }

    // 正解の3×3ブロックを検証
    for (let blockRow = 0; blockRow < 3; blockRow++) {

        for (let blockCol = 0; blockCol < 3; blockCol++) {

            const numbers = new Set();

            for (let row = blockRow * 3; row < blockRow * 3 + 3; row++) {

                for (let col = blockCol * 3; col < blockCol * 3 + 3; col++) {

                    numbers.add(solution[row][col]);
                }
            }

            if (numbers.size !== 9) {
                throw new Error("正解の3×3ブロックに重複があります。");
            }
        }
    }
}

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

            fixedCells[index] = value !== "0";

            cellNotes[index].clear();

            renderCell(index);
        }
    }

    updateStatus();
    updateHighlights();
}

// =====================================
// 正解判定
// =====================================

function isCorrectCell(index) {

    if (cellValues[index] === "") {
        return false;
    }

    const row = Math.floor(index / 9);
    const col = index % 9;

    return cellValues[index] === Number(solution[row][col]);
}

// =====================================
// 正解済みのマスかどうか
// =====================================

function isLockedCell(index) {

    return fixedCells[index] || isCorrectCell(index);
}

// =====================================
// 正解数の更新
// =====================================

function updateStatus() {

    let correctCount = 0;

    for (let i = 0; i < 81; i++) {

        if (isCorrectCell(i)) {
            correctCount++;
        }
    }

    statusElement.textContent =
        `正解：${correctCount} / 81 マス`;
}

// =====================================
// マスの選択
// =====================================

function selectCell(index) {

    if (index < 0 || index >= 81) {
        return;
    }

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

        cell.classList.remove(
            "selected",
            "number-highlight",
            "peer-highlight"
        );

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

        // 背景色の優先順位
        // 1. 同じ数字のハイライト
        // 2. 選択中のマス
        // 3. 同じ行・列・ブロック
        // 4. 数字の状態に応じた背景
        // 5. 通常の空マス

        if (isHighlighted) {

            cell.style.backgroundColor = COLOR_HIGHLIGHT;

        } else if (isSelected) {

            cell.style.backgroundColor = COLOR_SELECTED;

        } else if (isPeer) {

            cell.style.backgroundColor = COLOR_PEER;

        } else if (fixedCells[i] || isCorrectCell(i)) {

            cell.style.backgroundColor = COLOR_HINT;

        } else if (cellValues[i] !== "") {

            cell.style.backgroundColor = COLOR_WRONG;

        } else {

            cell.style.backgroundColor = COLOR_NORMAL;
        }
    }
}

// =====================================
// メモモード
// =====================================

function toggleMemoMode() {

    // ONからOFFへの切り替えはいつでも可能
    if (memoMode) {

        memoMode = false;

    } else {

        // OFFからONにする場合は
        // 空マスが選択されている必要がある
        if (selectedCell === null) {
            return;
        }

        if (fixedCells[selectedCell]) {
            return;
        }

        if (cellValues[selectedCell] !== "") {
            return;
        }

        memoMode = true;
    }

    if (memoMode) {

        memoButton.textContent = "メモ：ON";
        memoButton.classList.add("active");

    } else {

        memoButton.textContent = "メモ：OFF";
        memoButton.classList.remove("active");
    }
}

// =====================================
// 同じ行・列・ブロックの判定
// =====================================

function isPeerCell(indexA, indexB) {

    const rowA = Math.floor(indexA / 9);
    const colA = indexA % 9;

    const rowB = Math.floor(indexB / 9);
    const colB = indexB % 9;

    const sameRow = rowA === rowB;
    const sameCol = colA === colB;

    const sameBlock =
        Math.floor(rowA / 3) === Math.floor(rowB / 3) &&
        Math.floor(colA / 3) === Math.floor(colB / 3);

    return sameRow || sameCol || sameBlock;
}

// =====================================
// 正解入力時のメモ自動削除
// =====================================

function removePeerNotes(index, number) {

    for (let i = 0; i < 81; i++) {

        if (i === index) {
            continue;
        }

        if (!isPeerCell(index, i)) {
            continue;
        }

        if (cellNotes[i].delete(number)) {
            renderNotes(i);
        }
    }
}

// =====================================
// 数字の入力
// =====================================

function inputNumber(number) {

    // 1～9以外は受け付けない
    if (
        !Number.isInteger(number) ||
        number < 1 ||
        number > 9
    ) {
        return;
    }

    // マスが選択されていない
    if (selectedCell === null) {
        return;
    }

    const index = selectedCell;

    // 初期配置・正解済みのマスは変更できない
    if (isLockedCell(index)) {
        return;
    }

    // =================================
    // メモモード
    // =================================

    if (memoMode) {

        // メモは空マスにのみ入力できる
        if (cellValues[index] !== "") {
            return;
        }

        const notes = cellNotes[index];

        if (notes.has(number)) {

            notes.delete(number);

        } else {

            notes.add(number);
        }

        renderNotes(index);

        return;
    }

    // =================================
    // 通常入力
    // =================================

    cellValues[index] = number;

    // 入力したマスのメモを消去
    cellNotes[index].clear();

    // 正解なら同じ数字のメモを周囲から削除
    if (isCorrectCell(index)) {

        removePeerNotes(index, number);
    }

    // 入力した数字をハイライト
    highlightedNumber = number;

    renderCell(index);

    updateStatus();
    updateHighlights();
}

// =====================================
// 消去
// =====================================

function clearCell() {

    if (selectedCell === null) {
        return;
    }

    const index = selectedCell;

    // =================================
    // メモモードでの消去
    // =================================

    if (memoMode) {

        cellNotes[index].clear();

        renderNotes(index);

        return;
    }

    // =================================
    // 通常モードでの消去
    // =================================

    // 初期配置・正解済みのマスは消去できない
    if (isLockedCell(index)) {
        return;
    }

    // 数字を消去
    cellValues[index] = "";

    // ハイライトを解除
    highlightedNumber = null;

    renderCell(index);

    updateStatus();
    updateHighlights();
}

// =====================================
// マスの表示
// =====================================

function renderCell(index) {

    const cell = cellElements[index];

    const valueArea = cell.querySelector(".value-area");

    // 数字の表示
    valueArea.textContent =
        cellValues[index] === ""
            ? ""
            : cellValues[index];

    // 初期配置・正解・不正解のクラスを整理
    cell.classList.toggle(
        "given",
        fixedCells[index]
    );

    cell.classList.toggle(
        "correct-entry",
        !fixedCells[index] &&
        cellValues[index] !== "" &&
        isCorrectCell(index)
    );

    cell.classList.toggle(
        "wrong-entry",
        !fixedCells[index] &&
        cellValues[index] !== "" &&
        !isCorrectCell(index)
    );

    renderNotes(index);
}

// =====================================
// メモの表示
// =====================================

function renderNotes(index) {

    const cell = cellElements[index];

    const noteArea = cell.querySelector(".note-area");

    // 数字が入っているマスにはメモを表示しない
    noteArea.hidden = cellValues[index] !== "";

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

validatePuzzleData();

createBoard();

loadPuzzle();