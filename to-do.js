// ===== VARIABLES =====
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const priority = document.getElementById("priority");
const dueDate = document.getElementById("dueDate");
const search = document.getElementById("search");

const totalTask = document.getElementById("totalTask");
const completedTask = document.getElementById("completedTask");
const pendingTask = document.getElementById("pendingTask");

const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// ===== MOTIVATIONAL QUOTES =====
const quotes = [
    "Start where you are.",
    "Small steps every day.",
    "Stay focused and never quit.",
    "Dream big. Work hard.",
    "Progress, not perfection.",
    "Discipline beats motivation."
];

document.getElementById("quote").innerText =
quotes[Math.floor(Math.random() * quotes.length)];

// ===== DATE & TIME =====
function updateTime() {
    const now = new Date();

    document.getElementById("date").innerText =
    now.toDateString();

    document.getElementById("time").innerText =
    now.toLocaleTimeString();
}

setInterval(updateTime,1000);
updateTime();

// ===== SAVE =====
function saveTasks(){
    localStorage.setItem("tasks",JSON.stringify(tasks));
}

// ===== ADD TASK =====
function addTask(){

    let text = taskInput.value.trim();

    if(text===""){
        alert("Please enter a task.");
        return;
    }

    if(tasks.some(t=>t.text.toLowerCase()==text.toLowerCase())){
        alert("Task already exists.");
        return;
    }

    tasks.push({
        text:text,
        priority:priority.value,
        due:dueDate.value,
        completed:false,
        created:Date.now()
    });

    taskInput.value="";
    dueDate.value="";

    saveTasks();
    displayTasks();
}

// ===== DISPLAY =====
function displayTasks(list=tasks){

    taskList.innerHTML="";

    list.forEach((task,index)=>{

        taskList.innerHTML+=`

<li class="${task.completed?'completed':''}">

<div class="task-info">

<h3>${task.text}</h3>

<p>
Priority :
<span class="${task.priority.toLowerCase()}">
${task.priority}
</span>

<br>

Due :
${task.due || "No Date"}

</p>

</div>

<div class="actions">

<button class="complete"
onclick="toggleTask(${index})">

<i class="fa-solid fa-check"></i>

</button>

<button class="edit"
onclick="editTask(${index})">

<i class="fa-solid fa-pen"></i>

</button>

<button class="delete"
onclick="deleteTask(${index})">

<i class="fa-solid fa-trash"></i>

</button>

</div>

</li>

`;

    });

    updateStats();
}

// ===== STATS =====
function updateStats(){

    let completed =
    tasks.filter(t=>t.completed).length;

    totalTask.innerText=tasks.length;
    completedTask.innerText=completed;
    pendingTask.innerText=tasks.length-completed;

    let percent =
    tasks.length ?
    (completed/tasks.length)*100 : 0;

    progressBar.style.width =
    percent+"%";

    progressText.innerText =
    Math.round(percent)+"% Completed";
}

// ===== BUTTON =====
addBtn.addEventListener("click",addTask);

// ===== ENTER KEY =====
taskInput.addEventListener("keypress",e=>{

    if(e.key==="Enter")
        addTask();

});

// ===== LOAD =====
displayTasks();
// ===== COMPLETE TASK =====
function toggleTask(index){
    tasks[index].completed = !tasks[index].completed;
    saveTasks();
    displayTasks();
}

// ===== DELETE TASK =====
function deleteTask(index){

    if(confirm("Delete this task?")){
        tasks.splice(index,1);
        saveTasks();
        displayTasks();
    }

}

// ===== EDIT TASK =====
function editTask(index){

    let updated = prompt("Edit Task",tasks[index].text);

    if(updated==null) return;

    updated = updated.trim();

    if(updated===""){
        alert("Task cannot be empty.");
        return;
    }

    tasks[index].text = updated;

    saveTasks();
    displayTasks();

}

// ===== SEARCH =====
search.addEventListener("keyup",()=>{

    let value = search.value.toLowerCase();

    let filtered = tasks.filter(task=>
        task.text.toLowerCase().includes(value)
    );

    displayTasks(filtered);

});

// ===== FILTER =====
document.querySelectorAll(".filter").forEach(btn=>{

    btn.addEventListener("click",()=>{

        document.querySelectorAll(".filter")
        .forEach(b=>b.classList.remove("active"));

        btn.classList.add("active");

        let type = btn.dataset.filter;

        if(type==="all"){
            displayTasks(tasks);
        }

        else if(type==="active"){
            displayTasks(tasks.filter(t=>!t.completed));
        }

        else{
            displayTasks(tasks.filter(t=>t.completed));
        }

    });

});

// ===== DARK MODE =====
const themeBtn = document.getElementById("themeBtn");

themeBtn.onclick=()=>{

    document.body.classList.toggle("dark");

};

// ===== CLEAR COMPLETED =====
document.getElementById("clearCompleted")
.addEventListener("click",()=>{

    tasks = tasks.filter(task=>!task.completed);

    saveTasks();

    displayTasks();

});

// ===== CLEAR ALL =====
document.getElementById("clearAll")
.addEventListener("click",()=>{

    if(confirm("Delete all tasks?")){

        tasks=[];

        saveTasks();

        displayTasks();

    }

});

// ===== FLOATING BUTTON =====
document.getElementById("floatingBtn")
.addEventListener("click",()=>{

    taskInput.focus();

});

// ===== FIRST LOAD =====
displayTasks();