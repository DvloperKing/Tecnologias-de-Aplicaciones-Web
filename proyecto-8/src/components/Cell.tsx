import React from 'react';
import { TETROMINOS } from '../utils/tetrominos';

interface Props {
  type: keyof typeof TETROMINOS;
}

const Cell: React.FC<Props> = ({ type }) => (
  <div
    className="tetris-cell"
    style={{
      background: `rgba(${TETROMINOS[type].color}, 1)`, // Solid color
      // Borders are handled in CSS for bevel effect, but we can override if needed
      // For classic look, we just use the color
    }}
  />
);

export default React.memo(Cell);
