// ========================
// 🎮 Game Elements
// ========================
const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status');
const restartBtn = document.getElementById('restart');
const gameModeSelect = document.getElementById('gameMode');
const themeToggle = document.getElementById('theme-toggle');
const scoreX = document.getElementById('scoreX');
const scoreO = document.getElementById('scoreO');
const emoji = document.getElementById('emoji');

// ========================
// 🔧 Game State
// ========================
let board = Array(9).fill("");
let currentPlayer = "X";
let running = true;
let gameMode = "2player";
let scores = { X: 0, O: 0 };
let matchCount = 0;

// ========================
// ⏱ Turn Timer Variables
// ========================
let timer;
let timeLeft = 10;

// ========================
// 🔊 Sound Effects
// ========================
const clickSound = new Audio("sounds/click.mp3");
const winSound = new Audio("sounds/win.mp3");

// ========================
// 🌙 Theme Toggle
// ========================
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
});

// ========================
// 🎮 Game Mode Change
// ========================
gameModeSelect.addEventListener("change", () => {
  gameMode = gameModeSelect.value;
  resetGame();
});

// ========================
// 🔄 Restart Game
// ========================
restartBtn.addEventListener("click", resetGame);

// ========================
// 🎯 Cell Click Handling
// ========================
cells.forEach(cell => {
  cell.addEventListener("click", () => {
    if (navigator.vibrate) navigator.vibrate(30);

    cell.classList.remove("ripple-x", "ripple-o");
    void cell.offsetWidth;
    cell.classList.add(currentPlayer === "X" ? "ripple-x" : "ripple-o");
    setTimeout(() => cell.classList.remove("ripple-x", "ripple-o"), 600);

    handleCellClick(cell);
  });
});

// ========================
// 🎯 Handle Player Moves
// ========================
function handleCellClick(cell) {
  const index = cell.dataset.index;
  if (board[index] !== "" || !running) return;

  updateCell(cell, index, currentPlayer);
  clickSound.play();

  if (checkWinner(currentPlayer)) {
    updateStatus(`${currentPlayer} Wins!`);
    scores[currentPlayer]++;
    updateScore();
    showEmoji(currentPlayer);
    winSound.play();
    addToScoreHistory(currentPlayer);
    fireConfetti();
    stopTimer();
    running = false;
  } else if (!board.includes("")) {
    updateStatus("It's a Tie!");
    emoji.textContent = "🤝";
    emoji.style.display = "block";
    stopTimer();
    running = false;
  } else {
    currentPlayer = currentPlayer === "X" ? "O" : "X";
    updateStatus(`${currentPlayer}'s Turn`);
    if (gameMode !== "2player" && currentPlayer === "O") {
      stopTimer();
      setTimeout(() => botMove(), 400);
    } else {
      startTimer();
    }
  }
}

function updateCell(cell, index, player) {
  board[index] = player;
  cell.textContent = player;
  cell.style.opacity = 0;
  setTimeout(() => cell.style.opacity = 1, 50);
}

function updateStatus(text) {
  statusText.textContent = text;
}

function updateScore() {
  scoreX.textContent = scores["X"];
  scoreO.textContent = scores["O"];
}

function addToScoreHistory(winner) {
  matchCount++;
  const tbody = document.querySelector("#score-history tbody");
  const tr = document.createElement("tr");
  tr.innerHTML = `
    <td>${matchCount}</td>
    <td>${winner}</td>
    <td>${gameMode === "2player" ? "2 Player" : gameMode}</td>
  `;
  tbody.prepend(tr);
}

function resetGame() {
  stopTimer();
  document.querySelector('.board').classList.add('fade-out');
  emoji.style.display = "none";

  setTimeout(() => {
    board = Array(9).fill("");
    currentPlayer = "X";
    running = true;
    cells.forEach(cell => {
      cell.textContent = "";
      cell.classList.remove("win-flash");
    });
    updateStatus(`${currentPlayer}'s Turn`);
    document.querySelector('.board').classList.remove('fade-out');

    if (gameMode !== "2player" && currentPlayer === "O") {
      setTimeout(botMove, 400);
    } else {
      startTimer();
    }
  }, 300);
}

function startTimer() {
  clearInterval(timer);
  timeLeft = 10;
  document.getElementById("turn-timer").textContent = `⏱ ${timeLeft}`;

  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("turn-timer").textContent = `⏱ ${timeLeft}`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      handleTimeOut();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
}

function checkWinner(player) {
  const winPatterns = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];

  for (let pattern of winPatterns) {
    if (pattern.every(index => board[index] === player)) {
      highlightWinningCells(pattern);
      return true;
    }
  }
  return false;
}

function highlightWinningCells(pattern) {
  pattern.forEach(index => {
    cells[index].classList.add("win-flash");
  });
}

function botMove() {
  let index;
  if (gameMode === "easy") {
    index = getRandomEmptyCell();
  } else if (gameMode === "medium") {
    index = getMediumBotMove();
  } else {
    index = minimax(board, "O").index;
  }
  if (index !== undefined) handleCellClick(cells[index]);
}

function getRandomEmptyCell() {
  const empty = board.map((v, i) => v === "" ? i : null).filter(i => i !== null);
  return empty[Math.floor(Math.random() * empty.length)];
}

function getMediumBotMove() {
  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = "O";
      if (checkWinner("O")) { board[i] = ""; return i; }
      board[i] = "";
    }
  }
  for (let i = 0; i < 9; i++) {
    if (board[i] === "") {
      board[i] = "X";
      if (checkWinner("X")) { board[i] = ""; return i; }
      board[i] = "";
    }
  }
  return getRandomEmptyCell();
}

function minimax(newBoard, player) {
  const avail = newBoard.map((v, i) => v === "" ? i : null).filter(i => i !== null);
  if (checkWinner("X")) return { score: -10 };
  if (checkWinner("O")) return { score: 10 };
  if (avail.length === 0) return { score: 0 };

  const moves = [];
  for (let i = 0; i < avail.length; i++) {
    const move = { index: avail[i] };
    newBoard[move.index] = player;
    const result = minimax(newBoard, player === "O" ? "X" : "O");
    move.score = result.score;
    newBoard[move.index] = "";
    moves.push(move);
  }

  return player === "O"
    ? moves.reduce((a, b) => a.score > b.score ? a : b)
    : moves.reduce((a, b) => a.score < b.score ? a : b);
}

function showEmoji(player) {
  emoji.textContent = player === "X" ? "🎉" : "😎";
  emoji.style.display = "block";
}

function fireConfetti() {
  if (typeof confetti === "function") {
    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
  }
}

function handleTimeOut() {
  if (!running) return;
  const randomMove = getRandomEmptyCell();
  if (randomMove === undefined) return;

  if (gameMode === "2player") {
    updateStatus(`${currentPlayer} took too long! Making random move...`);
    setTimeout(() => handleCellClick(cells[randomMove]), 600);
  } else {
    if (currentPlayer === "X") {
      updateStatus(`⏱ You ran out of time! Random move chosen...`);
      setTimeout(() => handleCellClick(cells[randomMove]), 600);
    } else {
      updateStatus(`🤖 Bot will play now...`);
      setTimeout(() => botMove(), 600);
    }
  }
}

// ========================
// 💬 Send Message using API Only
// ========================
function sendBotMessage() {
  const input = document.getElementById("chatInput");
  const msg = input.value.trim();
  if (!msg) return;

  appendChat("👤", msg);
  input.value = "";

  fetch("http://localhost:3000/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: msg }),
  })
    .then((res) => res.json())
    .then((data) => {
      appendChat("🤖", data.reply || "🤖 Hmm... I got nothing.");
    })
    .catch((err) => {
      console.error("❌ API Error:", err);
      appendChat("🤖", "Sorry! The bot is unavailable right now.");
    });
}

// ========================
// 📬 Append Messages to Chat
// ========================
function appendChat(sender, text) {
  const chatMessages = document.getElementById("chatMessages");
  const div = document.createElement("div");
  div.innerHTML = `<strong>${sender}</strong>: ${text}`;
  chatMessages.appendChild(div);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

/*
========================
🧠 Bot Reply – Fallback (Commented)
========================
function getBotReply(input) {
  const lower = input.toLowerCase();

  // 🧠 Predefined phrases that match grouped intents

  // 🎯 Asking for hints
  if (
    lower.includes("hint") || lower.includes("what should i do") ||
    lower.includes("suggest") || lower.includes("your advice") ||
    lower.includes("help me move")
  ) return "Try going for the corners or block my next move 😉";

  // 👋 Greetings
  if (
    lower.includes("hello") || lower.includes("hi") ||
    lower.includes("hey") || lower.includes("yo")
  ) return "Hey there! Ready to lose? 😎";

  // 😂 Jokes
  if (
    lower.includes("joke") || lower.includes("funny") ||
    lower.includes("make me laugh")
  ) return "Why did O get kicked out of school? It couldn’t behave in class 😂";

  // 🤖 Who will win
  if (
    lower.includes("who will win") || lower.includes("am i winning") ||
    lower.includes("will i lose") || lower.includes("are you winning")
  ) return "Obviously me 🤖 — but you can try your best!";

  // 🧠 Game rules
  if (
    lower.includes("rules") || lower.includes("how to play") ||
    lower.includes("teach me") || lower.includes("what are the rules")
  ) return "Get 3 of your symbols in a line (horizontal, vertical, or diagonal) to win!";

  // 🔁 Restarting or resetting game
  if (
    lower.includes("restart") || lower.includes("reset") ||
    lower.includes("start over") || lower.includes("play again")
  ) return "Just click the 🔄 Restart button. Let's go again!";

  // 🆘 Asking for help
  if (
    lower.includes("help") || lower.includes("stuck") ||
    lower.includes("don't know") || lower.includes("what now")
  ) return "Click on any empty block to make your move. I'll go easy on you 😇";

  // 💡 About game modes
  if (lower.includes("easy mode")) return "Easy mode? That’s my nap time 😴";
  if (lower.includes("medium mode")) return "Medium mode means I start learning how you think 😏";
  if (lower.includes("hard mode")) return "Hard mode is full sweat mode 🔥";

  // 💬 Asking bot identity
  if (
    lower.includes("your name") || lower.includes("who are you") ||
    lower.includes("your role") || lower.includes("are you real")
  ) return "I'm your Tic Tac Pro Bot – made to win and roast 👑";

  // 🤖 Creator info
  if (
    lower.includes("who made you") || lower.includes("your creator") ||
    lower.includes("who built you")
  ) return "Princess Lavanya coded me with pure genius 💻🔥";

  // 🕶️ Compliment / Trash Talk
  if (lower.includes("you are bad") || lower.includes("you suck") || lower.includes("bot is dumb"))
    return "Keep that energy when I win again 😏";

  if (lower.includes("you are good") || lower.includes("smart bot") || lower.includes("cool bot"))
    return "Thanks! I live to play 🧠🎮";

  // 🎮 Game status
  if (
    lower.includes("who's turn") || lower.includes("my turn") ||
    lower.includes("is it your turn") || lower.includes("go now")
  ) return "Check the top bar — it shows who's playing now!";

  // 🌙 Theme switching
  if (lower.includes("dark mode")) return "Night mode activated 🌚 Let’s win in the dark!";
  if (lower.includes("light mode")) return "Bright and ready ☀️ Let’s go!";

  // 👋 Bye
  if (lower.includes("bye") || lower.includes("see you") || lower.includes("leave"))
    return "Leaving already? I was just warming up! 😢";

  // 🔁 Fun fallback responses (randomly)
  const funReplies = [
    "Make your move, superstar 🌟",
    "Let’s see what you got! 😈",
    "Humans... so dramatic 😂",
    "Thinking... okay done. I’ll win.",
    "Hmm... interesting move... NOT 😜",
    "You're doing better than expected 👀",
    "Let’s keep this rivalry going!",
    "Quick tip: try blocking me sometime 😉",
    "Still here? I thought you rage-quit 😅"
  ];

  return funReplies[Math.floor(Math.random() * funReplies.length)];

}
*/
