ready.then(() => { if (user) location.replace("index.html"); });

$("login").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("msg").textContent = "Logging in…";
  const { error } = await db.auth.signInWithPassword({
    email: $("email").value, password: $("password").value
  });
  if (error) $("msg").textContent = "Could not log in: " + error.message;
  else location.href = "index.html";
});

$("signup").addEventListener("click", async () => {
  if (!$("login").reportValidity()) return;
  const password = $("password").value;
  if (password.length < 8) return ($("msg").textContent = "Use a password with 8 or more characters.");
  $("msg").textContent = "Creating your account…";
  const { data, error } = await db.auth.signUp({ email: $("email").value, password });
  if (error) $("msg").textContent = "Could not create the account: " + error.message;
  else if (data.session) location.href = "index.html";
  else $("msg").textContent = "Check your email to confirm the account, then log in.";
});
