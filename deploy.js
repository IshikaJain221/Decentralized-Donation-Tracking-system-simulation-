import { ethers } from "hardhat";

async function main() {
  const CharityConnect = await ethers.getContractFactory("CharityConnect");
  console.log("Deploying CharityConnect...");
  const charity = await CharityConnect.deploy();
  await charity.waitForDeployment();

  console.log("✅ CharityConnect deployed at:", await charity.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
