/* =========================================================
   STATE
   Tasks live in one flat array of objects. Each task knows
   its own status (column) and we re-render columns from it.
   ========================================================= */
const STORAGE_KEY = 'kanban-tasks-v1';

let tasks = loadTasks();

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try { return JSON.parse(saved); } catch { /* fall through to defaults */ }
  }
  return [
    { id: cryptoId(), title: 'Sketch homepage wireframe', desc: 'Rough layout for hero + nav', priority: 'medium', status: 'todo' },
    { id: cryptoId(), title: 'Set up project repo', desc: '', priority: 'low', status: 'todo' },
    { id: cryptoId(), title: 'Build task card component', desc: 'Reusable card with drag handle', priority: 'high', status: 'progress' },
    { id: cryptoId(), title: 'Write API contract', desc: 'Define endpoints for tasks', priority: 'medium', status: 'review' },
    { id: cryptoId(), title: 'Project kickoff', desc: 'Align on scope with the team', priority: 'low', status: 'done' }
  ];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function cryptoId() {
  return 'id-' + Math.random().toString(36).slice(2, 10);
}

const STATUSES = ['todo', 'progress', 'review', 'done'];

/* ---------- DOM references ---------- */
const board = document.getElementById('board');
const addTaskBtn = document.getElementById('add-task-btn');
const modalOverlay = document.getElementById('modal-overlay');
const modalCancel = document.getElementById('modal-cancel');
const taskForm = document.getElementById('task-form');
const titleInput = document.getElementById('task-title');
const descInput = document.getElementById('task-desc');
const priorityInput = document.getElementById('task-priority');

let draggedTaskId = null;

/* =========================================================
   RENDER
   ========================================================= */
function renderBoard() {
  STATUSES.forEach(status => {
    const list = document.getElementById(`list-${status}`);
    const countEl = document.getElementById(`count-${status}`);
    const columnTasks = tasks.filter(t => t.status === status);

    countEl.textContent = columnTasks.length;
    list.innerHTML = '';

    if (columnTasks.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'list-empty';
      empty.textContent = 'No tasks';
      list.appendChild(empty);
      return;
    }

    columnTasks.forEach(task => list.appendChild(renderCard(task)));
  });
}

function renderCard(task) {
  const card = document.createElement('div');
  card.className = 'task-card';
  card.draggable = true;
  card.dataset.id = task.id;

  card.innerHTML = `
    <div class="task-title-row">
      <span class="task-title">${escapeHtml(task.title)}</span>
      <button class="delete-btn" data-id="${task.id}" aria-label="Delete task">&times;</button>
    </div>
    ${task.desc ? `<p class="task-desc">${escapeHtml(task.desc)}</p>` : ''}
    <div class="task-footer">
      <span class="priority-tag priority-${task.priority}">${task.priority}</span>
    </div>
  `;

  card.addEventListener('dragstart', onDragStart);
  card.addEventListener('dragend', onDragEnd);

  return card;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* =========================================================
   DRAG AND DROP
   ========================================================= */
function onDragStart(e) {
  draggedTaskId = e.currentTarget.dataset.id;
  e.currentTarget.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  // Some browsers require data to be set for drag to work
  e.dataTransfer.setData('text/plain', draggedTaskId);
}

function onDragEnd(e) {
  e.currentTarget.classList.remove('dragging');
  clearDropIndicators();
  draggedTaskId = null;
}

function clearDropIndicators() {
  document.querySelectorAll('.drop-target-above, .drop-target-below')
    .forEach(el => el.classList.remove('drop-target-above', 'drop-target-below'));
  document.querySelectorAll('.task-list.drag-over')
    .forEach(el => el.classList.remove('drag-over'));
}

function getDragAfterElement(list, y) {
  const cards = [...list.querySelectorAll('.task-card:not(.dragging)')];

  return cards.reduce((closest, card) => {
    const box = card.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset, element: card };
    }
    return closest;
  }, { offset: Number.NEGATIVE_INFINITY, element: null }).element;
}

function setupDropZones() {
  document.querySelectorAll('.task-list').forEach(list => {
    list.addEventListener('dragover', (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';

      clearDropIndicators();
      list.classList.add('drag-over');

      const afterElement = getDragAfterElement(list, e.clientY);
      if (afterElement) {
        afterElement.classList.add('drop-target-above');
      } else {
        const lastCard = list.querySelector('.task-card:not(.dragging):last-child');
        if (lastCard) lastCard.classList.add('drop-target-below');
      }
    });

    list.addEventListener('dragleave', (e) => {
      if (e.target === list) list.classList.remove('drag-over');
    });

    list.addEventListener('drop', (e) => {
      e.preventDefault();
      if (!draggedTaskId) return;

      const newStatus = list.dataset.status;
      const afterElement = getDragAfterElement(list, e.clientY);

      moveTask(draggedTaskId, newStatus, afterElement ? afterElement.dataset.id : null);
      clearDropIndicators();
    });
  });
}

function moveTask(taskId, newStatus, beforeTaskId) {
  const taskIndex = tasks.findIndex(t => t.id === taskId);
  if (taskIndex === -1) return;

  const [task] = tasks.splice(taskIndex, 1);
  task.status = newStatus;

  if (beforeTaskId) {
    const beforeIndex = tasks.findIndex(t => t.id === beforeTaskId);
    tasks.splice(beforeIndex, 0, task);
  } else {
    tasks.push(task);
  }

  saveTasks();
  renderBoard();
}

/* =========================================================
   DELETE
   ========================================================= */
board.addEventListener('click', (e) => {
  const btn = e.target.closest('.delete-btn');
  if (!btn) return;
  tasks = tasks.filter(t => t.id !== btn.dataset.id);
  saveTasks();
  renderBoard();
});

/* =========================================================
   ADD TASK MODAL
   ========================================================= */
function openModal() {
  modalOverlay.classList.add('open');
  titleInput.focus();
}

function closeModal() {
  modalOverlay.classList.remove('open');
  taskForm.reset();
}

addTaskBtn.addEventListener('click', openModal);
modalCancel.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;

  tasks.unshift({
    id: cryptoId(),
    title,
    desc: descInput.value.trim(),
    priority: priorityInput.value,
    status: 'todo'
  });

  saveTasks();
  renderBoard();
  closeModal();
});

/* =========================================================
   INIT
   ========================================================= */
setupDropZones();
renderBoard();