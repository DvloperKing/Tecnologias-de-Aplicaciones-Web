import React, { useState } from 'react';
import { TaskItem, type Task } from './TaskItem';
import { Plus } from 'lucide-react';

interface TaskListProps {
  filter: string;
}

export const TaskList: React.FC<TaskListProps> = ({ filter }) => {
  const [tasks, setTasks] = useState<Task[]>([
    { id: '1', title: 'Buy groceries', completed: false, important: false },
    { id: '2', title: 'Finish project', completed: true, important: true },
    { id: '3', title: 'Call mom', completed: false, important: false },
  ]);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const toggleComplete = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    // Play sound effect here if desired
  };

  const toggleImportant = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, important: !t.important } : t));
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle,
      completed: false,
      important: false
    };
    
    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', padding: '0 var(--spacing-lg)' }}>
      {/* Add Task Input */}
      <form 
        onSubmit={addTask}
        style={{
          display: 'flex',
          alignItems: 'center',
          backgroundColor: 'rgba(255,255,255,0.6)',
          borderRadius: '4px',
          padding: 'var(--spacing-sm) var(--spacing-md)',
          marginBottom: 'var(--spacing-md)',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        <Plus size={20} color="var(--color-primary)" style={{ marginRight: 'var(--spacing-md)' }} />
        <input
          type="text"
          placeholder="Add a task"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          style={{
            flex: 1,
            border: 'none',
            background: 'transparent',
            fontSize: 'var(--font-size-md)',
            outline: 'none',
            color: 'var(--color-text)'
          }}
        />
        <button
          type="submit"
          disabled={!newTaskTitle.trim()}
          style={{
            padding: 'var(--spacing-xs) var(--spacing-md)',
            backgroundColor: newTaskTitle.trim() ? 'var(--color-primary)' : 'transparent',
            color: newTaskTitle.trim() ? 'white' : 'var(--color-text-secondary)',
            borderRadius: '4px',
            fontSize: 'var(--font-size-sm)',
            cursor: newTaskTitle.trim() ? 'pointer' : 'default',
            transition: 'all var(--transition-fast)',
            opacity: newTaskTitle.trim() ? 1 : 0.5
          }}
        >
          Add
        </button>
      </form>

      {/* Task List */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {tasks
          .filter(task => {
            if (filter === 'important') return task.important;
            return true; // 'my-day' and 'tasks' show all for now
          })
          .map(task => (
          <TaskItem
            key={task.id}
            task={task}
            onToggleComplete={toggleComplete}
            onToggleImportant={toggleImportant}
          />
        ))}
      </div>
    </div>
  );
};
