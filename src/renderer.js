const STORAGE_KEY = 'desktop-task-sticker.tasks';

const taskListEl = document.getElementById('taskList');
const formEl = document.getElementById('taskForm');
const inputEl = document.getElementById('taskInput');
const dropZoneEl = document.getElementById('dropZone');

let tasks = loadTasks();
renderTasks();

formEl.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = inputEl.value.trim();
  if (!title) return;

  createTask({ title, note: 'Ročno dodano opravilo' });
  inputEl.value = '';
});

['dragenter', 'dragover'].forEach((evtName) => {
  dropZoneEl.addEventListener(evtName, (event) => {
    event.preventDefault();
    dropZoneEl.classList.add('drag-over');
  });
});

['dragleave', 'dragend', 'drop'].forEach((evtName) => {
  dropZoneEl.addEventListener(evtName, () => {
    dropZoneEl.classList.remove('drag-over');
  });
});

dropZoneEl.addEventListener('drop', async (event) => {
  event.preventDefault();
  const mailTask = await parseDropToTask(event.dataTransfer);

  if (!mailTask) {
    createTask({ title: 'Novo opravilo iz e-maila', note: 'Ni bilo mogoče izluščiti podrobnosti' });
    return;
  }

  createTask(mailTask);
});

function parseDropToTask(dataTransfer) {
  return new Promise((resolve) => {
    const text = dataTransfer.getData('text/plain') || dataTransfer.getData('text') || '';

    if (text && text.trim()) {
      resolve(taskFromText(text));
      return;
    }

    const files = Array.from(dataTransfer.files || []);
    if (!files.length) {
      resolve(null);
      return;
    }

    const first = files[0];
    const reader = new FileReader();
    reader.onload = () => {
      const fileText = typeof reader.result === 'string' ? reader.result : '';
      const fallbackFromName = first.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      const parsed = fileText ? taskFromText(fileText) : null;
      resolve(parsed || { title: fallbackFromName || 'Outlook opravilo', note: 'Ustvarjeno iz pripete datoteke' });
    };
    reader.onerror = () => {
      const fallbackFromName = first.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      resolve({ title: fallbackFromName || 'Outlook opravilo', note: 'Ustvarjeno iz pripete datoteke' });
    };
    reader.readAsText(first);
  });
}

function taskFromText(raw) {
  const normalized = raw.replace(/\r/g, '');
  const lines = normalized.split('\n').map((line) => line.trim()).filter(Boolean);

  const subjectLine = lines.find((line) => /^subject\s*:/i.test(line));
  const title = (subjectLine ? subjectLine.replace(/^subject\s*:/i, '').trim() : lines[0]) || 'Outlook opravilo';
  const note = lines.slice(1, 5).join(' • ').slice(0, 170) || 'Ustvarjeno iz Outlook e-pošte';

  return { title: title.slice(0, 120), note };
}

function createTask({ title, note }) {
  tasks.unshift({
    id: crypto.randomUUID(),
    title,
    note: note || '',
    done: false,
    createdAt: new Date().toISOString()
  });
  persist();
  renderTasks();
}

function toggleDone(id) {
  tasks = tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task));
  persist();
  renderTasks();
}

function removeTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  persist();
  renderTasks();
}

function renderTasks() {
  taskListEl.innerHTML = '';

  if (!tasks.length) {
    const empty = document.createElement('li');
    empty.className = 'task';
    empty.innerHTML = '<p class="task-title">Ni opravil. Povleci mail ali dodaj ročno.</p>';
    taskListEl.appendChild(empty);
    return;
  }

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task ${task.done ? 'done' : ''}`;

    const content = document.createElement('div');
    content.innerHTML = `
      <p class="task-title"></p>
      <p class="task-note"></p>
    `;

    content.querySelector('.task-title').textContent = task.title;
    content.querySelector('.task-note').textContent = task.note;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const doneBtn = document.createElement('button');
    doneBtn.className = 'btn-done';
    doneBtn.textContent = task.done ? 'Razveljavi' : 'Končano';
    doneBtn.addEventListener('click', () => toggleDone(task.id));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-del';
    delBtn.textContent = 'Izbriši';
    delBtn.addEventListener('click', () => removeTask(task.id));

    actions.append(doneBtn, delBtn);
    li.append(content, actions);
    taskListEl.appendChild(li);
  });
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
