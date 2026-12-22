// 数独の盤面
const board = document.getElementById("game-board");

let selectedCell = null;

// 81マスを生成
function createBoard() {

    board.innerHTML = "";

    for (let i = 0; i < 81; i++) {

        const cell = document.createElement("div");

        cell.classList.add("cell");

        cell.addEventListener("click", function() {
            selectCell(i);
        });

        board.appendChild(cell);
    }
}

// マスを選択
function selectCell(index) {

    selectedCell = index;

    const cells = document.querySelectorAll(".cell");

    cells.forEach(cell => {
        cell.classList.remove("selected");
    });

    cells[index].classList.add("selected");
}

// 数字を入力
function inputNumber(number) {

    if (selectedCell === null) {
        return;
    }

    const cells = document.querySelectorAll(".cell");

    cells[selectedCell].textContent = number;
}

// ゲーム開始
createBoard();