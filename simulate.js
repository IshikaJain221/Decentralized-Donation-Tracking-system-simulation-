import { ethers } from "ethers";
import fs from "fs";

async function main() {
  const donors = [
    ethers.Wallet.createRandom(),
    ethers.Wallet.createRandom(),
    ethers.Wallet.createRandom(),
  ];
  const charity = ethers.Wallet.createRandom();

  let balances = {};
  for (const d of donors) balances[d.address] = ethers.parseEther("5.0");
  balances[charity.address] = ethers.parseEther("0.0");

  let donationHistory = [];
  let donorTotals = {};

  function donate(from, to, amountEth, message = "") {
    const amount = ethers.parseEther(amountEth);
    if (balances[from] < amount) {
      console.log(`❌ ${from.slice(0, 6)} has insufficient balance.`);
      return;
    }

    balances[from] -= amount;
    balances[to] += amount;

    const record = {
      from,
      to,
      amount: amountEth,
      message,
      timestamp: new Date().toISOString(),
    };

    donationHistory.push(record);
    donorTotals[from] = (donorTotals[from] || 0) + parseFloat(amountEth);

    console.log(
      `✅ ${from.slice(0, 6)} donated ${amountEth} ETH to ${to.slice(0, 6)} ${
        message ? `(${message})` : ""
      }`
    );
  }

  donate(donors[0].address, charity.address, "1.5", "For education");
  donate(donors[1].address, charity.address, "0.7", "Medical aid");
  donate(donors[2].address, charity.address, "2.0", "Disaster relief");
  donate(donors[0].address, charity.address, "0.3", "General support");

  console.log("\n=== Donor Totals ===");
  for (const [addr, total] of Object.entries(donorTotals)) {
    console.log(addr, "=>", total.toFixed(3), "ETH donated total");
  }

  const totalRaised = Object.values(donorTotals).reduce((a, b) => a + b, 0);
  console.log(`\n🎉 Total Raised by Charity: ${totalRaised.toFixed(3)} ETH`);

  // Write donation history to JSON file
  const ledger = {
    timestamp: new Date().toISOString(),
    totalRaised,
    donationHistory,
  };
  fs.writeFileSync("donations.json", JSON.stringify(ledger, null, 2));
  console.log("\n💾 Donation history written to donations.json");
}

main();
