// --- Configurazione
const DROPBOX_APP_KEY = "aniwwpacqpkumdd"; // 🔑 cambia con la tua App Key
const REDIRECT_URI = "https://waifu-prompt-manager.netlify.app";
const FILE_PATH = "/data.json";

let dbx, dbxAuth;

// --- STEP 1: Login
document.getElementById("loginBtn").onclick = async function () {
dbxAuth = new Dropbox.DropboxAuth({ clientId: DROPBOX_APP_KEY });
console.log("REDIRECT_URI:", REDIRECT_URI);
const authUrl = await dbxAuth.getAuthenticationUrl(REDIRECT_URI);
console.log("authUrl:", authUrl);
window.location.href = authUrl;
};

// --- STEP 2: Controllo hash dopo login
window.onload = async function () {
// Setup event delegation per i bottoni una sola volta
setupEventDelegation();

const hash = window.location.hash;
if (hash && hash.includes("access_token")) {
    const params = new URLSearchParams(hash.substring(1));
    const accessToken = params.get("access_token");
    if (accessToken) {
    dbx = new Dropbox.Dropbox({ accessToken });
    document.getElementById("loginBtn").classList.add("hidden");
    document.getElementById("app").classList.remove("hidden");
    // Rimuovi l'hash dall'URL
    window.history.replaceState({}, document.title, window.location.pathname);
    loadPrompts();
    }
}
};

// --- STEP 3: Caricamento prompt
async function loadPrompts() {
try {
    const res = await dbx.filesDownload({ path: FILE_PATH });
    const blob = res.result.fileBlob;
    const text = await blob.text();
    window.prompts = JSON.parse(text);
} catch (e) {
    // Se non esiste il file, inizializziamo vuoto
    window.prompts = [];
}
renderPrompts();
}

// --- STEP 4: Salvataggio su Dropbox
async function savePrompts() {
await dbx.filesUpload({
    path: FILE_PATH,
    contents: JSON.stringify(window.prompts, null, 2),
    mode: { ".tag": "overwrite" }
});
}

// --- STEP 5: UI Rendering
let filteredPrompts = [];

function renderPrompts(promptsToRender = window.prompts) {
const list = document.getElementById("promptList");
list.innerHTML = "";

if (promptsToRender.length === 0) {
    const isFiltered = document.getElementById('filterWaifu').value || 
                      document.getElementById('filterModel').value || 
                      document.getElementById('filterCategory').value;
    const message = isFiltered ? 
        'Nessun prompt corrisponde ai filtri selezionati. <button onclick="clearFilters()" class="text-blue-600 hover:text-blue-800 underline ml-2">Rimuovi filtri</button>' :
        'Nessun prompt trovato';
    list.innerHTML = `<div class="col-span-full text-center text-gray-500 py-8">${message}</div>`;
    return;
}

promptsToRender.forEach((p, originalIndex) => {
    const i = window.prompts.indexOf(p); // Trova l'indice originale
    const card = document.createElement("div");
    card.className = "bg-white shadow-lg rounded-xl overflow-hidden hover:shadow-xl transition-shadow duration-300 h-64 flex flex-col";
    card.onclick = () => expandCard(i);
    card.innerHTML = `
    <div class="flex h-full min-h-0">
        <!-- Immagine a sinistra -->
        <div class="w-2/5 relative bg-gradient-to-br from-purple-100 to-pink-100 flex-shrink-0">
        ${p.image ? 
            `<img src="${p.image}" class="w-full h-full object-cover" onerror="this.style.display='none';" alt="${p.name}">` : 
            '<div class="flex items-center justify-center h-full text-gray-400"><svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>'
        }
        <div class="absolute top-2 right-2">
            <span class="inline-block px-2 py-1 text-xs font-medium rounded-full ${
            p.category === 'SFW' ? 'bg-green-500 text-white' :
            p.category === 'NSFW' ? 'bg-yellow-500 text-white' :
            'bg-red-500 text-white'
            }">${p.category || 'SFW'}</span>
        </div>
        </div>
        
        <!-- Contenuto a destra -->
       <div class="w-3/5 p-3 flex flex-col justify-between min-h-0">
        <!-- Header e descrizione -->
        <div class="flex-1 min-h-0">
            <h3 class="font-bold text-base text-gray-800 mb-2 leading-tight line-clamp-2">${p.name}</h3>
            <div class="flex items-center gap-1 text-purple-600 font-medium text-sm mb-2">
              <svg class="w-3 h-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
              </svg>
              <span class="truncate">${p.waifuName}</span>
            </div>
            <p class="text-xs text-gray-600 leading-relaxed line-clamp-3 mb-3">${p.waifuDescription}</p>
        </div>
        
        <!-- Azioni (sempre in fondo) -->
        <div class="flex xl:flex-col gap-1 shrink-0">
            <button class="edit-btn flex-1 xl:w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-xs font-semibold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 py-2 xl:py-2 rounded-lg"
            data-index="${i}" title="Modifica prompt">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
            </svg>
            <span class="hidden xl:inline">Modifica</span>
            </button>
             <button class="duplicate-btn flex-1 xl:w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white text-xs font-semibold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 py-2 xl:py-2 rounded-lg"
            data-index="${i}" title="Duplica prompt">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
            </svg>
            <span class="hidden xl:inline">Duplica</span>
          </button>
            <button class="delete-btn flex-1 xl:w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white text-xs font-semibold shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 py-2 xl:py-2 rounded-lg"
            data-index="${i}" title="Elimina prompt">
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
            <span class="hidden xl:inline">Elimina</span>
            </button>
        </div>
       </div>
    </div>
    `;
    list.appendChild(card);
});

// Event listeners gestiti una volta sola con setupEventDelegation() al caricamento
}


function expandCard(i) {
  const p = window.prompts[i];
  const modal = document.getElementById("cardModal");
  const content = document.getElementById("cardContent");

  content.innerHTML = `
    <div class="flex flex-col md:flex-row h-full">
      <!-- Immagine sopra/a sinistra -->
      <div class="w-full md:w-2/5 bg-gradient-to-br from-purple-100 to-pink-100 flex-shrink-0 relative min-h-[200px] md:min-h-0">
        ${p.image ? 
          `<img src="${p.image}" class="w-full h-full object-cover" alt="${p.name}">` : 
          '<div class="flex items-center justify-center h-full text-gray-400"><svg class="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg></div>'
        }
        <button class="close-modal-btn absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded hover:bg-opacity-70 transition-all z-10">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- Contenuti -->
      <div class="w-full md:w-3/5 p-4 flex flex-col overflow-y-auto min-h-0 flex-1">
        <h2 class="font-bold text-xl text-gray-800 mb-2">${p.name}</h2>
        <div class="flex items-center gap-1 text-purple-600 font-medium text-sm mb-1">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
          </svg>
          ${p.waifuName}
        </div>
        <p class="text-sm text-gray-600 mb-3">${p.waifuDescription}</p>

        <div class="bg-green-50 border border-green-200 p-2 rounded-lg mb-2">
          <div class="flex items-center gap-1 mb-1">
            <svg class="w-3 h-3 text-green-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
            <p class="text-xs font-semibold text-green-700">Positive</p>
          </div>
          <p class="text-xs text-green-800 leading-relaxed">${p.positive}</p>
        </div>
        <div class="bg-red-50 border border-red-200 p-2 rounded-lg mb-3">
          <div class="flex items-center gap-1 mb-1">
            <svg class="w-3 h-3 text-red-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
            <p class="text-xs font-semibold text-red-700">Negative</p>
          </div>
          <p class="text-xs text-red-800 leading-relaxed">${p.negative}</p>
        </div>

        <!-- Scrollable content area -->
        <div class="flex-1 overflow-y-auto min-h-0 mb-4">
          <!-- Info tecnica -->
          <div class="bg-gray-50 border border-gray-200 p-3 rounded-lg mb-4">
            <h3 class="text-sm font-semibold text-gray-700 mb-2">Informazioni Tecniche</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path>
                </svg>
                <span><strong>Modello:</strong> ${p.model}</span>
              </div>
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4a1 1 0 011-1h4m0 0V1m0 2h2m0 0V1m0 2v2m0 0h2m0 0V4a1 1 0 011-1h4v4M4 8v8a1 1 0 001 1h4m0 0v2m0-2h2m0 0v2m0-2v-2m0 0h2m0 0v2m0-2a1 1 0 001 1h4v-4"></path>
                </svg>
                <span><strong>Dimensioni:</strong> ${p.settings.width}x${p.settings.height}</span>
              </div>
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
                </svg>
                <span><strong>Steps:</strong> ${p.settings.steps}</span>
              </div>
              <div class="flex items-center gap-2">
                <svg class="w-4 h-4 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
                <span><strong>CFG Scale:</strong> ${p.settings.cfg_scale}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bottoni azione (sempre visibili) -->
        <div class="border-t pt-3 bg-white">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button class="modal-edit-btn w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 rounded transition-colors flex items-center justify-center gap-2" data-index="${i}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
              </svg>
              <span>Modifica</span>
            </button>
            <button class="modal-duplicate-btn w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-3 rounded transition-colors flex items-center justify-center gap-2" data-index="${i}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
              </svg>
              <span>Duplica</span>
            </button>
            <button class="modal-delete-btn w-full bg-red-600 hover:bg-red-700 text-white py-2 px-3 rounded transition-colors flex items-center justify-center gap-2" data-index="${i}">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
              </svg>
              <span>Elimina</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  
  // Aggiungi event listeners specifici per il modal appena creato
  addModalEventListeners();
}

function addModalEventListeners() {
  // Event delegation per i bottoni del modal
  const modal = document.getElementById("cardModal");
  
  // Rimuovi listener precedenti per evitare duplicati
  modal.replaceWith(modal.cloneNode(true));
  const newModal = document.getElementById("cardModal");
  
  newModal.addEventListener('click', (e) => {
    const target = e.target.closest('button');
    if (!target) return;
    
    e.stopPropagation();
    
    if (target.classList.contains('close-modal-btn')) {
        closeCardModal();
    } else if (target.classList.contains('modal-edit-btn')) {
        const index = parseInt(target.dataset.index);
        closeCardModal();
        editPrompt(index);
    } else if (target.classList.contains('modal-duplicate-btn')) {
        const index = parseInt(target.dataset.index);
        closeCardModal();
        duplicatePrompt(index);
    } else if (target.classList.contains('modal-delete-btn')) {
        const index = parseInt(target.dataset.index);
        closeCardModal();
        deletePrompt(index);
    }
  });
}

function closeCardModal() {
  const modal = document.getElementById("cardModal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}


// --- Filtri
function applyFilters() {
const waifuFilter = document.getElementById('filterWaifu').value.toLowerCase();
const modelFilter = document.getElementById('filterModel').value;
const categoryFilter = document.getElementById('filterCategory').value;

if (!window.prompts || window.prompts.length === 0) {
    return;
}

filteredPrompts = window.prompts.filter(p => {
    const waifuMatch = !waifuFilter || (p.waifuName && p.waifuName.toLowerCase().includes(waifuFilter));
    const modelMatch = !modelFilter || (p.model && p.model.includes(modelFilter));
    const categoryMatch = !categoryFilter || (p.category && p.category === categoryFilter);
    
    return waifuMatch && modelMatch && categoryMatch;
});

renderPrompts(filteredPrompts);
}

function clearFilters() {
document.getElementById('filterWaifu').value = '';
document.getElementById('filterModel').value = '';
document.getElementById('filterCategory').value = '';
renderPrompts(window.prompts);
}

// --- Copia in clipboard
function copyToClipboard(text, type) {
navigator.clipboard.writeText(text).then(function() {
    // Feedback visivo
    showCopyFeedback(type);
}).catch(function(err) {
    // Fallback per browser vecchi
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
    document.execCommand('copy');
    showCopyFeedback(type);
    } catch (err) {
    alert('Errore durante la copia');
    }
    document.body.removeChild(textArea);
});
}

function showCopyFeedback(type) {
// Crea notifica temporanea
const notification = document.createElement('div');
notification.className = 'fixed top-4 right-4 bg-gray-800 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-all duration-300';
notification.innerHTML = `
    <div class="flex items-center gap-2">
    <svg class="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
    </svg>
    <span>Prompt ${type === 'positive' ? 'positivo' : 'negativo'} copiato!</span>
    </div>
`;

document.body.appendChild(notification);

// Animazione di entrata
setTimeout(() => {
    notification.style.transform = 'translateX(0)';
}, 10);

// Rimuovi dopo 3 secondi
setTimeout(() => {
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
    if (notification.parentNode) {
        document.body.removeChild(notification);
    }
    }, 300);
}, 3000);
}

function showDeleteFeedback(promptName) {
// Crea notifica di eliminazione
const notification = document.createElement('div');
notification.className = 'fixed top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg z-50 transition-all duration-300';
notification.innerHTML = `
    <div class="flex items-center gap-2">
    <svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
    </svg>
    <span>Prompt "${promptName}" eliminato!</span>
    </div>
`;

document.body.appendChild(notification);

// Animazione di entrata
setTimeout(() => {
    notification.style.transform = 'translateX(0)';
}, 10);

// Rimuovi dopo 3 secondi
setTimeout(() => {
    notification.style.opacity = '0';
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
    if (notification.parentNode) {
        document.body.removeChild(notification);
    }
    }, 300);
}, 3000);
}

// --- STEP 6: Aggiunta / Modifica
document.getElementById("saveBtn").onclick = async function () {
const name = document.getElementById("nameInput").value.trim();
const waifuName = document.getElementById("waifuNameInput").value.trim();
const waifuDescription = document.getElementById("waifuDescriptionInput").value.trim();
const positive = document.getElementById("positiveInput").value.trim();
const negative = document.getElementById("negativeInput").value.trim();
const model = document.getElementById("modelInput").value;
const image = document.getElementById("imageInput").value.trim();

const width = parseInt(document.getElementById("widthInput").value) || 512;
const height = parseInt(document.getElementById("heightInput").value) || 768;
const steps = parseInt(document.getElementById("stepsInput").value) || 20;
const cfg_scale = parseFloat(document.getElementById("cfgScaleInput").value) || 7;

if (!name || !waifuName || !positive) {
    return alert("Nome, Nome Waifu e Prompt positivo sono obbligatori");
}

const category = document.getElementById("categoryInput").value;

const promptData = {
    name,
    waifuName,
    waifuDescription,
    type: "txt2img",
    category,
    positive,
    negative,
    model,
    settings: {
    width,
    height,
    steps,
    cfg_scale,
    batch_size: 1,
    sampler_name: "Euler a"
    },
    upscale: {
    scale: 2,
    upscaler: "R-ESRGAN 4x+"
    },
    image
};

// Se siamo in modalità modifica
if (window.editingIndex !== undefined) {
    window.prompts[window.editingIndex] = promptData;
    delete window.editingIndex;
    
    // Ripristina il bottone
    const saveBtn = document.getElementById("saveBtn");
    saveBtn.innerHTML = `<svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
    </svg>
    Aggiungi Prompt`;
    saveBtn.className = "bg-green-600 text-white px-4 py-2 rounded-lg w-full";
} else {
    // Modalità aggiunta
    window.prompts.push(promptData);
}

await savePrompts();

// Se ci sono filtri attivi, riapplicali
const hasActiveFilters = document.getElementById('filterWaifu').value || 
                        document.getElementById('filterModel').value || 
                        document.getElementById('filterCategory').value;
if (hasActiveFilters) {
    applyFilters();
} else {
    renderPrompts();
}

// pulizia form
clearForm();
};

// --- Funzione per pulire il form
function clearForm() {
document.getElementById("nameInput").value = "";
document.getElementById("waifuNameInput").value = "";
document.getElementById("waifuDescriptionInput").value = "";
document.getElementById("positiveInput").value = "";
document.getElementById("negativeInput").value = "";
document.getElementById("categoryInput").value = "SFW";
document.getElementById("imageInput").value = "";
document.getElementById("widthInput").value = "512";
document.getElementById("heightInput").value = "768";
document.getElementById("stepsInput").value = "20";
document.getElementById("cfgScaleInput").value = "7";

// Reset modalità modifica
delete window.editingIndex;
const saveBtn = document.getElementById("saveBtn");
saveBtn.innerHTML = `<svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"></path>
</svg>
Aggiungi Prompt`;
saveBtn.className = "bg-green-600 text-white px-4 py-2 rounded-lg w-full";
}

// --- Modifica prompt
window.editPrompt = function(i) {
const p = window.prompts[i];

// Riempi il form con i dati del prompt selezionato
document.getElementById("nameInput").value = p.name;
document.getElementById("waifuNameInput").value = p.waifuName;
document.getElementById("waifuDescriptionInput").value = p.waifuDescription;
document.getElementById("positiveInput").value = p.positive;
document.getElementById("negativeInput").value = p.negative;
document.getElementById("modelInput").value = p.model;
document.getElementById("categoryInput").value = p.category || "SFW";
document.getElementById("imageInput").value = p.image || "";
document.getElementById("widthInput").value = p.settings.width;
document.getElementById("heightInput").value = p.settings.height;
document.getElementById("stepsInput").value = p.settings.steps;
document.getElementById("cfgScaleInput").value = p.settings.cfg_scale;

// Cambia il bottone in modalità modifica
const saveBtn = document.getElementById("saveBtn");
saveBtn.innerHTML = `<svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
</svg>
Aggiorna Prompt`;
saveBtn.className = "bg-orange-600 text-white px-4 py-2 rounded-lg w-full";

// Memorizza l'indice per l'aggiornamento
window.editingIndex = i;

// Scroll al form
document.getElementById("app").scrollIntoView({ behavior: 'smooth' });
};

// --- Elimina prompt
async function deletePrompt(i) {
const prompt = window.prompts[i];
const confirmMessage = `⚠️ ATTENZIONE!\n\nStai per eliminare definitivamente il prompt:\n"${prompt.name}" - ${prompt.waifuName}\n\nQuesta azione NON può essere annullata!\n\nSei sicuro di voler procedere?`;

if (confirm(confirmMessage)) {
    window.prompts.splice(i, 1);
    await savePrompts();
    
    // Mostra notifica di successo
    showDeleteFeedback(prompt.name);
    
    // Se ci sono filtri attivi, riapplicali
    const hasActiveFilters = document.getElementById('filterWaifu').value || 
                            document.getElementById('filterModel').value || 
                            document.getElementById('filterCategory').value;
    if (hasActiveFilters) {
    applyFilters();
    } else {
    renderPrompts();
    }
}
}

// --- Duplica prompt
async function duplicatePrompt(i) {
  const original = window.prompts[i];
  // Clona il prompt cambiando solo il nome per differenziarlo
  const clone = JSON.parse(JSON.stringify(original));
  clone.name = clone.name + " (Copy)";
  
  window.prompts.push(clone);
  await savePrompts();
  renderPrompts();
}

// --- Event Delegation Setup
function setupEventDelegation() {
console.log('Configurando event delegation...');
const promptList = document.getElementById("promptList");

if (!promptList) {
    console.log('promptList non trovato!');
    return;
}

// Event delegation per tutti i bottoni delle card
promptList.addEventListener('click', (e) => {
    e.stopPropagation();
    
    const target = e.target.closest('button');
    if (!target || !target.dataset.index) return;
    
    const index = parseInt(target.dataset.index);
    console.log(`Click su bottone con index ${index}, classe:`, target.className);
    
    if (target.classList.contains('edit-btn')) {
        editPrompt(index);
    } else if (target.classList.contains('duplicate-btn')) {
        duplicatePrompt(index);
    } else if (target.classList.contains('delete-btn')) {
        deletePrompt(index);
    }
});
}
