import React from 'react';
import Cell from './Cell';

interface Props {
  stage: any[][];
}

const Stage: React.FC<Props> = ({ stage }) => (
  <div className="tetris-stage">
    {stage.map((row) =>
      row.map((cell, x) => <Cell key={x} type={cell[0]} />)
    )}
  </div>
);

export default Stage;
