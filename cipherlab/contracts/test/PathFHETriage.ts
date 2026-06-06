import { expect } from "chai";
import hre from "hardhat";

describe("PathFHETriage", function () {
  let contract: any;
  let owner: any;
  let addr1: any;

  before(async function () {
    const signers = await hre.ethers.getSigners();
    owner = signers[0];
    addr1 = signers[1];

    const PathFHETriage = await hre.ethers.getContractFactory("PathFHETriage");
    contract = await PathFHETriage.deploy();
    await contract.waitForDeployment();
  });

  it("Should set the right owner", async function () {
    expect(await contract.owner()).to.equal(owner.address);
  });

  // Since testing with CoFHE requires the CoFHE mock environment and encrypt inputs,
  // we will keep this test simple to verify deployment and basic state.
  // Real FHE tests require @cofhe/sdk client instantiated with the mock test network.
});
