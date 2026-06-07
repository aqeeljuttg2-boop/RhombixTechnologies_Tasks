'use client';

import React, { useState, useEffect } from 'react';
import { Plus, CheckSquare, Edit3, Trash2, Check, X, Sparkles } from 'lucide-react';

interface Task {
  id: number;
  text: string;
  completed: boolean;
}

const STORAGE_KEY = 'simple_todo_app_tasks';

export default function TodoPage() {
  // Application tasks and text states
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTaskText, setNewTaskText] = useState('');
  
  // Inline editing states
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [editingText, setEditingText] = useState('');
  
  // Prevent Next.js server-hydration mismatch for localStorage
  const [isMounted, setIsMounted] = useState(false);

  // Load storage tasks on client-side mounting
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsMounted(true);
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          setTasks(JSON.parse(stored));
        } catch (err) {
          console.error('Failed to parse saved task list from Local Storage:', err);
        }
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Sync state mutations to local storage
  const saveTasks = (updatedTasks: Task[]) => {
    setTasks(updatedTasks);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTasks));
  };

  // Add Task Handler
  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const text = newTaskText.trim();
    if (!text) return;

    const newTask: Task = {
      id: Date.now(),
      text: text,
      completed: false,
    };

    const updated = [...tasks, newTask];
    saveTasks(updated);
    setNewTaskText('');
  };

  // Delete Task Handler (with minor deletion delay mimicking transitions)
  const handleDeleteTask = (id: number) => {
    const element = document.getElementById(`react-task-${id}`);
    if (element) {
      element.style.opacity = '0';
      element.style.transform = 'translateY(8px)';
    }
    
    setTimeout(() => {
      const updated = tasks.filter((t) => t.id !== id);
      saveTasks(updated);
    }, 300);
  };

  // Toggle Checkbox Handler
  const handleToggleCompleted = (id: number, currentCompleted: boolean) => {
    const updated = tasks.map((t) => {
      if (t.id === id) {
        return { ...t, completed: !currentCompleted };
      }
      return t;
    });
    saveTasks(updated);
  };

  // Activate Editing Mode Handler
  const startEditing = (id: number, text: string) => {
    setEditingTaskId(id);
    setEditingText(text);
  };

  // Save Inline Edit Handler
  const saveEditing = (id: number) => {
    const text = editingText.trim();
    const originalTask = tasks.find((t) => t.id === id);

    if (text && originalTask) {
      const updated = tasks.map((t) => {
        if (t.id === id) {
          return { ...t, text: text };
        }
        return t;
      });
      saveTasks(updated);
      setEditingTaskId(null);
    } else if (originalTask) {
      setEditingTaskId(null);
    }
  };

  // Cancel Inline Edit Handler
  const cancelEditing = () => {
    setEditingTaskId(null);
    setEditingText('');
  };

  // Handle key shortcut (Enter to Save, Escape to Cancel)
  const handleKeyDown = (e: React.KeyboardEvent, id: number) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      saveEditing(id);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      cancelEditing();
    }
  };

  // Prevent rendering on SSR fallback state
  if (!isMounted) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  const pendingCount = tasks.filter((t) => !t.completed).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4 sm:p-6 md:p-8 font-sans">
      <div className="w-full max-w-[540px] mx-auto">
        <main className="bg-white border border-slate-200 rounded-[16px] shadow-lg p-6 sm:p-9 transition-transform duration-300">
          
          {/* List Header */}
          <header className="text-center mb-8 group">
            <div className="inline-flex items-center justify-center bg-emerald-50 text-emerald-500 w-14 h-14 rounded-full mb-4 group-hover:scale-108 group-hover:rotate-3 transition-transform duration-200">
              <CheckSquare className="w-7 h-7" />
            </div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight mb-1">To-Do List</h1>
            <p className="text-xs text-slate-500">Keep track of your tasks and items.</p>
          </header>

          {/* Form input field container */}
          <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-3 mb-6">
            <input
              type="text"
              id="todo-input"
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
              placeholder="What needs to be done?"
              required
              autoComplete="off"
              maxLength={150}
              aria-label="New task description"
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/15 transition-all outline-none"
            />
            <button
              type="submit"
              id="add-btn"
              className="bg-emerald-500 hover:bg-emerald-600 active:translate-y-0 -translate-y-[1px] text-white font-semibold text-sm rounded-xl px-5 py-3 flex items-center justify-center gap-2 shadow-sm hover:shadow-md transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4.5 h-4.5" />
              <span>Add Task</span>
            </button>
          </form>

          {/* List Content */}
          <div className="list-container relative min-h-[120px]">
            {tasks.length === 0 ? (
              /* Empty state section */
              <div className="flex flex-col items-center justify-center text-center py-10 px-6 animate-[fadeIn_0.25s_ease]">
                <div className="inline-flex items-center justify-center bg-slate-50 border border-dashed border-slate-200 text-slate-300 w-12 h-12 rounded-lg mb-3">
                  <Sparkles className="w-[22px] h-[22px]" />
                </div>
                <p className="text-sm font-semibold text-slate-900 mb-0.5">Your list is clear!</p>
                <p className="text-xs text-slate-500">Add a task above to get started.</p>
              </div>
            ) : (
              /* Task list */
              <ul className="flex flex-col gap-[10px]">
                {tasks.map((task) => {
                  const isEditing = editingTaskId === task.id;

                  return (
                    <li
                      key={task.id}
                      id={`react-task-${task.id}`}
                      className={`todo-item bg-slate-50/50 border border-slate-200 rounded-xl px-2 py-1 transition-all duration-300 hover:bg-white hover:border-slate-300 hover:shadow-sm ${
                        task.completed ? 'completed' : ''
                      } ${isEditing ? 'border-amber-500 bg-white ring-4 ring-amber-500/10' : ''}`}
                    >
                      {/* Normal View Panel */}
                      {!isEditing ? (
                        <div className="flex items-center justify-between min-h-[52px] px-2">
                          <label className="flex items-center gap-3.5 flex-1 cursor-pointer overflow-hidden">
                            {/* Custom Checkbox visual */}
                            <div className="relative flex-shrink-0">
                              <input
                                type="checkbox"
                                checked={task.completed}
                                onChange={() => handleToggleCompleted(task.id, task.completed)}
                                className="sr-only peer"
                              />
                              <div className="w-5 h-5 bg-white border-2 border-slate-300 rounded-md peer-checked:bg-emerald-500 peer-checked:border-emerald-500 peer-hover:border-emerald-500 peer-hover:bg-emerald-50/50 transition-all flex items-center justify-center">
                                {task.completed && (
                                  <svg
                                    className="w-3.5 h-3.5 text-white stroke-[3.5]"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M5 13l4 4L19 7"
                                    />
                                  </svg>
                                )}
                              </div>
                            </div>
                            
                            <span
                              className={`text-sm font-medium text-slate-800 truncate select-none transition-all duration-150 ${
                                task.completed ? 'line-through text-slate-400' : ''
                              }`}
                            >
                              {task.text}
                            </span>
                          </label>

                          <div className="flex gap-1.5 items-center">
                            <button
                              onClick={() => startEditing(task.id, task.text)}
                              title="Edit Task"
                              aria-label="Edit task"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-amber-100/70 hover:text-amber-700 transition-all duration-150 cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteTask(task.id)}
                              title="Delete Task"
                              aria-label="Delete task"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-red-100/70 hover:text-red-500 transition-all duration-150 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        /* Editing panel mode */
                        <div className="flex items-center justify-between min-h-[52px] px-2 gap-3">
                          <input
                            type="text"
                            value={editingText}
                            onChange={(e) => setEditingText(e.target.value)}
                            onKeyDown={(e) => handleKeyDown(e, task.id)}
                            maxLength={150}
                            aria-label="Edit task text description"
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all outline-none"
                            autoFocus
                          />
                          <div className="flex gap-1.5 items-center">
                            <button
                              onClick={() => saveEditing(task.id)}
                              title="Save Changes"
                              aria-label="Save changes"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-emerald-500 hover:bg-emerald-100/80 hover:text-emerald-700 transition-all duration-150 cursor-pointer"
                            >
                              <Check className="w-4.5 h-4.5" />
                            </button>
                            <button
                              onClick={cancelEditing}
                              title="Cancel Edit"
                              aria-label="Cancel editing"
                              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-all duration-150 cursor-pointer"
                            >
                              <X className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Footer counts */}
          <footer className="mt-7 pt-5 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500 font-medium">
            <div>
              Remaining items: <span className="font-bold text-slate-900 text-sm ml-1">{pendingCount}</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
