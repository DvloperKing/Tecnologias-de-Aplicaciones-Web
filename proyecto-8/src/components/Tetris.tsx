import React, { useState } from 'react';
import { createStage, checkCollision } from '../utils/gameHelpers';

// Components
import Stage from './Stage';
import Display from './Display';
import StartButton from './StartButton';

// Hooks
import { useInterval } from '../hooks/useInterval';
import { usePlayer } from '../hooks/usePlayer';
import { useBoard } from '../hooks/useBoard';
import { useGameStatus } from '../hooks/useGameStatus';

const Tetris: React.FC = () => {
  const [dropTime, setDropTime] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);

  const { player, updatePlayerPos, resetPlayer, playerRotate } = usePlayer();
  const { stage, setStage, rowsCleared } = useBoard(player);
  const { score, setScore, rows, setRows, level, setLevel } = useGameStatus(rowsCleared);

  const movePlayer = (dir: number) => {
    if (!checkCollision(player, stage, { x: dir, y: 0 })) {
      updatePlayerPos({ x: dir, y: 0, collided: false });
    }
  };

  const startGame = () => {
    // Reset everything
    setStage(createStage());
    setDropTime(1000);
    resetPlayer();
    setGameOver(false);
    setScore(0);
    setRows(0);
    setLevel(0);
  };

  const drop = () => {
    // Increase level when player has cleared 10 rows
    if (rows > (level + 1) * 10) {
      setLevel((prev) => prev + 1);
      // Also increase speed
      setDropTime(1000 / (level + 1) + 200);
    }

    if (!checkCollision(player, stage, { x: 0, y: 1 })) {
      updatePlayerPos({ x: 0, y: 1, collided: false });
    } else {
      // Game Over
      if (player.pos.y < 1) {
        setGameOver(true);
        setDropTime(null);
      }
      updatePlayerPos({ x: 0, y: 0, collided: true });
      // Reset player immediately after collision is detected and processed
      // But we need to wait for the board to update?
      // Actually, useBoard updates when player.collided is true.
      // If we reset here, useBoard might miss the collided state if it's too fast?
      // No, React batches.
      // Better: use an effect in Tetris to reset player if collided is true?
      // No, let's try calling resetPlayer here but we need to ensure useBoard has run.
      // The issue with the previous code was calling resetPlayer INSIDE useBoard render/effect.
    }
  };
  
  // Use an effect to reset player after collision is processed by board
  React.useEffect(() => {
    if (player.collided) {
      resetPlayer();
      // rowsCleared is handled by useGameStatus hook
    }
  }, [player.collided, resetPlayer, rowsCleared]);

  const keyUp = ({ keyCode }: { keyCode: number }) => {
    if (!gameOver) {
      if (keyCode === 40) {
        setDropTime(1000 / (level + 1) + 200);
      }
    }
  };

  const dropPlayer = () => {
    setDropTime(null);
    drop();
  };

  const move = ({ keyCode }: { keyCode: number }) => {
    if (!gameOver) {
      if (keyCode === 37) {
        movePlayer(-1);
      } else if (keyCode === 39) {
        movePlayer(1);
      } else if (keyCode === 40) {
        dropPlayer();
      } else if (keyCode === 38) {
        playerRotate(stage, 1);
      }
    }
  };

  useInterval(() => {
    drop();
  }, dropTime);

  return (
    <div
      className="tetris-wrapper"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => move(e)}
      onKeyUp={keyUp}
      style={{ outline: 'none' }}
    >
      <div className="container game-container">
        <div className="row">
          <div className="col-12 text-center mb-4">
            <h1 className="display-4 fw-bold text-primary">Modern Tetris</h1>
          </div>
        </div>
        <div className="row justify-content-center">
          <div className="col-md-auto d-flex justify-content-center">
            <Stage stage={stage} />
          </div>
          <div className="col-md-4 d-flex flex-column justify-content-between mt-4 mt-md-0">
            <div>
              {gameOver ? (
                <Display gameOver={gameOver} text="Game Over" />
              ) : (
                <>
                  <Display text={`Score: ${score}`} />
                  <Display text={`Rows: ${rows}`} />
                  <Display text={`Level: ${level}`} />
                </>
              )}
            </div>
            <StartButton callback={startGame} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Tetris;
