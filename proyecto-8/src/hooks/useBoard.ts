import { useState, useEffect } from 'react';
import { createStage } from '../utils/gameHelpers';

export const useBoard = (player: any) => {
  const [stage, setStage] = useState(createStage());
  const [rowsCleared, setRowsCleared] = useState(0);

  useEffect(() => {
    setRowsCleared(0);

    const sweepRows = (newStage: any[]) => {
      return newStage.reduce((ack, row) => {
        if (row.findIndex((cell: any[]) => cell[0] === 0) === -1) {
          setRowsCleared((prev) => prev + 1);
          ack.unshift(new Array(newStage[0].length).fill([0, 'clear']));
          return ack;
        }
        ack.push(row);
        return ack;
      }, []);
    };

    const updateStage = (prevStage: any[]) => {
      // First flush the stage from the previous render
      const newStage = prevStage.map((row) =>
        row.map((cell: any[]) => (cell[1] === 'clear' ? [0, 'clear'] : cell))
      );

      // Then draw the tetromino
      player.tetromino.forEach((row: any[], y: number) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            newStage[y + player.pos.y][x + player.pos.x] = [
              value,
              `${player.collided ? 'merged' : 'clear'}`,
            ];
          }
        });
      });

      // Then check if we collided
      if (player.collided) {
        // Don't reset player here, let Tetris component handle it via useEffect or similar
        // But we need to lock the piece
        // resetPlayer(); // REMOVED: Side effect during render
        return sweepRows(newStage);
      }

      return newStage;
    };

    setStage((prev) => updateStage(prev));
  }, [player.collided, player.pos.x, player.pos.y, player.tetromino]); // Removed resetPlayer from deps to avoid loop if we change logic

  return { stage, setStage, rowsCleared };
};
