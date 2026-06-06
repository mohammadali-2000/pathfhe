import { ethers } from "hardhat";

async function main() {
  console.log("Starting deployment to Base Sepolia...");
  
  const PathFHE = await ethers.getContractFactory("PathFHE");
  const contract = await PathFHE.deploy();
  
  console.log("Waiting for deployment confirmation...");
  await contract.waitForDeployment();
  
  const address = await contract.getAddress();
  console.log("✅ PathFHE Deployed successfully!");
  console.log("Contract Address:", address);
}

main().catch((error) => {
  console.error("Deployment failed:", error);
  process.exitCode = 1;
});
