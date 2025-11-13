// ngo.js
const API_BASE = "http://localhost:3000/api";

// --- Save & retrieve logged-in NGO ---
export function setNgoData(ngo) {
  localStorage.setItem("ngo", JSON.stringify(ngo));
}

export function getNgoData() {
  const data = localStorage.getItem("ngo");
  return data ? JSON.parse(data) : null;
}

export function logoutNgo() {
  localStorage.removeItem("ngo");
  window.location.href = "ngoLogin.html";
}

// --- NGO Registration ---
export async function registerNgo(name, email, password, description, tan) {
  const res = await fetch(`${API_BASE}/ngo/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, description, tan }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Registration failed");
  return data;
}

// --- NGO Login ---
export async function loginNgo(email, password) {
  const res = await fetch(`${API_BASE}/ngo/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login failed");
  setNgoData(data.ngo);
  return data.ngo;
}

// --- Submit NGO Spending Report ---
export async function submitReport(ngo, message) {
  const res = await fetch(`${API_BASE}/ngo/report`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ngo: ngo.name, message }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Report submission failed");
  return data;
}
