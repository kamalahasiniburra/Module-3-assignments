const STORAGE_KEY = 'myTodos';
const todoListContainer = document.getElementById('todo-list-container');
const noTodosMessage = document.getElementById('no-todos');

async function fetchAndStoreTodos() {
    try {
        const url = 'https://jsonplaceholder.typicode.com/todos';
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const todos = await response.json();
        const first20Todos = todos.slice(0, 20);
        const initialTodos = first20Todos.map(todo => ({
            id: todo.id,
            title: todo.title,
            completed: todo.completed
        }));
        storeTodos(initialTodos);
    } catch (error) {
        console.error('Error fetching or storing todos:', error);
    }
}

function storeTodos(todos) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function retrieveTodos() {
    const todosJson = localStorage.getItem(STORAGE_KEY);
    return todosJson ? JSON.parse(todosJson) : [];
}

function renderTodos() {
    const todos = retrieveTodos();
    todoListContainer.innerHTML = '';

    if (todos.length === 0) {
        noTodosMessage.classList.remove('hidden');
        return;
    }

    noTodosMessage.classList.add('hidden');

    todos.forEach(todo => {
        const listItem = document.createElement('div');
        listItem.classList.add('todo-item');
        if (todo.completed) {
            listItem.classList.add('completed');
        }
        listItem.dataset.id = todo.id;

        listItem.innerHTML = `
            <div class="todo-content">
                <input type="checkbox" class="toggle-checkbox" ${todo.completed ? 'checked' : ''} data-id="${todo.id}">
                <span class="todo-title">${todo.title}</span>
            </div>
            <div>
                <button class="toggle-btn" data-id="${todo.id}">
                    ${todo.completed ? 'Mark Incomplete' : 'Mark Complete'}
                </button>
                <button class="delete-btn" data-id="${todo.id}">Delete</button>
            </div>
        `;

        todoListContainer.appendChild(listItem);
    });
}

function deleteTodo(todoId) {
    let todos = retrieveTodos();
    const updatedTodos = todos.filter(todo => todo.id !== todoId);
    storeTodos(updatedTodos);
    renderTodos();
}

function toggleTodoStatus(todoId) {
    let todos = retrieveTodos();
    const updatedTodos = todos.map(todo => {
        if (todo.id === todoId) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    storeTodos(updatedTodos);
    renderTodos();
}

todoListContainer.addEventListener('click', (event) => {
    const target = event.target;
    const todoId = parseInt(target.dataset.id);

    if (target.classList.contains('delete-btn') && todoId) {
        deleteTodo(todoId);
    }
    
    if (target.classList.contains('toggle-btn') && todoId) {
        toggleTodoStatus(todoId);
    }

    if (target.classList.contains('toggle-checkbox') && todoId) {
        toggleTodoStatus(todoId);
    }
});


async function init() {
    const storedTodos = retrieveTodos();

    if (storedTodos.length === 0) {
        await fetchAndStoreTodos();
    }
    
    renderTodos();
}

init();