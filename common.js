const db = window.supabase.createClient(
  "https://ypesymenluumpstenppv.supabase.co",
  "sb_publishable_e7G55G8f3cwGUrHaVC1VbQ_VOQhmxoc"
);
const RATINGS = ["excellent", "good", "medium", "poor"];
const $ = (id) => document.getElementById(id);
const cap = (s) => s[0].toUpperCase() + s.slice(1);
let user = null;

// runs once the saved login (if any) has been read
const ready = db.auth.getSession().then(({ data }) => {
  user = data.session?.user || null;
  document.querySelectorAll("[data-in]").forEach((e) => (e.hidden = !user));
  document.querySelectorAll("[data-out]").forEach((e) => (e.hidden = !!user));
});
