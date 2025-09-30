(() => {
  // ---------- Estado ----------
  const state = {
    board: Array(9).fill(null),
    turn: "X",
    mode: "pvp", // 'pvp' | 'pvc'
    human: "X", // símbolo humano en PvC
    starts: "X",
    lock: false,
    scores: { X: 0, O: 0, D: 0 },
  };

  const WIN = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  // ---------- Helpers ----------
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const isFull = (b) => b.every(Boolean);

  function winnerOf(b) {
    for (const [a, c, d] of WIN) {
      if (b[a] && b[a] === b[c] && b[a] === b[d])
        return { winner: b[a], line: [a, c, d] };
    }
    return null;
  }
  function nextTurn() {
    state.turn = state.turn === "X" ? "O" : "X";
    const ind = $("#turn-indicator");
    if (ind) ind.textContent = state.turn;
  }
  function renderScores() {
    const sx = $("#score-x"),
      so = $("#score-o"),
      sd = $("#score-d");
    if (sx) sx.textContent = state.scores.X;
    if (so) so.textContent = state.scores.O;
    if (sd) sd.textContent = state.scores.D;
  }
  function announce(msg) {
    const a = $("#aria-announce");
    if (a) a.textContent = msg;
  }

  // ---------- UI ----------
  function buildGrid() {
    const g = $("#grid");
    if (!g) return;
    g.innerHTML = "";
    for (let i = 0; i < 9; i++) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-outline-light cell";
      btn.setAttribute("role", "gridcell");
      btn.setAttribute("aria-label", "Celda vacía");
      btn.dataset.idx = i;
      btn.addEventListener("click", () => handleHuman(i));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleHuman(i);
        }
        // navegación con flechas
        const row = Math.floor(i / 3),
          col = i % 3;
        const idx = (r, c) => r * 3 + c;
        if (e.key === "ArrowUp") {
          e.preventDefault();
          g.querySelector(
            `[data-idx="${idx(Math.max(0, row - 1), col)}"]`
          )?.focus();
        }
        if (e.key === "ArrowDown") {
          e.preventDefault();
          g.querySelector(
            `[data-idx="${idx(Math.min(2, row + 1), col)}"]`
          )?.focus();
        }
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          g.querySelector(
            `[data-idx="${idx(row, Math.max(0, col - 1))}"]`
          )?.focus();
        }
        if (e.key === "ArrowRight") {
          e.preventDefault();
          g.querySelector(
            `[data-idx="${idx(row, Math.min(2, col + 1))}"]`
          )?.focus();
        }
      });
      g.appendChild(btn);
    }
  }

  function setActive(btns, activeBtn) {
    btns.forEach((b) => {
      if (!b) return;
      const on = b === activeBtn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }

  function resetBoard(keepScores = false) {
    state.board = Array(9).fill(null);
    state.turn = state.starts;
    state.lock = false;

    const turn = $("#turn-indicator");
    if (turn) turn.textContent = state.turn;

    const result = $("#result-label");
    if (result) result.textContent = "";

    $$(".cell").forEach((c) => {
      c.textContent = "";
      c.classList.remove("win");
      c.disabled = false;
      c.setAttribute("aria-label", "Celda vacía");
    });
    if (!keepScores) renderScores();
    maybeComputerMove();
  }

  function newRound() {
    state.starts = state.starts === "X" ? "O" : "X";
    resetBoard(true);
  }

  // ---------- Juego ----------
  function handleHuman(i) {
    if (state.lock) return;
    if (state.board[i]) return;
    if (state.mode === "pvc" && state.turn !== state.human) return;

    playAt(i, state.turn);
    const end = checkEnd();
    if (end.finished) return;

    nextTurn();
    if (state.mode === "pvc") maybeComputerMove();
  }

  function playAt(i, symbol) {
    state.board[i] = symbol;
    const cell = document.querySelector(`.cell[data-idx="${i}"]`);
    if (!cell) return;
    cell.textContent = symbol;
    cell.setAttribute("aria-label", `Celda con ${symbol}`);
    cell.disabled = true;
  }

  function lockEnd() {
    state.lock = true;
    $$(".cell").forEach((c) => (c.disabled = true));
  }

  function checkEnd() {
    const w = winnerOf(state.board);
    if (w) {
      w.line.forEach((i) =>
        document.querySelector(`.cell[data-idx="${i}"]`)?.classList.add("win")
      );
      const res = $("#result-label");
      if (res) res.textContent = `¡${w.winner} gana!`;
      state.scores[w.winner]++;
      renderScores();
      lockEnd();
      announce(`Partida terminada. Gana ${w.winner}.`);
      return { finished: true };
    }
    if (isFull(state.board)) {
      const res = $("#result-label");
      if (res) res.textContent = "Empate.";
      state.scores.D++;
      renderScores();
      lockEnd();
      announce("Partida terminada. Empate.");
      return { finished: true };
    }
    return { finished: false };
  }

  // ---------- IA (minimax) ----------
  const computer = () => (state.human === "X" ? "O" : "X");

  function maybeComputerMove() {
    if (state.mode !== "pvc") return;
    if (state.turn !== computer()) return;
    state.lock = true;
    setTimeout(() => {
      const idx = bestMove(state.board, computer());
      playAt(idx, computer());
      const end = checkEnd();
      if (!end.finished) {
        state.lock = false;
        nextTurn();
      }
    }, 120);
  }

  function bestMove(board, ai) {
    if (board.every((v) => v === null)) return 0; // apertura rápida
    let best = -Infinity,
      move = -1;
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = ai;
        const val = minimax(board, 0, false, ai);
        board[i] = null;
        if (val > best) {
          best = val;
          move = i;
        }
      }
    }
    return move;
  }

  function minimax(board, depth, isMax, ai) {
    const w = winnerOf(board);
    const hu = ai === "X" ? "O" : "X";
    if (w) {
      if (w.winner === ai) return 10 - depth;
      if (w.winner === hu) return depth - 10;
    }
    if (isFull(board)) return 0;

    if (isMax) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
          board[i] = ai;
          best = Math.max(best, minimax(board, depth + 1, false, ai));
          board[i] = null;
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (board[i] === null) {
          board[i] = hu;
          best = Math.min(best, minimax(board, depth + 1, true, ai));
          board[i] = null;
        }
      }
      return best;
    }
  }

  // ---------- Eventos ----------
  function wireEvents() {
    // Modo
    const modePvp = $("#mode-pvp");
    const modePvc = $("#mode-pvc");
    const modeBtns = [modePvp, modePvc];

    modePvp?.addEventListener("click", (e) => {
      state.mode = "pvp";
      setActive(modeBtns, e.currentTarget);
      const ml = $("#mode-label"),
        hl = $("#hint-label");
      if (ml) ml.textContent = "Modo: Jugador vs. Jugador";
      if (hl) hl.textContent = "Consejo: alterna el inicio con “Nueva ronda”.";
      resetBoard();
    });

    modePvc?.addEventListener("click", (e) => {
      state.mode = "pvc";
      setActive(modeBtns, e.currentTarget);
      const ml = $("#mode-label"),
        hl = $("#hint-label");
      if (ml) ml.textContent = "Modo: Computadora vs. Jugador";
      if (hl) hl.textContent = "Consejo: la computadora juega óptimo.";
      resetBoard();
    });

    // Empieza
    const startX = $("#start-x");
    const startO = $("#start-o");
    const startBtns = [startX, startO];

    startX?.addEventListener("click", (e) => {
      state.starts = "X";
      setActive(startBtns, e.currentTarget);
      resetBoard(true);
    });
    startO?.addEventListener("click", (e) => {
      state.starts = "O";
      setActive(startBtns, e.currentTarget);
      resetBoard(true);
    });

    // Humano símbolo
    const humanX = $("#human-x");
    const humanO = $("#human-o");
    const humanBtns = [humanX, humanO];

    humanX?.addEventListener("click", (e) => {
      state.human = "X";
      setActive(humanBtns, e.currentTarget);
      if (state.mode === "pvc") resetBoard(true);
    });
    humanO?.addEventListener("click", (e) => {
      state.human = "O";
      setActive(humanBtns, e.currentTarget);
      if (state.mode === "pvc") resetBoard(true);
    });

    // Acciones
    $("#reset-btn")?.addEventListener("click", () => {
      state.scores = { X: 0, O: 0, D: 0 };
      state.starts = "X";
      renderScores();
      resetBoard();
    });
    $("#new-round-btn")?.addEventListener("click", newRound);
  }

  // ---------- Inicio ----------
  function init() {
    buildGrid();
    wireEvents();
    renderScores();
    resetBoard();
  }

  // Como el script se carga con 'defer', el DOM ya está listo aquí:
  init();
})();
