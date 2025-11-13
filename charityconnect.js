// charityconnect.js
const CONTRACT_KEY = "CHARITY_CONTRACT_ADDR";

export function setContractAddress(address) {
  if (!address) return;
  localStorage.setItem(CONTRACT_KEY, address);
  console.log("✅ Contract address saved:", address);
}

export function getContractAddress() {
  return localStorage.getItem(CONTRACT_KEY) || "";
}

export function showContractAddress() {
  const addr = getContractAddress();
  if (addr) {
    const el = document.getElementById("contract-address");
    if (el) el.textContent = addr;
  }
}

// Utility: simple UI setter
export function attachContractInput(id = "contractInput") {
  const input = document.getElementById(id);
  if (!input) return;
  const saved = getContractAddress();
  if (saved) input.value = saved;

  input.addEventListener("change", (e) => {
    setContractAddress(e.target.value.trim());
  });
}
