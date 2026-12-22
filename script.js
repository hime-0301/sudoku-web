// 数独ゲームの基本設定

let selectedCell = null;
let highlightedNumber = null;
let memoMode = false;

// 盤面を更新する
function refreshBoard() {
    console.log("盤面を更新しました");
}

// マスを選択する
function selectCell(index) {
    selectedCell = index;
    refreshBoard();
}

// 数字のハイライト
function toggleNumberHighlight(number, fromCell = false) {

    if (fromCell) {
        highlightedNumber = number;
    } else {
        if (highlightedNumber === number) {
            highlightedNumber = null;
        } else {
            highlightedNumber = number;
        }
    }

    refreshBoard();
}

// メモ機能の切り替え
function toggleMemoMode() {
    memoMode = !memoMode;
    console.log("メモモード:", memoMode);
}