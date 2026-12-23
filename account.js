ready.then(async () => {
  if (!user) return location.replace("login.html");
  const { data, error } = await db.from("ideas").select("rating").eq("user_id", user.id);
  const date = (d) => new Date(d).toLocaleString();
  const rows = [["Email", user.email], ["Member since", date(user.created_at)],
    ["Last login", date(user.last_sign_in_at)],
    ["Your ideas", error ? "Could not load" : data.length]];
  if (!error) RATINGS.forEach((r) => rows.push([cap(r), data.filter((i) => i.rating === r).length]));
  rows.forEach(([name, value]) => {
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = name; dd.textContent = value;
    $("details").append(dt, dd);
  });
});

$("pass").addEventListener("submit", async (e) => {
  e.preventDefault();
  const { error } = await db.auth.updateUser({ password: $("newpass").value });
  $("msg").textContent = error ? "Could not change: " + error.message : "Password changed.";
  if (!error) e.target.reset();
});

$("logout").addEventListener("click", async () => {
  await db.auth.signOut();
  location.href = "login.html";
});
