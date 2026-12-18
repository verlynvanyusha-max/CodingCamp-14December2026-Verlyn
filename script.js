// Clock and date in the header, greeting by time of day
function updateTime() {
    const now = new Date();
    document.getElementById("clock").textContent = now.toLocaleTimeString();
    document.getElementById("date").textContent = now.toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
    updateGreeting();
}
setInterval(updateTime, 1000);
updateTime();

// Focus Timer (keeps running across refresh, saved in localStorage)
let minutes = Number(localStorage.getItem("minutes")) || 25;
let secondsSet = Number(localStorage.getItem("secondsSet")) || 0;
let secondsLeft = minutes * 60 + secondsSet;
let timerId = null;
let running = localStorage.getItem("running") === "1";
let endTime = Number(localStorage.getItem("endTime")) || 0;

const timerText = document.getElementById("timer");
const startButton = document.querySelector(".start");
const pauseButton = document.querySelector(".pause");
const resetButton = document.querySelector(".reset");

function showTimer() {
    const minutesLeft = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    timerText.textContent =
        String(minutesLeft).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

function saveTimer() {
    localStorage.setItem("minutes", String(minutes));
    localStorage.setItem("secondsSet", String(secondsSet));
    localStorage.setItem("secondsLeft", String(secondsLeft));
    localStorage.setItem("running", running ? "1" : "0");
    if (running) {
        localStorage.setItem("endTime", String(endTime));
    } else {
        localStorage.removeItem("endTime");
    }
}

function startTimer() {
    if (timerId !== null) return;
    running = true;
    endTime = Date.now() + secondsLeft * 1000;
    saveTimer();
    timerId = setInterval(() => {
        secondsLeft = secondsLeft - 1;
        if (secondsLeft <= 0) {
            secondsLeft = 0;
            stopTimer();
            startAlarm();
        }
        showTimer();
        saveTimer();
    }, 1000);
}

function stopTimer() {
    clearInterval(timerId);
    timerId = null;
    running = false;
    saveTimer();
}

startButton.addEventListener("click", startTimer);
pauseButton.addEventListener("click", stopTimer);
resetButton.addEventListener("click", () => {
    stopTimer();
    secondsLeft = minutes * 60 + secondsSet;
    saveTimer();
    showTimer();
});

// Put the timer back the way it was after a refresh
if (running) {
    secondsLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
    if (secondsLeft > 0) {
        showTimer();
        startTimer();
    } else {
        secondsLeft = 0;
        running = false;
        showTimer();
        saveTimer();
    }
} else {
    const savedLeft = localStorage.getItem("secondsLeft");
    if (savedLeft !== null) secondsLeft = Number(savedLeft);
    showTimer();
}

// To-Do List (saved in localStorage)
const taskInput = document.getElementById("taskInput");
const addTaskButton = document.getElementById("addTask");
const taskList = document.getElementById("taskList");

function createTaskItem(text, finished) {
    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = text;

    const doneButton = document.createElement("button");
    doneButton.textContent = "Done";
    doneButton.className = "done";

    doneButton.onclick = () => {
        if (!item.classList.contains("finished")) {
            ask("Did you ACTUALLY finish this task?", () => {
                item.classList.add("finished");
                doneButton.textContent = "Remove";
                saveTasks();
            });
            return;
        }
        item.remove();
        saveTasks();
    };

    if (finished) {
        item.classList.add("finished");
        doneButton.textContent = "Remove";
    }

    item.appendChild(label);
    item.appendChild(doneButton);
    return item;
}

function saveTasks() {
    const tasks = [...taskList.children].map((li) => ({
        text: li.querySelector("span").textContent,
        finished: li.classList.contains("finished"),
    }));
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function loadTasks() {
    const saved = JSON.parse(localStorage.getItem("tasks") || "[]");
    saved.forEach((task) => {
        taskList.appendChild(createTaskItem(task.text, task.finished));
    });
}

function addTask() {
    const text = taskInput.value.trim();
    if (text === "") return;

    taskList.appendChild(createTaskItem(text, false));
    saveTasks();
    taskInput.value = "";
}

addTaskButton.addEventListener("click", addTask);
taskInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") addTask();
});

loadTasks();

// Quick Links with Undo (saved in localStorage)
const linkName = document.getElementById("linkName");
const linkUrl = document.getElementById("linkUrl");
const addLinkButton = document.getElementById("addLink");
const linkList = document.getElementById("linkList");
const undoLinkButton = document.getElementById("undoLink");
let removedLink = null;

function createLinkItem(name, url, hidden) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.href = url.startsWith("http") ? url : "https://" + url;
    link.textContent = name;
    link.target = "_blank";

    const removeButton = document.createElement("button");
    removeButton.textContent = "Remove";
    removeButton.className = "link-remove";

    // Undo button: shows after a Remove, puts the link back
    removeButton.onclick = () => {
        removedLink = item;
        item.style.display = "none";
        undoLinkButton.style.display = "inline-block";
        saveLinks();
    };

    item.appendChild(link);
    item.appendChild(removeButton);

    if (hidden) {
        item.style.display = "none";
        removedLink = item;
        undoLinkButton.style.display = "inline-block";
    }

    return item;
}

function saveLinks() {
    const links = [...linkList.children].map((li) => ({
        name: li.querySelector("a").textContent,
        url: li.querySelector("a").getAttribute("href"),
        hidden: li.style.display === "none",
    }));
    localStorage.setItem("links", JSON.stringify(links));
}

function loadLinks() {
    const saved = JSON.parse(localStorage.getItem("links") || "[]");
    saved.forEach((linkData) => {
        linkList.appendChild(createLinkItem(linkData.name, linkData.url, linkData.hidden));
    });
}

function addLink() {
    const name = linkName.value.trim();
    const url = linkUrl.value.trim();
    if (name === "" || url === "") return;

    linkList.appendChild(createLinkItem(name, url, false));
    saveLinks();
    linkName.value = "";
    linkUrl.value = "";
}

undoLinkButton.addEventListener("click", () => {
    if (removedLink === null) return;
    removedLink.style.display = "";
    removedLink = null;
    undoLinkButton.style.display = "none";
    saveLinks();
});

addLinkButton.addEventListener("click", addLink);
linkName.addEventListener("keydown", (event) => {
    if (event.key === "Enter") addLink();
});
linkUrl.addEventListener("keydown", (event) => {
    if (event.key === "Enter") addLink();
});

loadLinks();

// Yes / No question box
const askBox = document.getElementById("askBox");
const askText = document.getElementById("askText");
const askYes = document.getElementById("askYes");
const askNo = document.getElementById("askNo");

function ask(question, onYes) {
    askText.textContent = question;
    askBox.classList.add("open");

    askYes.onclick = () => {
        askBox.classList.remove("open");
        onYes();
    };

    askNo.onclick = () => {
        askBox.classList.remove("open");
    };
}

// Light / Dark mode (saved in localStorage)
const modeButton = document.getElementById("modeToggle");
const savedMode = localStorage.getItem("mode");

if (savedMode === "dark") {
    document.body.classList.add("dark");
    modeButton.textContent = "Light";
}

modeButton.addEventListener("click", () => {
    const dark = document.body.classList.toggle("dark");
    modeButton.textContent = dark ? "Light" : "Dark";
    localStorage.setItem("mode", dark ? "dark" : "light");
});

// Custom name greeting, picked by the time of day (saved in localStorage)
const nameInput = document.getElementById("nameInput");
const saveNameButton = document.getElementById("saveName");
const renameNameButton = document.getElementById("renameName");

function updateGreeting() {
    const hour = new Date().getHours();
    let part = "night";
    if (hour < 12) part = "morning";
    else if (hour < 17) part = "afternoon";
    else if (hour < 21) part = "evening";

    const savedName = localStorage.getItem("name");
    const namePart = savedName ? ", " + savedName : "";

    ["morning", "afternoon", "evening", "night"].forEach((key) => {
        const heading = document.getElementById(key);
        heading.style.display = key === part ? "block" : "none";
        heading.textContent = "Good " + key + namePart + "!";
        document.body.classList.toggle("part-" + key, key === part);
    });
}

function showGreeting() {
    const savedName = localStorage.getItem("name");
    if (savedName) {
        document.body.classList.add("named");
        nameInput.style.display = "none";
        saveNameButton.style.display = "none";
        renameNameButton.style.display = "inline-block";
    } else {
        renameNameButton.style.display = "none";
    }
    updateGreeting();
}

saveNameButton.addEventListener("click", () => {
    const typed = nameInput.value.trim();
    if (typed === "") return;
    localStorage.setItem("name", typed);
    showGreeting();
});

renameNameButton.addEventListener("click", () => {
    nameInput.value = localStorage.getItem("name") || "";
    nameInput.style.display = "inline-block";
    saveNameButton.style.display = "inline-block";
    renameNameButton.style.display = "none";
    nameInput.focus();
});

nameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") saveNameButton.click();
});

showGreeting();

// Change the timer length: minutes plus seconds
const minutesInput = document.getElementById("minutesInput");
const secondsInput = document.getElementById("secondsInput");
const setMinutesButton = document.getElementById("setMinutes");

minutesInput.value = minutes;
secondsInput.value = secondsSet;

setMinutesButton.addEventListener("click", () => {
    const typedMinutes = Number(minutesInput.value) || 0;
    const typedSeconds = Number(secondsInput.value) || 0;
    if (typedMinutes < 0 || typedSeconds < 0 || typedSeconds > 59) return;
    if (typedMinutes === 0 && typedSeconds === 0) return;
    minutes = typedMinutes;
    secondsSet = typedSeconds;
    stopTimer();
    secondsLeft = minutes * 60 + secondsSet;
    saveTimer();
    showTimer();
});

// Blinking stars in the background
const starsBox = document.getElementById("stars");
for (let i = 0; i < 60; i++) {
    const star = document.createElement("span");
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 100 + "%";
    const size = 1 + Math.random() * 2;
    star.style.width = size + "px";
    star.style.height = size + "px";
    star.style.animationDelay = Math.random() * 3 + "s";
    starsBox.appendChild(star);
}

// Alarm sound: plays Alarm.mp3 in a loop until turned off
const alarmOffButton = document.getElementById("alarmOff");
const alarmSound = new Audio("Alarm.mp3");
alarmSound.loop = true;

function startAlarm() {
    alarmSound.currentTime = 0;
    alarmSound.play().catch(() => {});
    alarmOffButton.style.display = "inline-block";
}

alarmOffButton.addEventListener("click", () => {
    alarmSound.pause();
    alarmSound.currentTime = 0;
    alarmOffButton.style.display = "none";
});
