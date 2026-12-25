// ALBAREE: a fictional open-air wedding hall (Lumou sector demo). No real venue, town, address or phone number.
// "LumOU DB" (Supabase). The anon key is public by design; RLS lets anon read places and taken evenings, and insert requests only.
window.DB = {
  url: "https://hjlxuihsfsmnypzvrpwr.supabase.co",
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqbHh1aWhzZnNtbnlwenZycHdyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMTUwMjMsImV4cCI6MjExMTg5MTAyM30.Y1mDdNGX3MtqXDED7kO2zLrP9juIHU2zxB2YaG1a4V4",
  schema: "albaree",
};

// Contact for the accessibility statement and privacy page. A placeholder is never shown.
window.SITE = { email: "accessibility@example.com", a11yChecked: "2026-12-25", season: [4, 11], monthsAhead: 20 };
window.isPlaceholder = (s) => !s || /example|sample|placeholder|test@|הדוגמה|примерн|المثال/i.test(String(s));

// Where each place sits on the plan photo: x, y on the wide plan; mx, my on the upright phone plan. Texts are in i18n.js.
window.SPOTS = { head: [11, 53, 53, 87.5], water: [48, 36.5, 36.5, 52], garden: [3.6, 50, 50, 96], terrace: [5, 27, 21, 94] };

// Fallbacks (the site works before setup.sql is run; the same rows are its seed)
window.PLACES = [
  { place_key: "head", sort: 1, seats: 16 },
  { place_key: "water", sort: 2, seats: 108 },
  { place_key: "garden", sort: 3, seats: 160 },
  { place_key: "terrace", sort: 4, seats: 36 },
];
window.TAKEN = ["2027-04-08","2027-04-15","2027-04-20","2027-04-29","2027-05-04","2027-05-06","2027-05-13","2027-05-18","2027-05-20","2027-05-25","2027-05-27","2027-06-01","2027-06-03","2027-06-08","2027-06-10","2027-06-15","2027-06-17","2027-06-22","2027-06-24","2027-07-01","2027-07-06","2027-07-08","2027-07-15","2027-08-17","2027-08-19","2027-08-24","2027-08-26","2027-08-31","2027-09-02","2027-09-07","2027-09-09","2027-09-14","2027-09-16","2027-09-28","2027-10-05","2027-10-07","2027-10-14","2027-10-28","2027-11-04","2027-11-11"];
