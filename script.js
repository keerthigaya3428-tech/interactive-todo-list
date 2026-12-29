const KEY="taskflow_tasks_v1";
const $=id=>document.getElementById(id);
let tasks=readTasks(),filter="all",editingId=null;
function readTasks(){try{const data=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(data)?data.filter(t=>t&&typeof t.id==="string"&&typeof t.text==="string"&&typeof t.completed==="boolean"):[]}catch{return []}}
function save(){localStorage.setItem(KEY,JSON.stringify(tasks))}
function id(){return crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random()}
function render(){
 const list=$("taskList");list.replaceChildren();
 const shown=tasks.filter(t=>filter==="all"||(filter==="active"&&!t.completed)||(filter==="completed"&&t.completed));
 shown.forEach(t=>{
  const li=document.createElement("li");li.className="task"+(t.completed?" done":"");
  const check=document.createElement("input");check.type="checkbox";check.checked=t.completed;check.setAttribute("aria-label","Toggle task completion");check.addEventListener("change",()=>{t.completed=check.checked;save();render()});
  const text=document.createElement("span");text.className="text";text.textContent=t.text;
  const actions=document.createElement("div");actions.className="actions";
  const edit=document.createElement("button");edit.type="button";edit.className="icon";edit.textContent="✎";edit.title="Edit task";edit.setAttribute("aria-label","Edit task");edit.onclick=()=>openEdit(t.id);
  const del=document.createElement("button");del.type="button";del.className="icon delete";del.textContent="×";del.title="Delete task";del.setAttribute("aria-label","Delete task");del.onclick=()=>{tasks=tasks.filter(x=>x.id!==t.id);save();render()};
  actions.append(edit,del);li.append(check,text,actions);list.append(li);
 });
 const done=tasks.filter(t=>t.completed).length,active=tasks.length-done;
 $("total").textContent=tasks.length;$("completed").textContent=done;$("remaining").textContent=active;$("count").textContent=tasks.length;
 $("allCount").textContent=tasks.length;$("activeCount").textContent=active;$("doneCount").textContent=done;$("left").textContent=active+" "+(active===1?"task":"tasks")+" left";
 document.querySelectorAll(".filter").forEach(b=>{b.classList.toggle("active",b.dataset.filter===filter);b.setAttribute("aria-pressed",String(b.dataset.filter===filter))});
 $("empty").hidden=shown.length>0;
 const emptyCopy={all:["Nothing on your list yet","Add your first task above and make today productive."],active:["No active tasks","You're all caught up. Enjoy the progress!"],completed:["No completed tasks yet","Complete a task and it will appear here."]};
 $("empty").querySelector("h3").textContent=emptyCopy[filter][0];$("empty").querySelector("p").textContent=emptyCopy[filter][1];
}
$("addForm").addEventListener("submit",e=>{e.preventDefault();const text=$("taskInput").value.trim();if(!text)return;tasks.unshift({id:id(),text,completed:false});save();$("taskInput").value="";filter="all";render();$("taskInput").focus()});
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;render()}));
$("clearCompleted").addEventListener("click",()=>{tasks=tasks.filter(t=>!t.completed);save();render()});
function openEdit(taskId){const task=tasks.find(t=>t.id===taskId);if(!task)return;editingId=taskId;$("editInput").value=task.text;$("editDialog").showModal();$("editInput").focus();$("editInput").select()}
$("editForm").addEventListener("submit",e=>{e.preventDefault();const text=$("editInput").value.trim();if(!text||!editingId)return;tasks=tasks.map(t=>t.id===editingId?{...t,text}:t);save();$("editDialog").close();editingId=null;render()});
$("cancel").addEventListener("click",()=>{$("editDialog").close();editingId=null});
$("editDialog").addEventListener("close",()=>editingId=null);
$("today").textContent=new Intl.DateTimeFormat("en",{weekday:"short",month:"short",day:"numeric"}).format(new Date());
render();