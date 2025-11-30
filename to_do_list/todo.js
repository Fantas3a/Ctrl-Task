// todo.js - javascript para a funcionalidade da lista de tarefas com localStorage e drag-and-drop

// chave para localStorage
const STORAGE_KEY = 'todoTasks';

// carregar tarefas do localStorage
function loadTasks() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

// salvar tarefas no localStorage
function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function deleteTask(index) {
    tasks.splice(index, 1); // remove a tarefa pelo índice
    saveTasks();
    renderTasks();
}

function editTask(index) {
    const taskItem = document.querySelector(`.task-item[data-index="${index}"]`);
    const textElement = taskItem.querySelector(".task-text");

    // cria input
    const input = document.createElement("input");
    input.type = "text";
    input.value = textElement.textContent;
    input.className = "task-input-edit";

    // substitui o <p> pelo input
    textElement.replaceWith(input);
    input.focus();

    // salvar edição
    function saveEdit() {
        const newText = input.value.trim() || "(sem nome)";
        tasks[index].text = newText;
        saveTasks();
        renderTasks();
    }

    // salva ao sair do campo
    input.addEventListener("blur", saveEdit);

    // salva ao apertar enter
    input.addEventListener("keypress", e => {
        if (e.key === "Enter") saveEdit();
    });
}

// salva o nome da lista
function saveListName(name) {
    localStorage.setItem('listName', name);
}

// carrega o nome salvo da lista
function loadListName() {
    return localStorage.getItem('listName') || "Nome da lista";
}

// botão para direcionar a tela inicial
document.getElementById('menu-btn').addEventListener('click', () => {
    window.location.href = "tela_inicial.html";
});

const botao = document.getElementById('btnLista');

// carrega o nome salvo ao iniciar a página
botao.textContent = loadListName();

botao.addEventListener('click', () => {
    const textoAtual = botao.textContent;

    const input = document.createElement('input');
    input.type = 'text';
    input.value = textoAtual;
    input.style.width = botao.offsetWidth + "px";

    botao.replaceWith(input);
    input.focus();

    function confirmar() {
        const novoTexto = input.value.trim() || "Nome da lista";

        // salva no localStorage
        saveListName(novoTexto);

        botao.textContent = novoTexto;
        input.replaceWith(botao);
    }

    input.addEventListener('keypress', (e) => {
        if (e.key === "Enter") confirmar();
    });

    input.addEventListener('blur', confirmar);
});

// array com as tarefas
let tasks = loadTasks();

// seletores
const searchInput = document.querySelector('.search-input');
const columns = document.querySelectorAll('.column');
const taskField = document.querySelector('.task-field');

// renderizar tarefas nas colunas
function renderTasks(filteredTasks = tasks) {
    // limpar as colunas
    columns.forEach(column => {
        column.querySelectorAll('.task-item').forEach(task => task.remove());
    });

    // adicionar cada tarefa na coluna correspondente
    filteredTasks.forEach((task, index) => {
        const column = document.querySelector(`.column[data-status="${task.status}"]`);
        if (!column) return;

        const taskElement = document.createElement('div');
        taskElement.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskElement.draggable = true;
        taskElement.dataset.index = index;

        taskElement.innerHTML = `
            <p class="task-text" data-index="${index}">${task.text}</p>

            <div class="task-actions">
                <button class="edit-btn" data-index="${index}">✏️</button>
                <button class="delete-btn" data-index="${index}">🗑️</button>
            </div>
        `;
        column.appendChild(taskElement);
    });

    // recolocar o campo "Adicionar tarefa" na coluna todo
    const todoColumn = document.querySelector('.column[data-status="todo"]');
    const title = todoColumn.querySelector('h3');

    // coloca o "Adicionar tarefa" logo após o <h3>
    todoColumn.insertBefore(taskField, title.nextSibling);
}

// adicionar tarefa
function addTask(text) {
    if (text.trim()) {
        tasks.push({
            text,
            status: 'todo',
            completed: false
        });
        saveTasks();
        renderTasks();
    }
}

// clique no campo de adicionar tarefa
taskField.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'Digite a tarefa...';
    input.className = 'task-input';

    taskField.innerHTML = '';
    taskField.appendChild(input);
    input.focus();

    input.addEventListener('keypress', e => {
        if (e.key === 'Enter') {
            addTask(input.value);
            taskField.innerHTML = '<p>Adicionar uma tarefa</p>';
        }
    });

    input.addEventListener('blur', () => {
        taskField.innerHTML = '<p>Adicionar uma tarefa</p>';
    });
});

document.addEventListener("click", (e) => {

    // deletar
    if (e.target.classList.contains("delete-btn")) {
        deleteTask(e.target.dataset.index);
        return;
    }

    // editar
    if (e.target.classList.contains("edit-btn")) {
        editTask(e.target.dataset.index);
        return;
    }
});

// drag-and-drop
let draggedTaskIndex = null;

document.addEventListener('dragstart', e => {
    if (e.target.classList.contains('task-item')) {
        draggedTaskIndex = e.target.dataset.index;
        e.target.classList.add('dragging');
    }
});

document.addEventListener('dragend', e => {
    if (e.target.classList.contains('task-item')) {
        e.target.classList.remove('dragging');
    }
});

// permitir soltar nas colunas
columns.forEach(column => {
    column.addEventListener('dragover', e => {
        e.preventDefault();
        column.classList.add('drag-over');
    });

    column.addEventListener('dragleave', () => {
        column.classList.remove('drag-over');
    });

    column.addEventListener('drop', () => {
        column.classList.remove('drag-over');
        if (draggedTaskIndex !== null) {
            tasks[draggedTaskIndex].status = column.dataset.status;

            // se foi para concluídas, marcar como concluída visualmente
            if (column.dataset.status === "done") {
                tasks[draggedTaskIndex].completed = true;
            } else {
                tasks[draggedTaskIndex].completed = false;
            }

            saveTasks();
            renderTasks();
            draggedTaskIndex = null;
        }
    });
});

// inicializar
renderTasks();
