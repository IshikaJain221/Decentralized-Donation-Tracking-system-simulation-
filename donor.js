// ===== donor.js — handles donor session, donations, and rendering =====

// ===== Login =====
export async function loginDonor(aadhaar, email, hash) {
  const res = await fetch("/api/donor/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ aadhaar, email, hash }),
  });

  const data = await res.json();
  if (!res.ok) throw new Error(data.message);

  // ✅ Save donor session correctly
  localStorage.setItem("donor", JSON.stringify(data.donor));
  return data.donor;
}

// ===== Session Management =====
export function setDonorSession(data) {
  localStorage.setItem("donor", JSON.stringify(data));
}

export function getDonorSession() {
  const data = localStorage.getItem("donor");
  return data ? JSON.parse(data) : null;
}

export function logoutDonor() {
  localStorage.removeItem("donor");
  window.location = "donorLogin.html";
}

// ===== Donation Logic =====
export async function sendDonation(from, to, amount, reason) {
  try {
    const res = await fetch("/api/donate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, amount, reason }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || data.message || "Donation failed");
    }
    return data;
  } catch (err) {
    console.error("Donation failed:", err);
    return { success: false, error: err.message };
  }
}


// ===== Fetch Donation History =====
export async function getDonationHistory() {
  try {
    const res = await fetch("/api/donations");
    if (!res.ok) throw new Error("Failed to fetch donations");
    return await res.json();
  } catch (err) {
    console.error("Fetch donation history failed:", err);
    return [];
  }
}

export async function renderDonationHistory(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `<p class="text-gray-500 animate-pulse">Loading donations...</p>`;
  const donations = await getDonationHistory();

  if (!donations.length) {
    container.innerHTML = `<p class="text-gray-400">No donations yet.</p>`;
    return;
  }

  container.innerHTML = donations
    .map(
      (d, i) => `
      <div class="border-l-4 border-blue-600 pl-3 py-2 bg-blue-50 rounded hover:shadow transition animate-fade-in">
        <p class="text-gray-800 text-sm"><b>${i + 1}.</b> 
        ${shortAddr(d.from)} → ${shortAddr(d.to)}</p>
        <p class="text-blue-700 text-sm font-medium">${d.amount} ETH for ${d.reason}</p>
        <p class="text-xs text-gray-500">${new Date(d.time).toLocaleString()}</p>
      </div>`
    )
    .join("");
}

// ===== Fetch NGO Transparency Messages =====
export async function getMessages(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = `<p class="text-gray-500 animate-pulse">Fetching NGO messages...</p>`;

  try {
    const res = await fetch("/api/messages");
    if (!res.ok) throw new Error("Failed to fetch messages");
    const messages = await res.json();

    if (!messages.length) {
      container.innerHTML = `<p class="text-gray-400">No updates from NGOs yet.</p>`;
      return;
    }

    container.innerHTML = messages
      .map(
        (m) => `
        <div class="border-l-4 border-green-600 pl-3 py-2 bg-green-50 rounded hover:shadow transition animate-fade-in">
          <p class="text-gray-800 text-sm"><b>${m.ngo}</b> used funds for:</p>
          <p class="text-green-700 text-sm font-medium">${m.message}</p>
          <p class="text-xs text-gray-500">${new Date(m.time).toLocaleString()}</p>
        </div>`
      )
      .join("");
  } catch (err) {
    console.error("Message fetch error:", err);
    container.innerHTML = `<p class="text-red-500">Failed to load messages.</p>`;
  }
}

// ===== Helper =====
function shortAddr(addr) {
  if (!addr) return "";
  return addr.slice(0, 6) + "..." + addr.slice(-4);
}

// ===== Simple animation =====
const style = document.createElement("style");
style.textContent = `
  @keyframes fade-in {
    from { opacity: 0; transform: translateY(6px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .animate-fade-in {
    animation: fade-in 0.5s ease-in-out;
  }
`;
document.head.appendChild(style);
