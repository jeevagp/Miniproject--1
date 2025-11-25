class TaskManager {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentTaskId = null;
        this.init();
    }

    init() {
        this.loadTasks();
        this.setupEventListeners();
        this.updateStats();
    }

    // Load tasks from localStorage
    loadTasks() {
        if (this.tasks.length === 0) {
            this.tasks = [
                {
                    id: '1',
                    title: 'Design new landing page',
                    description: 'Create wireframes and mockups.',
                    status: 'todo',
                    priority: 'high',
                    dueDate: '2025-10-28'
                },
                {
                    id: '2',
                    title: 'Review pull requests',
                    description: 'Check code quality.',
                    status: 'todo',
                    priority: 'medium',
                    dueDate: new Date().toISOString().split('T')[0]
                },
                {
                    id: '3',
                    title: 'Implement user authentication',
                    description: 'Set up JWT tokens.',
                    status: 'doing',
                    priority: 'high',
                    dueDate: '2025-10-31'
                },
                {
                    id: '4',
                    title: 'Fix mobile navigation bug',
                    description: 'Hamburger menu not closing.',
                    status: 'done',
                    priority: 'high',
                    dueDate: '2025-10-25'
                }
            ];
            this.saveTasks();
        }
        
        this.renderKanbanBoard();
        this.renderListView();
        this.renderCalendar();
    }

    
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        this.updateStats();
    }

    // Setup event listeners
    setupEventListeners() {
       
        document.querySelectorAll('.add-task-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const status = e.target.closest('.column').getAttribute('data-status');
                this.openTaskModal(null, status);
            });
        });

      
        const modal = document.getElementById('task-modal');
        const closeBtn = document.querySelector('.close');
        const cancelBtn = document.getElementById('cancel-task');

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }

        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.style.display = 'none';
            }
        });

       
        const taskForm = document.getElementById('task-form');
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveTask();
            });
        }

    
        const filterButtons = document.querySelectorAll('.filter-btn');
        if (filterButtons.length > 0) {
            filterButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    filterButtons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    const status = btn.getAttribute('data-status');
                    this.filterListView(status);
                });
            });
        }

        // Calendar navigation
        const prevBtn = document.querySelector('.prev-month');
        const nextBtn = document.querySelector('.next-month');
        
        if (prevBtn && nextBtn) {
            prevBtn.addEventListener('click', () => {
                this.currentDate.setMonth(this.currentDate.getMonth() - 1);
                this.renderCalendar();
            });

            nextBtn.addEventListener('click', () => {
                this.currentDate.setMonth(this.currentDate.getMonth() + 1);
                this.renderCalendar();
            });
        }
    }

    // Open task modal for creating/editing tasks
    openTaskModal(task = null, status = 'todo') {
        const modal = document.getElementById('task-modal');
        const form = document.getElementById('task-form');
        const titleInput = document.getElementById('task-title');
        const descInput = document.getElementById('task-description');
        const priorityInput = document.getElementById('task-priority');
        const dueInput = document.getElementById('task-due');
        const statusInput = document.getElementById('task-status');
        const idInput = document.getElementById('task-id');
        const modalTitle = document.querySelector('.modal-header h2');

        if (task) {
            modalTitle.textContent = 'Edit Task';
            titleInput.value = task.title;
            descInput.value = task.description || '';
            priorityInput.value = task.priority;
            dueInput.value = task.dueDate || '';
            statusInput.value = task.status;
            idInput.value = task.id;
        } else {
            modalTitle.textContent = 'Add New Task';
            form.reset();
            statusInput.value = status;
            idInput.value = '';
        }

        modal.style.display = 'block';
    }

 
    saveTask() {
        const form = document.getElementById('task-form');
        const title = document.getElementById('task-title').value;
        const description = document.getElementById('task-description').value;
        const priority = document.getElementById('task-priority').value;
        const dueDate = document.getElementById('task-due').value;
        const status = document.getElementById('task-status').value;
        const id = document.getElementById('task-id').value;

        if (!title.trim()) {
            alert('Task title is required');
            return;
        }

        if (id) {
            
            const taskIndex = this.tasks.findIndex(task => task.id === id);
            if (taskIndex !== -1) {
                this.tasks[taskIndex] = {
                    ...this.tasks[taskIndex],
                    title,
                    description,
                    priority,
                    dueDate,
                    status
                };
            }
        } else {
          
            const newTask = {
                id: Date.now().toString(),
                title,
                description,
                status,
                priority,
                dueDate,
                createdAt: new Date().toISOString()
            };
            this.tasks.push(newTask);
        }

        this.saveTasks();
        document.getElementById('task-modal').style.display = 'none';
    }

   
    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(task => task.id !== taskId);
            this.saveTasks();
        }
    }

    
    updateTaskStatus(taskId, newStatus) {
        const taskIndex = this.tasks.findIndex(task => task.id === taskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex].status = newStatus;
            this.saveTasks();
        }
    }

   
    renderKanbanBoard() {
        const columns = document.querySelectorAll('.column');
        
        columns.forEach(column => {
            const status = column.getAttribute('data-status');
            const taskList = column.querySelector('.task-list');
            const taskCount = column.querySelector('.task-count');
            
            if (taskList) {
                taskList.innerHTML = '';
                
                const statusTasks = this.tasks.filter(task => task.status === status);
                
                statusTasks.forEach(task => {
                    const taskElement = this.createTaskElement(task);
                    taskList.appendChild(taskElement);
                });
                
                if (taskCount) {
                    taskCount.textContent = statusTasks.length;
                }
            }
        });
    }

    // Create task element for Kanban board
    createTaskElement(task) {
        const taskDiv = document.createElement('div');
        taskDiv.className = `task-card ${task.status}`;
        taskDiv.setAttribute('draggable', 'true');
        taskDiv.setAttribute('data-task-id', task.id);
        
        const dueDate = task.dueDate ? new Date(task.dueDate) : null;
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        let dueText = '';
        if (dueDate) {
            if (dueDate.toDateString() === today.toDateString()) {
                dueText = 'Today';
            } else if (dueDate.toDateString() === tomorrow.toDateString()) {
                dueText = 'Tomorrow';
            } else {
                dueText = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            }
        }
        
        taskDiv.innerHTML = `
            <div class="task-actions">
                <button class="task-action-btn edit-task" title="Edit"><i class="fas fa-edit"></i></button>
                <button class="task-action-btn delete-task" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
            <div class="task-title">${task.title}</div>
            <div class="task-desc">${task.description || ''}</div>
            <div class="task-meta">
                <span class="priority priority-${task.priority}">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span>
                ${dueText ? `<span>${dueText}</span>` : ''}
            </div>
        `;
        
       
        const editBtn = taskDiv.querySelector('.edit-task');
        const deleteBtn = taskDiv.querySelector('.delete-task');
        
        editBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.openTaskModal(task);
        });
        
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.deleteTask(task.id);
        });
        
        // Drag and drop functionality
        taskDiv.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', task.id);
        });
        
        return taskDiv;
    }

  
    renderListView() {
        const tableBody = document.getElementById('task-table-body');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        
        this.tasks.forEach(task => {
            const row = document.createElement('tr');
            row.setAttribute('data-status', task.status);
            
            const dueDate = task.dueDate ? new Date(task.dueDate) : null;
            const today = new Date();
            const tomorrow = new Date(today);
            tomorrow.setDate(tomorrow.getDate() + 1);
            
            let dueText = '';
            if (dueDate) {
                if (dueDate.toDateString() === today.toDateString()) {
                    dueText = 'Today';
                } else if (dueDate.toDateString() === tomorrow.toDateString()) {
                    dueText = 'Tomorrow';
                } else {
                    dueText = dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                }
            }
            
            let statusIcon = '';
            let statusColor = '';
            
            switch(task.status) {
                case 'todo':
                    statusIcon = '<i class="fas fa-circle" style="color:#a0aec0;"></i> To Do';
                    break;
                case 'doing':
                    statusIcon = '<i class="fas fa-circle" style="color:#fbbf24;"></i> Doing';
                    break;
                case 'done':
                    statusIcon = '<i class="fas fa-circle" style="color:#48bb78;"></i> Done';
                    break;
            }
            
            row.innerHTML = `
                <td data-label="Task">${task.title}</td>
                <td data-label="Description">${task.description || ''}</td>
                <td data-label="Status">${statusIcon}</td>
                <td data-label="Priority"><span class="priority priority-${task.priority}">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}</span></td>
                <td data-label="Due">${dueText}</td>
                <td data-label="Actions">
                    <button class="task-action-btn edit-task" title="Edit"><i class="fas fa-edit"></i></button>
                    <button class="task-action-btn delete-task" title="Delete"><i class="fas fa-trash"></i></button>
                </td>
            `;
            
          
            const editBtn = row.querySelector('.edit-task');
            const deleteBtn = row.querySelector('.delete-task');
            
            editBtn.addEventListener('click', () => {
                this.openTaskModal(task);
            });
            
            deleteBtn.addEventListener('click', () => {
                this.deleteTask(task.id);
            });
            
            tableBody.appendChild(row);
        });
    }

    // Filter list view by status
    filterListView(status) {
        const rows = document.querySelectorAll('tbody tr');
        
        rows.forEach(row => {
            if (status === 'all') {
                row.style.display = '';
            } else {
                row.style.display = row.getAttribute('data-status') === status ? '' : 'none';
            }
        });
    }

    // Render calendar view
    renderCalendar() {
        const calendarGrid = document.getElementById('calendar-grid');
        const monthYearDisplay = document.querySelector('.month-year');
        
        if (!calendarGrid || !monthYearDisplay) return;
        
        
        if (!this.currentDate) {
            this.currentDate = new Date();
        }
        
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"
        ];
        
        monthYearDisplay.textContent = `${months[month]} ${year}`;
        
        calendarGrid.innerHTML = `
            <div class="day-name">Sun</div><div class="day-name">Mon</div><div class="day-name">Tue</div>
            <div class="day-name">Wed</div><div class="day-name">Thu</div><div class="day-name">Fri</div>
            <div class="day-name">Sat</div>
        `;
        
        const firstDay = new Date(year, month, 1).getDay();
        const lastDate = new Date(year, month + 1, 0).getDate();
        const prevLastDate = new Date(year, month, 0).getDate();
        
     
        for (let i = firstDay; i > 0; i--) {
            calendarGrid.innerHTML += `<div class="day other-month">${prevLastDate - i + 1}</div>`;
        }
        
      
        for (let i = 1; i <= lastDate; i++) {
            const dayDate = new Date(year, month, i);
            const isToday = 
                i === new Date().getDate() &&
                month === new Date().getMonth() &&
                year === new Date().getFullYear();
            
            // Find tasks for this day
            const dayTasks = this.tasks.filter(task => {
                if (!task.dueDate) return false;
                const taskDate = new Date(task.dueDate);
                return (
                    taskDate.getDate() === i &&
                    taskDate.getMonth() === month &&
                    taskDate.getFullYear() === year
                );
            });
            
            let dayContent = `<div class="day-number">${i}</div>`;
            
            if (dayTasks.length > 0) {
                dayContent += '<div class="day-tasks">';
                dayTasks.forEach(task => {
                    const priorityClass = `task-${task.priority}`;
                    dayContent += `<div class="task-dot ${priorityClass}" title="${task.title}"></div>`;
                });
                dayContent += '</div>';
            }
            
            if (isToday) {
                calendarGrid.innerHTML += `<div class="day today">${dayContent}</div>`;
            } else {
                calendarGrid.innerHTML += `<div class="day">${dayContent}</div>`;
            }
        }
        
       
        const remainingCells = 42 - (firstDay + lastDate);
        for (let i = 1; i <= remainingCells; i++) {
            calendarGrid.innerHTML += `<div class="day other-month">${i}</div>`;
        }
    }

    
    updateStats() {
        const totalTasks = document.getElementById('total-tasks');
        const todoTasks = document.getElementById('todo-tasks');
        const doingTasks = document.getElementById('doing-tasks');
        const doneTasks = document.getElementById('done-tasks');
        
        if (totalTasks) totalTasks.textContent = this.tasks.length;
        if (todoTasks) todoTasks.textContent = this.tasks.filter(task => task.status === 'todo').length;
        if (doingTasks) doingTasks.textContent = this.tasks.filter(task => task.status === 'doing').length;
        if (doneTasks) doneTasks.textContent = this.tasks.filter(task => task.status === 'done').length;
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const taskManager = new TaskManager();
    
 
    const columns = document.querySelectorAll('.column');
    
    columns.forEach(column => {
        column.addEventListener('dragover', (e) => {
            e.preventDefault();
        });
        
        column.addEventListener('drop', (e) => {
            e.preventDefault();
            const taskId = e.dataTransfer.getData('text/plain');
            const newStatus = column.getAttribute('data-status');
            taskManager.updateTaskStatus(taskId, newStatus);
        });
    });
    
    console.log("Taskly App Loaded Successfully!");
});