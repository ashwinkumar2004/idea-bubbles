const ideas = new Map();
let filter = "all", editing = null;

["rating", "editRating"].forEach((id) =>
  RATINGS.forEach((r) => $(id).add(new Option(cap(r), r))));

function shown() {
  const text = $("search").value.trim().toLowerCase();
  const list = [...ideas.values()].filter((i) =>
    (filter === "all" || i.rating === filter) && (i.title + " " + (i.details || "")).toLowerCase().includes(text));
  const sort = $("sort").value;
  return list.sort((a, b) =>
    sort === "az" ? a.title.localeCompare(b.title) :
    sort === "best" ? RATINGS.indexOf(a.rating) - RATINGS.indexOf(b.rating) :
    b.id - a.id);
}

function render() {
  const list = shown();
  $("board").replaceChildren(...list.map((i) => {
    const b = document.createElement("button");
    b.className = "bubble " + i.rating;
    b.textContent = i.title;
    b.title = cap(i.rating);
    b.onclick = () => openEditor(i);
    return b;
  }));
  $("empty").hidden = list.length > 0;
  $("filters").replaceChildren(...["all", ...RATINGS].map((r) => {
    const b = document.createElement("button");
    const count = [...ideas.values()].filter((i) => r === "all" || i.rating === r).length;
    b.textContent = cap(r) + " " + count;
    b.className = "chip " + r + (r === filter ? " active" : "");
    b.onclick = () => { filter = r; render(); };
    return b;
  }));
}

const put = (item) => { ideas.set(item.id, item); render(); };
const drop = (id) => { ideas.delete(id); render(); };

function openEditor(item) {
  if (!user || item.user_id !== user.id) return;
  editing = item.id;
  $("editTitle").value = item.title;
  $("editRating").value = item.rating;
  $("editDetails").value = item.details || "";
  $("editor").showModal();
}

$("add").addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = $("title").value.trim();
  if (!title) return;
  const { data, error } = await db.from("ideas")
    .insert({ title, details: $("details").value.trim(), rating: $("rating").value }).select().single();
  if (error) return alert("Could not save: " + error.message);
  put(data);
  e.target.reset();
});

$("edit").addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = $("editTitle").value.trim();
  if (!title) return;
  const { data, error } = await db.from("ideas")
    .update({ title, details: $("editDetails").value.trim(), rating: $("editRating").value }).eq("id", editing).select().single();
  if (error) return alert("Could not update: " + error.message);
  put(data);
  $("editor").close();
});

$("del").addEventListener("click", async () => {
  if (!confirm("Delete this idea?")) return;
  const { error } = await db.from("ideas").delete().eq("id", editing).select().single();
  if (error) return alert("Could not delete: " + error.message);
  drop(editing);
  $("editor").close();
});

$("cancel").onclick = () => $("editor").close();
$("search").oninput = render;
$("sort").onchange = render;

$("export").onclick = () => {
  const cell = (v) => '"' + String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
  const csv = ["Title,Description,Rating", ...shown().map((i) => [cell(i.title), cell(i.details || ""), i.rating].join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "ideas.csv";
  a.click();
};

ready.then(async () => {
  if (!user) return location.replace("login.html");
  const { data, error } = await db.from("ideas").select("*");
  if (error) return alert("Could not load: " + error.message);
  data.forEach((i) => ideas.set(i.id, i));
  render();
});

db.channel("ideas-live")
  .on("postgres_changes", { event: "*", schema: "public", table: "ideas" }, (p) =>
    p.eventType === "DELETE" ? drop(p.old.id) : put(p.new))
  .subscribe();
