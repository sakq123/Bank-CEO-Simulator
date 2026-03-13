(() => {
  const STORAGE_KEY = 'todo-app-items';

  // State
  let todos = load();
  let filter = 'all';

  // DOM refs
  const input = document.getElementById('todo-input');
  const addBtn = document.getElementById('add-btn');
  const list = document.getElementById('todo-list');
  const itemsLeft = document.getElementById('items-left');
  const clearCompletedBtn = document.getElementById('clear-completed');
  const filterBtns = document.querySelectorAll('.filter-btn');

  // --- Persistence ---
  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  // --- Helpers ---
  function createId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2);
  }

  function filteredTodos() {
    if (filter === 'active') return todos.filter(t => !t.completed);
    if (filter === 'completed') return todos.filter(t => t.completed);
    return todos;
  }

  // --- Render ---
  function render() {
    const visible = filteredTodos();
    list.innerHTML = '';

    if (visible.length === 0) {
      const li = document.createElement('li');
      li.className = 'empty-state';
      li.textContent = filter === 'all'
        ? 'No tasks yet. Add one above!'
        : filter === 'active'
        ? 'No active tasks.'
        : 'No completed tasks.';
      list.appendChild(li);
    } else {
      visible.forEach(todo => list.appendChild(createItem(todo)));
    }

    const activeCount = todos.filter(t => !t.completed).length;
    itemsLeft.textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
  }

  function createItem(todo) {
    const li = document.createElement('li');
    li.className = `todo-item${todo.completed ? ' completed' : ''}`;
    li.dataset.id = todo.id;

    // Checkbox
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggle(todo.id));

    // Text span
    const span = document.createElement('span');
    span.className = 'todo-text';
    span.textContent = todo.text;

    // Actions
    const actions = document.createElement('div');
    actions.className = 'todo-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'action-btn edit-btn';
    editBtn.title = 'Edit';
    editBtn.textContent = '✏️';
    editBtn.addEventListener('click', () => startEdit(li, todo, span));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'action-btn delete-btn';
    deleteBtn.title = 'Delete';
    deleteBtn.textContent = '🗑️';
    deleteBtn.addEventListener('click', () => remove(todo.id));

    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(actions);

    return li;
  }

  // --- Editing ---
  function startEdit(li, todo, span) {
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'todo-edit-input';
    editInput.value = todo.text;
    editInput.maxLength = 200;

    li.replaceChild(editInput, span);
    editInput.focus();
    editInput.select();

    function commitEdit() {
      const newText = editInput.value.trim();
      if (newText && newText !== todo.text) {
        todo.text = newText;
        save();
      }
      render();
    }

    editInput.addEventListener('blur', commitEdit);
    editInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') editInput.blur();
      if (e.key === 'Escape') {
        editInput.value = todo.text; // revert
        editInput.blur();
      }
    });
  }

  // --- Actions ---
  function addTodo() {
    const text = input.value.trim();
    if (!text) return;
    todos.push({ id: createId(), text, completed: false });
    input.value = '';
    save();
    render();
  }

  function toggle(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
      save();
      render();
    }
  }

  function remove(id) {
    todos = todos.filter(t => t.id !== id);
    save();
    render();
  }

  function clearCompleted() {
    todos = todos.filter(t => !t.completed);
    save();
    render();
  }

  function setFilter(newFilter) {
    filter = newFilter;
    filterBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    render();
  }

  // --- Events ---
  addBtn.addEventListener('click', addTodo);

  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') addTodo();
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => setFilter(btn.dataset.filter));
  });

  // --- Init ---
  render();
})();
