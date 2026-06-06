import { ethers } from "hardhat";

async function main() {
  const contract = await ethers.deployContract("PathFHE");

  await contract.waitForDeployment();

  console.log(`PathFHE deployed to ${contract.target}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
