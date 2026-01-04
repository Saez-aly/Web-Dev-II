/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// DATABASE - to fetch everything from the server //////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// This javascript file runs when the page loads all the users todos and journal entries from the backend
const loadData = async () => {
  try {
    const res = await fetch("/api/data");   /* api data, i created a folder named data and entries.json inside it            */
    const data = await res.json();             /*  entries.json store all journal entries */
    renderTodos(data.todos);
    renderJournal(data.journals);
    updateEntryCount(data.journals.length);
  } catch (err) {                                  
    console.error("Error loading data:", err);
  }
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// TODO RENDERING - Displays the task list //////////////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// Takes user input of todo objects and puts them on the screen
const renderTodos = (todos) => {
  const list = document.getElementById("todo-list");
  list.innerHTML = "";

  // EMPTY STATE - Show when no todos exist
  if (todos.length === 0) {
    list.innerHTML = `
      <div class="flex flex-col items-center justify-center py-16 opacity-20">
        <i class="fa-solid fa-list-check text-4xl mb-4"></i>
        <p class="text-sm">No tasks yet :3 </p>
      </div>
    `;
    return;
  }

  // LOOP THROUGH EACH TODO - Create HTML for each task
  todos.forEach(todo => {
    const div = document.createElement("div");
    div.className = "todo-item flex items-center gap-5 p-6 bg-white/5 rounded-3xl border border-white/5 mb-4 group transition-all hover:bg-white/[0.08]";
    
    // BUILD THE TODO CARD HTML
    div.innerHTML = `
      <button onclick="toggleTodo(${todo.id})" class="w-8 h-8 rounded-xl border-2 border-white/10 flex items-center justify-center transition-all ${todo.completed ? 'bg-indigo-500 border-indigo-500 shadow-lg shadow-indigo-500/30' : 'hover:border-white/30'}">
        ${todo.completed ? '<i class="fa-solid fa-check text-xs"></i>' : ''}
      </button>
      
      <span class="flex-1 text-lg ${todo.completed ? 'line-through text-white/20' : 'text-white/80'}">${escapeHtml(todo.text)}</span>
      
      <button onclick="deleteTodo(${todo.id})" class="delete-todo opacity-0 text-white/20 hover:text-rose-400 transition-all p-2">
        <i class="fa-solid fa-xmark text-lg"></i>
      </button>
    `;
    
    list.appendChild(div);
  });
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// JOURNAL RENDERING - Display your reflection entries //////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// Takes an array of journal entries and displays them in the main feed
const renderJournal = (entries) => {
  const feed = document.getElementById("journal-feed");
  feed.innerHTML = "";

  // EMPTY STATE - Show when no journal entries exist
  if (entries.length === 0) {
    feed.innerHTML = `
      <div class="flex flex-col items-center justify-center py-32 opacity-20">
        <i class="fa-solid fa-feather-pointed text-6xl mb-6"></i>
        <p class="text-xl">No entries...</p>
      </div>
    `;
    return;
  }

  // SORT ENTRIES - Newest entries show first
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date) - new Date(a.date));

  // LOOP THROUGH EACH ENTRY - Create a card for each journal post
  sortedEntries.forEach(entry => {
    const date = new Date(entry.date);
    const card = document.createElement("div");
    card.className = "glass-panel p-10 mb-8 group relative transition-all hover:border-white/20";
    
    // BUILD THE JOURNAL CARD HTML
    card.innerHTML = `
      <div class="flex justify-between items-center mb-8">
        <span class="text-[11px] font-bold uppercase tracking-[0.3em] text-white/30">
          ${date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} • ${date.toLocaleDateString()}
        </span>
        <button onclick="showDeleteConfirm(${entry.id})" class="opacity-0 group-hover:opacity-100 text-white/20 hover:text-rose-500 transition-all p-2">
          <i class="fa-solid fa-trash-can"></i>
        </button>
      </div>
      
      ${entry.image ? `<img src="${escapeHtml(entry.image)}" class="w-full h-80 object-cover rounded-3xl mb-8 opacity-90 shadow-2xl" onerror="this.style.display='none'">` : ''}
      
      <h3 class="text-3xl font-bold mb-4 tracking-tight">${escapeHtml(entry.title)}</h3>
      
      <p class="text-white/60 text-lg leading-relaxed font-light">${escapeHtml(entry.text)}</p>
    `;
    
    feed.appendChild(card);
  });
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// TODO ACTIONS - Add, toggle, and delete tasks /////////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// ADD NEW TODO
// Runs when you click the + button or press Enter in the todo input
const addTodo = async () => {
  const input = document.getElementById("todo-input");
  const text = input.value.trim();
  
  if (!text) return;

  try {
    await fetch("/api/todo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    });

    input.value = "";
    loadData();
  } catch (err) {
    console.error("Error adding todo:", err);
  }
};

// TOGGLE TODO COMPLETION
// Runs when you click the checkbox next to a todo
const toggleTodo = async (id) => {
  try {
    await fetch(`/api/todo/${id}`, { method: "PUT" });
    loadData();
  } catch (err) {
    console.error("Error toggling todo:", err);
  }
};

// DELETE TODO
// Runs when you click the X button on a todo
const deleteTodo = async (id) => {
  try {
    await fetch(`/api/todo/${id}`, { method: "DELETE" });
    loadData();
  } catch (err) {
    console.error("Error deleting todo:", err);
  }
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// JOURNAL ACTIONS - Save and delete entries ////////////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// SAVE NEW JOURNAL ENTRY
// Runs when you submit the "New Reflection" form
const saveEntry = async (e) => {
  e.preventDefault();

  const title = document.getElementById("e-title").value.trim();
  const text = document.getElementById("e-text").value.trim();
  const image = document.getElementById("e-image").value.trim();

  if (!title || !text) return;

  try {
    await fetch("/api/journal", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, text, image })
    });

    document.getElementById("entry-form").reset();
    closeModal();
    loadData();
  } catch (err) {
    console.error("Error saving entry:", err);
  }
};

// DELETE CONFIRMATION SYSTEM
let entryToDelete = null;

const showDeleteConfirm = (id) => {
  entryToDelete = id;
  document.getElementById("delete-confirm-modal").classList.remove("hidden");
};

const cancelDelete = () => {
  entryToDelete = null;
  document.getElementById("delete-confirm-modal").classList.add("hidden");
};

const confirmDelete = async () => {
  if (!entryToDelete) return;

  try {
    await fetch(`/api/journal/${entryToDelete}`, { method: "DELETE" });
    entryToDelete = null;
    document.getElementById("delete-confirm-modal").classList.add("hidden");
    loadData();
  } catch (err) {
    console.error("Error deleting entry:", err);
  }
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// MODAL CONTROLS - Open and close the popup form ///////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// OPEN MODAL
// Runs when you click the floating + button
const openModal = () => {
  document.getElementById("modal").classList.remove("hidden");
};

// CLOSE MODAL
// Runs when you click the X button in the modal
const closeModal = () => {
  document.getElementById("modal").classList.add("hidden");
};

// Close modal when clicking backdrop
const closeModalOnBackdrop = (event) => {
  if (event.target.id === "modal") {
    closeModal();
  }
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// ENTRY COUNTER - Update the journal entry count ///////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// Updates the entry count display next to the date
const updateEntryCount = (count) => {
  const counter = document.getElementById("entry-count");
  if (counter) {
    const entryText = count === 1 ? "entry" : "entries";
    counter.textContent = `${count} ${entryText}`;
  }
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// TIME & GREETING - Update the header dynamically //////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// Updates the date and greeting ("Good Morning", etc.) at the top of the page
const updateTime = () => {
  const now = new Date();
  
  // UPDATE DATE DISPLAY
  const dateStr = now.toLocaleDateString('en-US', { 
    weekday: 'long', 
    month: 'long', 
    day: 'numeric' 
  });
  document.getElementById('display-date').textContent = dateStr.toUpperCase();
  
  // UPDATE GREETING BASED ON TIME OF DAY
  const h = now.getHours();
  let greeting = "Good Morning";
  if (h >= 12 && h < 17) greeting = "Good Afternoon";
  if (h >= 17) greeting = "Good Evening";
  
  document.getElementById('display-greeting').textContent = greeting;
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// SECURITY - Prevent malicious code injection //////////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// Cleans user input to prevent XSS attacks (cross-site scripting)
// ALWAYS USE THIS when displaying user-generated content
const escapeHtml = (text) => {
  const map = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
};


/*///////////////////////////////////////////////////////////////////////////*/
/*//////////// INITIALIZATION - Run when page loads /////////////////////////*/
/*///////////////////////////////////////////////////////////////////////////*/

// This runs once when the page is fully loaded
document.addEventListener('DOMContentLoaded', () => {
  
  // ADD ENTER KEY SUPPORT FOR TODO INPUT
  const todoInput = document.getElementById('todo-input');
  if (todoInput) {
    todoInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        addTodo();
      }
    });
  }

  // START THE APP
  updateTime();
  setInterval(updateTime, 60000);
  loadData();
});