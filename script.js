
// =====================================
// 数独の盤面
// =====================================

const board = document.getElementById("game-board");

let selectedCell = null;
let memoMode = false;

// 各マスのメモを保存する
const cellNotes = Array.from(
    { length: 81 },
    () => new Set()
);

// =====================================
// 盤面の生成
// =====================================

function createBoard() {

    board.innerHTML = "";

    for (let i = 0; i < 81; i++) {

        const cell = document.createElement("div");
        cell.classList.add("cell");

        // メモ表示用の3×3エリア
        const noteArea = document.createElement("div");
        noteArea.classList.add("note-area");

        for (let number = 1; number <= 9; number++) {
            const note = document.createElement("span");
            note.classList.add("note");
            note.dataset.number = number;

            noteArea.appendChild(note);
        }

        cell.appendChild(noteArea);

        // マスを選択
        cell.addEventListener("click", function() {
            selectCell(i);
        });

        board.appendChild(cell);
    }
}

// =====================================
// マスの選択
// =====================================

function selectCell(index) {

    selectedCell = index;

    const cells = document.querySelectorAll(".cell");

    cells.forEach(cell => {
        cell.classList.remove("selected");
    });

    cells[index].classList.add("selected");
}

// =====================================
// メモモードの切り替え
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

    const cells = document.querySelectorAll(".cell");
    const cell = cells[selectedCell];

    if (memoMode) {

        // 同じ数字があれば削除、なければ追加
        if (cellNotes[selectedCell].has(number)) {
            cellNotes[selectedCell].delete(number);
        } else {
            cellNotes[selectedCell].add(number);
        }

        renderNotes(selectedCell);

    } else {

        // 通常入力
        cell.textContent = number;

        // 通常入力したらメモを消去
        cellNotes[selectedCell].clear();
    }
}

// =====================================
// メモの表示
// =====================================

function renderNotes(index) {

    const cells = document.querySelectorAll(".cell");
    const cell = cells[index];

    const noteArea = cell.querySelector(".note-area");

    for (let number = 1; number <= 9; number++) {

        const note = noteArea.querySelector(
            `[data-number="${number}"]`
        );

        if (cellNotes[index].has(number)) {
            note.textContent = number;
        } else {
            note.textContent = "";
        }
    }
}

// =====================================
// ゲーム開始
// =====================================

createBoard();
