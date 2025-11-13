// ===== admin.js — unified admin session + actions =====
const API_BASE = "http://localhost:3000";

// ===== Session Management =====
export function setAdminToken(token) {
  localStorage.setItem("adminToken", token);
}

export function getAdminToken() {
  return localStorage.getItem("adminToken");
}

export function logoutAdmin() {
  localStorage.removeItem("adminToken");
  window.location.href = "adminLogin.html";
}

// ===== Admin Login (by username + password) =====
export async function loginAdmin(username, password) {
  try {
    const res = await fetch(API_BASE + "/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Invalid credentials");

    // ✅ Save token
    setAdminToken(data.token);
    return { success: true };
  } catch (err) {
    console.error("Admin login error:", err);
    return { success: false, error: err.message };
  }
}

// ===== Render Pending Donors =====
export async function renderPendingDonors(containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = `<p class="text-gray-500 animate-pulse">Loading pending donors...</p>`;

  try {
    const token = getAdminToken();
    const res = await fetch(API_BASE + "/api/admin/pending-donors", {
      headers: { Authorization: `Bearer ${token}` },
    });

    const donors = await res.json();

    if (!donors.length) {
      container.innerHTML = `<p class="text-gray-400">No pending donors.</p>`;
      return;
    }

    container.innerHTML = donors
      .map(
        (d) => `
        <div class="bg-blue-50 text-black p-3 rounded flex justify-between items-center shadow-sm animate-fade-in">
          <div>
            <p><b>${d.email}</b></p>
            <p class="text-xs text-gray-500">Aadhaar: ${d.aadhaar}</p>
            <p class="text-xs text-gray-500">Status: ${d.status}</p>
          </div>
          <div class="space-x-2">
            <button class="bg-green-600 text-white px-3 py-1 rounded" onclick="approveDonor('${d.email}')">Approve</button>
            <button class="bg-red-600 text-white px-3 py-1 rounded" onclick="rejectDonor('${d.email}')">Reject</button>
          </div>
        </div>`
      )
      .join("");
  } catch (err) {
    console.error(err);
    container.innerHTML = `<p class="text-red-500">Error loading donors.</p>`;
  }
}

// ===== Approve/Reject Donors =====
window.approveDonor = async (email) => {
  const token = getAdminToken();
  const res = await fetch(API_BASE + "/api/admin/approve", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  alert(data.message || "✅ Donor approved!");
  renderPendingDonors("pendingDonors");
};

window.rejectDonor = async (email) => {
  const token = getAdminToken();
  const res = await fetch(API_BASE + "/api/admin/reject", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  alert(data.message || "❌ Donor rejected.");
  renderPendingDonors("pendingDonors");
};

// ===== Post NGO Message =====
export async function postMessage(ngo, message) {
  try {
    const res = await fetch(API_BASE + "/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ngo, message }),
    });
    return await res.json();
  } catch (err) {
    console.error("Message post error:", err);
    return { success: false, error: "Network or server error" };
  }
}
