// Grab elements
const boardEl = document.getElementById('board');
const cells = document.querySelectorAll('.cell');
const statusEl = document.getElementById('status');
const resetBtn = document.getElementById('reset');
const menuBtn = document.getElementById('menu-btn');
const menuEl = document.getElementById('start-menu');
const gameContainer = document.getElementById('game-container');
const themeToggle = document.getElementById('theme-toggle');
const pvpBtn = document.getElementById('pvp-btn');
const pvcBtn = document.getElementById('pvc-btn');
const difficultySelect = document.getElementById('difficulty-select');
const scoreXEL = document.getElementById('score-x');
const scoreOEL = document.getElementById('score-o');

// Game State
let board = Array(9).fill('');
let currentPlayer = 'X';
let gameOver = false;
let gameMode = 'pvp'; 
let difficulty = 'easy'; 

let scoreX = 0;
let scoreO = 0;

const winningCombinations = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

// Starting the game 
pvpBtn.addEventListener('click', () => startGame('pvp'));
pvcBtn.addEventListener('click', () => {
    difficulty = difficultySelect.value; 
    startGame('pvc');
});

function startGame(mode) {
    gameMode = mode;
    menuEl.classList.add('hidden');
    gameContainer.classList.remove('hidden');
    resetGame();
}

// To return to the main menu
menuBtn.addEventListener('click', () => {
    gameContainer.classList.add('hidden');
    menuEl.classList.remove('hidden');
    scoreX = 0;
    scoreO = 0;
    scoreXEL.textContent = scoreX;
    scoreOEL.textContent = scoreO;
});

// === THE GAME LOGIC ===
function handleCellClick(event) {
    const index = Number(event.target.dataset.index);

    // Prevent clicks if game is over, cell is taken, or it's the computer's turn
    if (gameOver || board[index] !== '' || (gameMode === 'pvc' && currentPlayer === 'O')) {
        return;
    }
    
    makeMove(index);

    // If PVC mode, trigger the computer after the player's move
    if (gameMode === 'pvc' && !gameOver && currentPlayer === 'O') {
        statusEl.textContent = "Computer's turn (🥕)";
        setTimeout(computerMove, 600);    
    }
}

function makeMove(index) {
    board[index] = currentPlayer;
    cells[index].classList.add(currentPlayer.toLowerCase());

    const winner = checkWinner(board); 
    if (winner) {
        endGame(winner, currentPlayer);
        return;
    }

    if (board.every(cell => cell !== '')) {
        endGame(null, null); 
        return;
    }

    // Switch turns
    currentPlayer = currentPlayer === 'X' ? 'O' : 'X';

    // Update text
    if (gameMode === 'pvc') {
        statusEl.textContent = currentPlayer === 'X' ? "Your turn (🐰)" : "Computer's turn (🥕)";
    } else {
        statusEl.textContent = currentPlayer === 'X' ? "Bunny's turn (🐰)" : "Carrot's turn (🥕)";
    }
}

// Computer AI logic
function computerMove() {
    if (gameOver) return;

    let moveIndex;
    if (difficulty === 'easy') {
        moveIndex = getRandomMove(board);
    } else {
        moveIndex = getSmartMove(board);
    }

    makeMove(moveIndex);
}

// Easy AI
function getRandomMove(currentBoard) {
    const emptyCells = currentBoard.map((val, index) => val === '' ? index : null).filter(val => val !== null);
    return emptyCells[Math.floor(Math.random() * emptyCells.length)];
}

// Hard AI
function getSmartMove(currentBoard) {
    // Win
    for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === '') {
            let testBoard = [...currentBoard];
            testBoard[i] = 'O';
            if (checkWinner(testBoard) === 'O') return i;
        }
    }
    // Block
    for (let i = 0; i < 9; i++) {
        if (currentBoard[i] === '') {
            let testBoard = [...currentBoard];
            testBoard[i] = 'X';
            if (checkWinner(testBoard) === 'X') return i;
        }
    }
    // Random
    return getRandomMove(currentBoard);
}

// Checking for a winner 
function checkWinner(currentBoard) {
    for (const combination of winningCombinations) {
        const [a, b, c] = combination;
        if (currentBoard[a] && currentBoard[a] === currentBoard[b] && currentBoard[a] === currentBoard[c]) {
            return currentBoard[a]; 
        }
    }
    return null;
}

function endGame(winningCombination, winner) {
    gameOver = true;
    if (winner) {
        statusEl.textContent = winner === 'X' ? "Bunny wins! 🎉" : "Carrot wins! 🎉";

        if(winner === 'X'){
            scoreX++;
            scoreXEL.textContent = scoreX;
        } else {
            scoreO++;
            scoreOEL.textContent = scoreO;
        }
        
        for (const combo of winningCombinations) {
            const [a, b, c] = combo;
            if (board[a] && board[a] === board[b] && board[a] === board[c]) {
                combo.forEach(i => cells[i].classList.add('win'));
                break;
            }
        } 
    } else {
        statusEl.textContent = "It's a draw! 🤝";
    }
}

// ===== RESET AND RANDOM START =====
resetBtn.addEventListener('click', resetGame);

function resetGame() {
    board = Array(9).fill('');
    gameOver = false;

    cells.forEach(cell => {
        cell.classList.remove('x', 'o', 'win');
    });

    // Random Coin Toss
    currentPlayer = Math.random() < 0.5 ? 'X' : 'O';

    if (gameMode === 'pvc') {
        if (currentPlayer === 'X'){
            statusEl.textContent = "You go first! (🐰)";
        } else {
            statusEl.textContent = "Computer goes first... (🥕)";
            setTimeout(computerMove, 600);
        }
    } else {
        if (currentPlayer === 'X') {
            statusEl.textContent = `Bunny (🐰) goes first!`;
        } else {
            statusEl.textContent = `Carrot (🥕) goes first!`;
        }
    }
}

// Light / Dark mode
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    if (document.body.classList.contains('dark-mode')) {
        themeToggle.textContent = '☀️';
    } else {
        themeToggle.textContent = '🌙';
    }
});

// Wire up event listeners
boardEl.addEventListener('click', handleCellClick);
