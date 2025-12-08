import React from 'react';
import { Circle, CheckCircle2, Star } from 'lucide-react';

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  important: boolean;
}

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onToggleImportant: (id: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({ task, onToggleComplete, onToggleImportant }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: 'var(--spacing-sm) var(--spacing-md)',
        backgroundColor: 'var(--color-surface)',
        borderRadius: '4px',
        marginBottom: '2px',
        boxShadow: 'var(--shadow-sm)',
        cursor: 'pointer',
        transition: 'all var(--transition-fast)'
      }}
      className="task-item"
    >
      <button
        onClick={() => onToggleComplete(task.id)}
        style={{ marginRight: 'var(--spacing-md)', color: task.completed ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}
      >
        {task.completed ? <CheckCircle2 size={20} /> : <Circle size={20} />}
      </button>

      <span
        style={{
          flex: 1,
          textDecoration: task.completed ? 'line-through' : 'none',
          color: task.completed ? 'var(--color-text-secondary)' : 'var(--color-text)',
          fontSize: 'var(--font-size-md)'
        }}
      >
        {task.title}
      </span>

      <button
        onClick={(e) => {
          e.stopPropagation();
          onToggleImportant(task.id);
        }}
        style={{ color: task.important ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}
      >
        <Star size={20} fill={task.important ? 'currentColor' : 'none'} />
      </button>
    </div>
  );
};
