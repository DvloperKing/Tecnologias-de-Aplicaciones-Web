import { useEffect, useRef, useState, useCallback } from "react";
import "./SnakeGame.css";

// Tipos para las coordenadas
type Coordinate = {
  x: number;
  y: number;
};

// Constantes del juego
const CANVAS_SIZE = 500;
const GRID_SIZE = 25; // Tamaño de cada celda (serpiente y comida)
const SPEED = 100; // Milisegundos entre frames

const SnakeGame = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Estado del juego
  // Inicializamos la serpiente en el centro
  const [snake, setSnake] = useState<Coordinate[]>([
    { x: 10, y: 10 },
    { x: 10, y: 11 },
    { x: 10, y: 12 },
  ]);
  const [food, setFood] = useState<Coordinate>({ x: 15, y: 15 });
  const [direction, setDirection] = useState<string>("UP");
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('snakeHighScore');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [isPaused, setIsPaused] = useState<boolean>(false);

  // Referencia para la dirección actual para evitar cambios rápidos de dirección en el mismo tick
  const currentDirectionRef = useRef<string>("UP");

  // Función para generar comida aleatoria que no caiga sobre la serpiente
  const generateFood = useCallback((): Coordinate => {
    let newFood: Coordinate;
    let isOnSnake = true;
    while (isOnSnake) {
      newFood = {
        x: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)),
        y: Math.floor(Math.random() * (CANVAS_SIZE / GRID_SIZE)),
      };
      // Verificar si la nueva comida está sobre la serpiente
      // eslint-disable-next-line no-loop-func
      isOnSnake = snake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) return newFood;
    }
    return { x: 0, y: 0 }; // Fallback (no debería ocurrir)
  }, [snake]);

  // Reiniciar el juego
  const resetGame = () => {
    setSnake([
      { x: 10, y: 10 },
      { x: 10, y: 11 },
      { x: 10, y: 12 },
    ]);
    setFood(generateFood());
    setDirection("UP");
    currentDirectionRef.current = "UP";
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
  };

  // Manejo de eventos de teclado
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;

      switch (e.key) {
        case "ArrowUp":
          if (currentDirectionRef.current !== "DOWN") setDirection("UP");
          break;
        case "ArrowDown":
          if (currentDirectionRef.current !== "UP") setDirection("DOWN");
          break;
        case "ArrowLeft":
          if (currentDirectionRef.current !== "RIGHT") setDirection("LEFT");
          break;
        case "ArrowRight":
          if (currentDirectionRef.current !== "LEFT") setDirection("RIGHT");
          break;
        case " ": // Pausa con espacio
          setIsPaused((prev) => !prev);
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameOver]);

  // Bucle del juego
  useEffect(() => {
    if (gameOver || isPaused) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const newSnake = [...prevSnake];
        const head = { ...newSnake[0] }; // Copiamos la cabeza actual

        // Actualizamos referencia de dirección
        currentDirectionRef.current = direction;

        // Mover la cabeza según la dirección
        switch (direction) {
          case "UP":
            head.y -= 1;
            break;
          case "DOWN":
            head.y += 1;
            break;
          case "LEFT":
            head.x -= 1;
            break;
          case "RIGHT":
            head.x += 1;
            break;
          default:
            break;
        }

        // 1. Detección de colisiones con paredes
        if (
          head.x < 0 ||
          head.x >= CANVAS_SIZE / GRID_SIZE ||
          head.y < 0 ||
          head.y >= CANVAS_SIZE / GRID_SIZE
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // 2. Detección de colisiones con el propio cuerpo
        if (
          newSnake.some(
            (segment) => segment.x === head.x && segment.y === head.y
          )
        ) {
          setGameOver(true);
          return prevSnake;
        }

        // Agregamos la nueva cabeza al inicio (movimiento)
        newSnake.unshift(head);

        // 3. Comer comida
        if (head.x === food.x && head.y === food.y) {
          setScore((prev) => {
            const newScore = prev + 10;
            if (newScore > highScore) {
              setHighScore(newScore);
              localStorage.setItem('snakeHighScore', newScore.toString());
            }
            return newScore;
          });
          setFood(generateFood());
          // No eliminamos la cola, así la serpiente crece
        } else {
          // Si no come, eliminamos la cola para mantener el tamaño (simulando movimiento)
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, SPEED);
    return () => clearInterval(gameInterval);
  }, [direction, food, gameOver, isPaused, generateFood]);

  // Renderizado en Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Limpiar canvas
    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Dibujar comida (Neon Glow)
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff00ff"; // Magenta neon
    ctx.fillStyle = "#ff00ff";
    ctx.beginPath();
    ctx.arc(
      food.x * GRID_SIZE + GRID_SIZE / 2,
      food.y * GRID_SIZE + GRID_SIZE / 2,
      GRID_SIZE / 2 - 2,
      0,
      2 * Math.PI
    );
    ctx.fill();
    ctx.shadowBlur = 0; // Reset shadow

    // Dibujar serpiente
    snake.forEach((segment, index) => {
      // Cabeza diferente al cuerpo
      if (index === 0) {
        ctx.fillStyle = "#ffffff"; // Cabeza blanca brillante para máximo contraste
        ctx.shadowBlur = 20;
        ctx.shadowColor = "#00ffff"; // Glow cyan
      } else {
        ctx.fillStyle = "#00ffff"; // Cuerpo cyan sólido
        ctx.shadowBlur = 5; // Menos glow en el cuerpo para definición
        ctx.shadowColor = "#00ffff";
      }

      // Dibujar con un pequeño borde para separar segmentos
      ctx.fillRect(
        segment.x * GRID_SIZE + 1,
        segment.y * GRID_SIZE + 1,
        GRID_SIZE - 2,
        GRID_SIZE - 2
      );
    });
  }, [snake, food]);

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-5 col-lg-12 text-center">
          <div className="game-card p-4">
            <h2 className="mb-4 neon-text">SNAKE GAME</h2>

            <div className="score-board mb-3 d-flex justify-content-between align-items-center">
              <div className="d-flex gap-3">
                <span className="badge bg-dark text-info border border-info p-2 fs-6">
                  Score: {score}
                </span>
                <span className="badge bg-dark text-warning border border-warning p-2 fs-6">
                  Best: {highScore}
                </span>
              </div>
              <span className="badge bg-dark text-light border border-secondary p-2">
                {gameOver ? "GAME OVER" : isPaused ? "PAUSED" : "PLAYING"}
              </span>
            </div>

            <div className="canvas-container mb-4">
              <canvas
                ref={canvasRef}
                width={CANVAS_SIZE}
                height={CANVAS_SIZE}
                className="game-canvas"
              />
              {gameOver && (
                <div className="game-overlay">
                  <h3 className="text-danger mb-3">GAME OVER</h3>
                  <button
                    className="btn btn-outline-info btn-lg neon-btn"
                    onClick={resetGame}
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>

            <div className="controls-hint text-muted small">
              <p>
                Use <strong>Arrow Keys</strong> to move • <strong>Space</strong>{" "}
                to pause
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SnakeGame;
