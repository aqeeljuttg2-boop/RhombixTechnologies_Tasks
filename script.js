/**
 * SIMPLE TO-DO LIST - MAIN CONTROLLER APPLICATION
 * Handles adding, editing, toggling, and deleting tasks
 * utilizing event delegation and persistent browser Local Storage.
 */

document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements Initial Selection
  const todoForm = document.getElementById('todo-form');
  const todoInput = document.getElementById('todo-input');
  const todoList = document.getElementById('todo-list');
  const emptyState = document.getElementById('empty-state');
  const pendingCount = document.getElementById('pending-count');

  // Application Task State
  let tasks = [];
  const STORAGE_KEY = 'simple_todo_app_tasks';

  /**
   * Safe HTML Escaping representing high-security standards (handles quotes correctly)
   */
  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  /**
   * Core persistence: Load list state from local storage
   */
  function loadTasks() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        tasks = JSON.parse(stored);
      } catch (err) {
        console.error('Failed to parse saved task list state from Local Storage:', err);
        tasks = [];
      }
    }
    render();
  }

  /**
   * Save task list state to local storage and refresh status counts
   */
  function saveAndStore() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    updateCountersOnly();
  }

  /**
   * Lightweight calculation to update counts in real-time
   */
  function updateCountersOnly() {
    const pending = tasks.filter(t => !t.completed).length;
    pendingCount.textContent = pending;
  }

  /**
   * Build/Render the dynamic task list UI in the browser DOM
   */
  function render() {
    todoList.innerHTML = '';

    if (tasks.length === 0) {
      // Show empty list state
      emptyState.style.display = 'flex';
      todoList.style.display = 'none';
    } else {
      // Hide empty list state and generate elements from state
      emptyState.style.display = 'none';
      todoList.style.display = 'flex';

      tasks.forEach(task => {
        const li = document.createElement('li');
        li.className = 'todo-item';
        li.id = `task-${task.id}`;
        li.dataset.id = task.id;
        
        if (task.completed) {
          li.classList.add('completed');
        }

        li.innerHTML = `
          <!-- Normal display panel view -->
          <div class="task-view-panel" id="view-panel-${task.id}">
            <label class="task-checkbox-wrapper" id="label-wrapper-${task.id}">
              <input 
                type="checkbox" 
                class="task-checkbox" 
                id="check-${task.id}" 
                ${task.completed ? 'checked' : ''} 
                aria-label="Toggle task completion status"
              >
              <div class="custom-checkbox" id="custom-check-${task.id}">
                <i data-lucide="check" class="checkmark-icon" id="checkmark-${task.id}"></i>
              </div>
              <span class="task-label" id="text-label-${task.id}">${escapeHtml(task.text)}</span>
            </label>
            <div class="task-actions" id="actions-${task.id}">
              <button class="btn-edit-action" id="edit-btn-${task.id}" title="Edit Task" aria-label="Edit task">
                <i data-lucide="edit-3"></i>
              </button>
              <button class="btn-delete-action" id="delete-btn-${task.id}" title="Delete Task" aria-label="Delete task">
                <i data-lucide="trash-2"></i>
              </button>
            </div>
          </div>

          <!-- Editing form mode panel -->
          <div class="task-edit-panel" id="edit-panel-${task.id}">
            <input 
              type="text" 
              class="task-edit-input" 
              id="edit-input-${task.id}" 
              value="${escapeHtml(task.text)}" 
              maxlength="150" 
              aria-label="Edit task item description"
            >
            <div class="edit-actions" id="edit-actions-${task.id}">
              <button class="btn-save-action" id="save-btn-${task.id}" title="Save Changes" aria-label="Save changes">
                <i data-lucide="check"></i>
              </button>
              <button class="btn-cancel-action" id="cancel-btn-${task.id}" title="Cancel Edit" aria-label="Cancel editing">
                <i data-lucide="x"></i>
              </button>
            </div>
          </div>
        `;
        todoList.appendChild(li);
      });
    }

    // Refresh Lucide icon elements
    if (typeof lucide !== 'undefined') {
      lucide.createIcons();
    }

    updateCountersOnly();
  }

  /**
   * Action: Add elements inside list
   */
  todoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();

    if (!text) return;

    // Create a unique numeric ID based on time
    const newTask = {
      id: Date.now(),
      text: text,
      completed: false
    };

    tasks.push(newTask);
    saveAndStore();
    
    // Clear and focus the input field with minimal input resetting
    todoInput.value = '';
    
    render();
    
    // Provide a neat visual focus feedback to notify insertion completed
    const latestItem = document.getElementById(`task-${newTask.id}`);
    if (latestItem) {
      latestItem.style.borderColor = 'var(--color-primary)';
      setTimeout(() => {
        latestItem.style.borderColor = 'var(--color-border)';
      }, 800);
    }
  });

  /**
   * Toggle completion status (efficiently update specific elements without full rerender)
   */
  todoList.addEventListener('change', (e) => {
    if (e.target.classList.contains('task-checkbox')) {
      const todoItemNode = e.target.closest('.todo-item');
      if (!todoItemNode) return;
      
      const id = parseFloat(todoItemNode.dataset.id);
      const task = tasks.find(t => t.id === id);

      if (task) {
        task.completed = e.target.checked;
        saveAndStore();
        
        if (task.completed) {
          todoItemNode.classList.add('completed');
        } else {
          todoItemNode.classList.remove('completed');
        }
      }
    }
  });

  /**
   * Event delegation interface for Click interactions (Edit, Save, Cancel, Delete)
   */
  todoList.addEventListener('click', (e) => {
    const todoItemNode = e.target.closest('.todo-item');
    if (!todoItemNode) return;

    const id = parseFloat(todoItemNode.dataset.id);

    // 1. DELETE ACTION
    if (e.target.closest('.btn-delete-action')) {
      // Add visual exit animation
      todoItemNode.style.opacity = '0';
      todoItemNode.style.transform = 'translateY(8px)';
      todoItemNode.style.transition = 'all var(--transition-normal)';

      setTimeout(() => {
        tasks = tasks.filter(t => t.id !== id);
        saveAndStore();
        render();
      }, 250); // wait for fade transition to complete
      return;
    }

    // 2. EDIT ACTION (Enter Inline editing mode)
    if (e.target.closest('.btn-edit-action')) {
      todoItemNode.classList.add('editing');
      const editInput = todoItemNode.querySelector('.task-edit-input');
      if (editInput) {
        editInput.focus();
        // Move text cursor to the very end of current value
        const val = editInput.value;
        editInput.value = '';
        editInput.value = val;
      }
      return;
    }

    // 3. CANCEL EDIT ACTION
    if (e.target.closest('.btn-cancel-action')) {
      todoItemNode.classList.remove('editing');
      const editInput = todoItemNode.querySelector('.task-edit-input');
      const task = tasks.find(t => t.id === id);
      if (editInput && task) {
        editInput.value = task.text; // Revert change
      }
      return;
    }

    // 4. SAVE EDIT ACTION
    if (e.target.closest('.btn-save-action')) {
      performSave(todoItemNode, id);
      return;
    }
  });

  /**
   * Save the modified text description
   */
  function performSave(itemNode, id) {
    const editInput = itemNode.querySelector('.task-edit-input');
    if (!editInput) return;

    const newText = editInput.value.trim();
    const task = tasks.find(t => t.id === id);

    if (newText && task) {
      task.text = newText;
      saveAndStore();
      
      // Update label instantly
      const textLabel = itemNode.querySelector('.task-label');
      if (textLabel) {
        textLabel.innerHTML = escapeHtml(newText);
      }
      
      // Exit editing mode
      itemNode.classList.remove('editing');
      
      // Provide successful edit visual feedback animation
      itemNode.style.borderColor = 'var(--color-primary)';
      setTimeout(() => {
        itemNode.style.borderColor = 'var(--color-border)';
      }, 500);
    } else if (task) {
      // Revert if empty string is entered on save
      editInput.value = task.text;
      itemNode.classList.remove('editing');
    }
  }

  /**
   * Listen to keyboards inside Edit Input (Enter to Save, Escape to Cancel)
   */
  todoList.addEventListener('keydown', (e) => {
    if (e.target.classList.contains('task-edit-input')) {
      const todoItemNode = e.target.closest('.todo-item');
      if (!todoItemNode) return;

      const id = parseFloat(todoItemNode.dataset.id);

      if (e.key === 'Enter') {
        e.preventDefault();
        performSave(todoItemNode, id);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        todoItemNode.classList.remove('editing');
        const task = tasks.find(t => t.id === id);
        if (task) {
          e.target.value = task.text; // Reset value
        }
      }
    }
  });

  // Load state and trigger standard initiation
  loadTasks();
});
