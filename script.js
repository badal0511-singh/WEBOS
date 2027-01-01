const desktop = document.getElementById("desktop");
const taskbar = document.getElementById("taskbar");
const windowArea = document.getElementById("windowArea");
const startMenu = document.getElementById("startMenu");

let windowCount = 0;
let topWindow = 10;
let files = JSON.parse(localStorage.getItem("webosFiles") || '["Documents","Pictures","Downloads"]');

function login() {
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username && password === "1234") {
        localStorage.setItem("webosUser", username);
        document.getElementById("loginScreen").style.display = "none";
        desktop.style.display = "block";
        taskbar.style.display = "flex";
        document.getElementById("loginError").textContent = "";
    } else {
        document.getElementById("loginError").textContent = "Incorrect password!";
    }
}

function logout() {
    showPower();
    desktop.style.display = "none";
    taskbar.style.display = "none";
    document.getElementById("loginScreen").style.display = "flex";
    document.getElementById("password").value = "";
    windowArea.innerHTML = "";
    windowCount = 0;
    document.getElementById("username").value = localStorage.getItem("webosUser") || "User";
}

function lockSystem() {
    showPower();
    document.getElementById("lockScreen").style.display = "flex";
    updateClock();
}

function unlock() {
    document.getElementById("lockScreen").style.display = "none";
}

function restartSystem() {
    showPower();
    windowArea.innerHTML = "";
    windowCount = 0;
    desktop.style.display = "none";
    taskbar.style.display = "none";
    document.getElementById("loginScreen").style.display = "flex";
    document.getElementById("password").value = "";
}

function updateClock() {
    const now = new Date();

    document.getElementById("clock").textContent =
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    document.getElementById("lockTime").textContent =
        now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    document.getElementById("lockDate").textContent =
        now.toDateString();
}

setInterval(updateClock, 1000);
updateClock();

function toggleStart() {
    startMenu.style.display =
        startMenu.style.display === "block" ? "none" : "block";
}

function toggleNotifications() {
    const panel = document.getElementById("notificationPanel");

    panel.style.display =
        panel.style.display === "block" ? "none" : "block";
}

function toggleQuick() {
    const panel = document.getElementById("quickPanel");

    panel.style.display =
        panel.style.display === "block" ? "none" : "block";
}

function showPower() {
    const menu = document.getElementById("powerMenu");

    menu.style.display =
        menu.style.display === "block" ? "none" : "block";
}

function toggleTheme() {
    document.body.classList.toggle("light-mode");
}

function closePanels() {
    startMenu.style.display = "none";
    document.getElementById("notificationPanel").style.display = "none";
    document.getElementById("quickPanel").style.display = "none";
    document.getElementById("powerMenu").style.display = "none";
}

function openApp(name) {
    closePanels();

    const existing = [...document.querySelectorAll(".app-window")]
        .find(w => w.dataset.app === name);

    if (existing) {
        existing.style.display = "flex";
        existing.style.zIndex = ++topWindow;
        return;
    }

    const win = document.createElement("div");
    win.className = "app-window";
    win.dataset.app = name;
    win.style.zIndex = ++topWindow;
    win.style.left = `${Math.min(180 + windowCount * 25, Math.max(10, window.innerWidth - 470))}px`;
    win.style.top = `${Math.min(90 + windowCount * 20, 150)}px`;

    windowCount++;

    let content = `<h2>Welcome to ${name}</h2><p>My WebOS Application</p>`;

    if (name === "Notepad") {
        content = `
            <h2>📝 Notepad</h2>
            <textarea id="notesArea" placeholder="Write your notes here..."></textarea>
            <button class="app-action" onclick="saveNotes(this)">Save Notes</button>
            <p class="save-status"></p>
        `;
    }

    if (name === "Files" || name === "Computer") {
        content = `
            <h2>📁 File Manager</h2>
            <button class="app-action" onclick="createFile(this)">+ New File</button>
            <div class="file-list"></div>
        `;
    }

    if (name === "Calculator") {
        content = `
            <h2>🧮 Calculator</h2>
            <input class="calc-display" readonly style="width:100%;font-size:22px">
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-top:10px">
                ${["7","8","9","/","4","5","6","*","1","2","3","-","C","0","=","+"].map(x => `<button onclick="calcPress('${x}',this)">${x}</button>`).join("")}
            </div>
        `;
    }

    if (name === "Settings") {
        content = `
            <h2>⚙️ Settings</h2>
            <h3>Personalization</h3>
            <p>Choose your desktop wallpaper color.</p>
            <input type="color" id="wallpaperColor" value="#243b68">
            <button class="app-action" onclick="changeWallpaper(this)">Apply Wallpaper</button>
            <hr style="margin:15px 0">
            <button class="app-action" onclick="toggleTheme()">Switch Light/Dark Theme</button>
            <h3 style="margin-top:15px">Account</h3>
            <p>User: ${escapeHTML(localStorage.getItem("webosUser") || "User")}</p>
        `;
    }

    if (name === "Browser") {
        content = `
            <h2>🌐 Web Browser</h2>
            <input class="web-address" placeholder="Enter website address" style="width:100%">
            <button class="app-action" onclick="visitWebsite(this)">Visit Website</button>
            <p>Websites open in a new browser tab.</p>
        `;
    }

    if (name === "About") {
        content = `
            <h2>💻 My WebOS</h2>
            <p>Version 3.0</p>
            <p>Created using HTML, CSS and JavaScript.</p>
            <p>A personal web-based desktop environment.</p>
        `;
    }

    win.innerHTML = `
        <div class="window-header">
            <span>${name}</span>
            <div class="window-controls">
                <button onclick="minimizeApp(this)">−</button>
                <button onclick="maximizeApp(this)">□</button>
                <button class="close" onclick="closeApp(this)">✕</button>
            </div>
        </div>
        <div class="window-content">${content}</div>
    `;

    windowArea.appendChild(win);

    if (name === "Notepad") {
        win.querySelector("#notesArea").value = localStorage.getItem("webosNotes") || "";
    }

    if (name === "Files" || name === "Computer") {
        renderFiles(win);
    }

    addTaskbarApp(name, win);
    makeDraggable(win);
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function addTaskbarApp(name, win) {
    const button = document.createElement("button");
    button.textContent = name;
    button.onclick = () => {
        if (win.style.display === "none") {
            win.style.display = "flex";
            win.style.zIndex = ++topWindow;
        } else {
            win.style.zIndex = ++topWindow;
        }
    };

    win.dataset.taskbar = "true";
    win._taskbarButton = button;
    document.getElementById("taskbarApps").appendChild(button);
}

function closeApp(button) {
    const win = button.closest(".app-window");
    if (win._taskbarButton) win._taskbarButton.remove();
    win.remove();
}

function minimizeApp(button) {
    button.closest(".app-window").style.display = "none";
}

function maximizeApp(button) {
    const win = button.closest(".app-window");

    if (win.dataset.maximized === "true") {
        win.style.top = win.dataset.oldTop;
        win.style.left = win.dataset.oldLeft;
        win.style.width = win.dataset.oldWidth;
        win.style.height = win.dataset.oldHeight;
        win.dataset.maximized = "false";
    } else {
        win.dataset.oldTop = win.style.top;
        win.dataset.oldLeft = win.style.left;
        win.dataset.oldWidth = win.style.width;
        win.dataset.oldHeight = win.style.height;

        win.style.top = "5px";
        win.style.left = "5px";
        win.style.width = "calc(100% - 10px)";
        win.style.height = "calc(100% - 70px)";
        win.dataset.maximized = "true";
    }
}

function makeDraggable(win) {
    const header = win.querySelector(".window-header");
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    header.addEventListener("pointerdown", e => {
        if (e.target.tagName === "BUTTON") return;
        if (win.dataset.maximized === "true") return;

        dragging = true;
        win.style.zIndex = ++topWindow;
        offsetX = e.clientX - win.offsetLeft;
        offsetY = e.clientY - win.offsetTop;
        header.setPointerCapture(e.pointerId);
    });

    header.addEventListener("pointermove", e => {
        if (!dragging) return;

        win.style.left = `${Math.max(0, Math.min(window.innerWidth - win.offsetWidth, e.clientX - offsetX))}px`;
        win.style.top = `${Math.max(0, Math.min(window.innerHeight - 100, e.clientY - offsetY))}px`;
    });

    header.addEventListener("pointerup", () => dragging = false);
    header.addEventListener("pointercancel", () => dragging = false);
}

function saveNotes(button) {
    const win = button.closest(".app-window");
    const notes = win.querySelector("#notesArea").value;

    localStorage.setItem("webosNotes", notes);
    win.querySelector(".save-status").textContent = "Notes saved successfully!";
}

function renderFiles(win) {
    const list = win.querySelector(".file-list");

    list.innerHTML = files.map((file, index) => `
        <div class="file-item">
            <span>📄 ${escapeHTML(file)}</span>
            <button onclick="deleteFile(${index},this)">Delete</button>
        </div>
    `).join("");
}

function createFile(button) {
    const name = prompt("Enter new file name:");

    if (!name || !name.trim()) return;

    files.push(name.trim());
    localStorage.setItem("webosFiles", JSON.stringify(files));

    renderFiles(button.closest(".app-window"));
}

function deleteFile(index, button) {
    files.splice(index, 1);
    localStorage.setItem("webosFiles", JSON.stringify(files));

    renderFiles(button.closest(".app-window"));
}

function changeWallpaper(button) {
    const color = button.closest(".window-content").querySelector("#wallpaperColor").value;
    desktop.style.background = color;
    localStorage.setItem("webosWallpaper", color);
}

function visitWebsite(button) {
    let address = button.closest(".window-content").querySelector(".web-address").value.trim();

    if (!address) return;

    if (!/^https?:\/\//i.test(address)) {
        address = "https://" + address;
    }

    try {
        const url = new URL(address);

        if (url.protocol === "https:" || url.protocol === "http:") {
            window.open(url.href, "_blank", "noopener,noreferrer");
        }
    } catch {
        alert("Enter a valid website address.");
    }
}

function calcPress(value, button) {
    const display = button.closest(".window-content").querySelector(".calc-display");

    if (value === "C") {
        display.value = "";
    } else if (value === "=") {
        const expression = display.value;

        if (!/^[0-9+\-*/. ]+$/.test(expression)) {
            display.value = "Error";
            return;
        }

        try {
            const tokens = expression.match(/(?:\d+\.?\d*|\.\d+|[+\-*/])/g);
            if (!tokens || tokens.join("") !== expression.replace(/\s/g, "")) throw Error();

            let result = Number(tokens[0]);
            if (!Number.isFinite(result)) throw Error();

            for (let i = 1; i < tokens.length; i += 2) {
                const operator = tokens[i];
                const number = Number(tokens[i + 1]);

                if (!Number.isFinite(number)) throw Error();

                if (operator === "+") result += number;
                if (operator === "-") result -= number;
                if (operator === "*") result *= number;
                if (operator === "/") result /= number;

                if (!Number.isFinite(result)) throw Error();
            }

            display.value = result;
        } catch {
            display.value = "Error";
        }
    } else {
        if (display.value === "Error") display.value = "";
        display.value += value;
    }
}

document.getElementById("appSearch").addEventListener("input", e => {
    const search = e.target.value.toLowerCase();

    document.querySelectorAll(".app-list button").forEach(button => {
        button.style.display =
            button.textContent.toLowerCase().includes(search) ? "block" : "none";
    });
});

const savedWallpaper = localStorage.getItem("webosWallpaper");

if (savedWallpaper) {
    desktop.style.background = savedWallpaper;
}