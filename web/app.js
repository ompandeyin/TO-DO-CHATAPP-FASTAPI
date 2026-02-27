const API_BASE = ""; // same origin
const STORAGE_KEY = "todo_chat_token_v1";

const el = (id) => document.getElementById(id);

const authCard = el("authCard");
const authMsg = el("authMsg");
const statusPill = el("statusPill");
const chatBody = el("chatBody");
const chatForm = el("chatForm");
const chatText = el("chatText");
const btnLogout = el("btnLogout");

const loginForm = el("loginForm");
const registerForm = el("registerForm");

function setMsg(type, text){
  authMsg.className = "msg " + (type || "");
  authMsg.textContent = text || "";
}

function getToken(){ return localStorage.getItem(STORAGE_KEY) || ""; }
function setToken(t){ localStorage.setItem(STORAGE_KEY, t); }
function clearToken(){ localStorage.removeItem(STORAGE_KEY); }

function setStatus(){
  const t = getToken();
  if(t){
    statusPill.textContent = "Logged in";
    statusPill.classList.add("ok");
    statusPill.classList.remove("bad");
    authCard.classList.add("hidden");
    btnLogout.disabled = false;
  } else {
    statusPill.textContent = "Not logged in";
    statusPill.classList.add("bad");
    statusPill.classList.remove("ok");
    authCard.classList.remove("hidden");
    btnLogout.disabled = true;
  }
}

function bubble(role, text){
  const div = document.createElement("div");
  div.className = "bubble " + role;
  div.textContent = text;
  chatBody.appendChild(div);
  chatBody.scrollTop = chatBody.scrollHeight;
}

function formatTodo(t){
  const due = t.due_date ? ` | due: ${new Date(t.due_date).toLocaleString()}` : "";
  const pr = `p${t.priority}`;
  const st = t.completed ? "✅ done" : "🕒 open";
  return `#${t.id} [${st}] (${pr}) ${t.title}${due}` + (t.description ? `\n   ↳ ${t.description}` : "");
}

async function api(path, options={}){
  const headers = options.headers || {};
  const token = getToken();
  if(token) headers["Authorization"] = "Bearer " + token;
  options.headers = headers;

  const res = await fetch(API_BASE + path, options);
  const ct = res.headers.get("content-type") || "";
  let data = null;
  if(ct.includes("application/json")){
    data = await res.json().catch(()=>null);
  } else {
    data = await res.text().catch(()=>null);
  }
  if(!res.ok){
    const msg = (data && data.detail) ? data.detail : (typeof data === "string" ? data : "Request failed");
    throw new Error(msg);
  }
  return data;
}

function parseCommand(input){
  const s = input.trim();
  if(!s) return {cmd:""};
  const lower = s.toLowerCase();

  // allow natural shortcuts
  if(lower === "help" || lower === "/help") return {cmd:"help"};
  if(lower === "list" || lower === "ls") return {cmd:"list"};
  if(lower.startsWith("add ")){
    // add <title> [; desc ...] [p1..p5] [due=YYYY-MM-DD]  (simple parsing)
    let rest = s.slice(4).trim();
    let priority = null;
    let due = null;

    // priority tokens like p1..p5
    rest = rest.replace(/\bp([1-5])\b/gi, (_,n)=>{ priority = parseInt(n,10); return ""; }).trim();

    // due=...
    rest = rest.replace(/\bdue\s*=\s*([0-9]{4}-[0-9]{2}-[0-9]{2})(?:\s+([0-9]{2}:[0-9]{2}))?\b/gi, (_,d,t)=> {
      due = t ? `${d}T${t}:00` : `${d}T00:00:00`;
      return "";
    }).trim();

    // description separated by ; or |
    let title = rest;
    let description = null;
    const m = rest.split(/\s*[;|]\s*/);
    if(m.length >= 2){
      title = m[0].trim();
      description = m.slice(1).join(" ").trim();
    }
    return {cmd:"add", title, description, priority, due};
  }

  if(lower.startsWith("done ") || lower.startsWith("complete ")){
    const id = parseInt(s.split(/\s+/)[1], 10);
    return {cmd:"done", id};
  }

  if(lower.startsWith("undo ")){
    const id = parseInt(s.split(/\s+/)[1], 10);
    return {cmd:"undo", id};
  }

  if(lower.startsWith("delete ") || lower.startsWith("del ")){
    const id = parseInt(s.split(/\s+/)[1], 10);
    return {cmd:"delete", id};
  }

  if(lower.startsWith("update ")){
    // update <id> <new title> [; desc ...] [p1..p5] [due=...]
    const parts = s.split(/\s+/);
    const id = parseInt(parts[1], 10);
    const rest = s.split(/\s+/).slice(2).join(" ").trim();
    return {...parseCommand("add " + rest), cmd:"update", id};
  }

  return {cmd:"unknown", raw:s};
}

async function handleCommand(input){
  const c = parseCommand(input);

  if(c.cmd === "help"){
    bubble("bot",
`Commands:
- help
- list
- add <title> [; description] [p1..p5] [due=YYYY-MM-DD or due=YYYY-MM-DD HH:MM]
- done <id>
- undo <id>
- delete <id>
- update <id> <title> [; description] [p1..p5] [due=...]

Examples:
add Buy milk p2
add Finish assignment ; math chapter 3 p1 due=2026-03-01
update 5 Buy milk and bread p3
done 5
list`);
    return;
  }

  if(!getToken()){
    bubble("bot", "Please login first (left panel). Then type: help");
    return;
  }

  if(c.cmd === "list"){
    const todos = await api("/todos?limit=50");
    if(!todos.length){
      bubble("bot", "You have 0 todos. Try: add Buy milk p2");
      return;
    }
    bubble("bot", todos.map(formatTodo).join("\n\n"));
    return;
  }

  if(c.cmd === "add"){
    if(!c.title){
      bubble("bot", "Please provide a title. Example: add Buy milk p2");
      return;
    }
    const payload = {
      title: c.title,
      description: c.description || null,
      priority: c.priority || 3,
      due_date: c.due || null
    };
    const todo = await api("/todos", {method:"POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(payload)});
    bubble("bot", "Added ✅\n" + formatTodo(todo));
    return;
  }

  if(c.cmd === "done" || c.cmd === "undo"){
    if(!Number.isFinite(c.id)){
      bubble("bot", "Give a valid id. Example: done 3");
      return;
    }
    const todo = await api("/todos/" + c.id, {method:"PATCH", headers: {"Content-Type":"application/json"}, body: JSON.stringify({completed: c.cmd === "done"})});
    bubble("bot", (c.cmd==="done" ? "Marked done ✅\n" : "Marked open 🕒\n") + formatTodo(todo));
    return;
  }

  if(c.cmd === "delete"){
    if(!Number.isFinite(c.id)){
      bubble("bot", "Give a valid id. Example: delete 3");
      return;
    }
    await api("/todos/" + c.id, {method:"DELETE"});
    bubble("bot", `Deleted 🗑️ todo #${c.id}`);
    return;
  }

  if(c.cmd === "update"){
    if(!Number.isFinite(c.id)){
      bubble("bot", "Give a valid id. Example: update 3 Buy milk p2");
      return;
    }
    const patch = {};
    if(c.title) patch.title = c.title;
    if(c.description !== undefined) patch.description = c.description || null;
    if(c.priority) patch.priority = c.priority;
    if(c.due !== null) patch.due_date = c.due || null;

    const todo = await api("/todos/" + c.id, {method:"PATCH", headers: {"Content-Type":"application/json"}, body: JSON.stringify(patch)});
    bubble("bot", "Updated ✨\n" + formatTodo(todo));
    return;
  }

  bubble("bot", `I didn't understand: "${c.raw}". Type: help`);
}

function setTab(tab){
  document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
  document.querySelector(`.tab[data-tab="${tab}"]`).classList.add("active");
  loginForm.classList.toggle("hidden", tab !== "login");
  registerForm.classList.toggle("hidden", tab !== "register");
  setMsg("", "");
}

document.querySelectorAll(".tab").forEach(btn => {
  btn.addEventListener("click", () => setTab(btn.dataset.tab));
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = new FormData(loginForm);
  const email = form.get("email");
  const password = form.get("password");
  try{
    const body = new URLSearchParams();
    body.set("username", email);
    body.set("password", password);
    const res = await fetch("/auth/token", {
      method: "POST",
      headers: {"Content-Type":"application/x-www-form-urlencoded"},
      body
    });
    const data = await res.json().catch(()=>null);
    if(!res.ok){
      throw new Error(data?.detail || "Login failed");
    }
    setToken(data.access_token);
    setMsg("good", "Logged in ✅");
    setStatus();
    bubble("bot", "Welcome! Type: help");
  }catch(err){
    setMsg("bad", err.message);
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = new FormData(registerForm);
  const payload = {
    email: form.get("email"),
    password: form.get("password"),
    full_name: form.get("full_name") || null
  };
  try{
    await api("/auth/register", {method:"POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(payload)});
    setMsg("good", "Account created ✅ Now login from Login tab.");
    setTab("login");
  }catch(err){
    setMsg("bad", err.message);
  }
});

btnLogout.addEventListener("click", () => {
  clearToken();
  setStatus();
  bubble("bot", "Logged out. Please login again.");
});

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = chatText.value.trim();
  if(!text) return;
  chatText.value = "";
  bubble("user", text);
  try{
    await handleCommand(text);
  }catch(err){
    bubble("bot", "Error: " + err.message);
  }
});

(function init(){
  setStatus();
  bubble("bot", "Hi! Login to start. Type: help");
})();
