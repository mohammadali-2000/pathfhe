import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";
import "@cofhe/hardhat-plugin";
import * as dotenv from "dotenv";

dotenv.config();

const DEPLOYER_PRIVATE_KEY = process.env.DEPLOYER_PRIVATE_KEY || "";
const FHENIX_HELIUM_RPC = "https://api.helium.fhenix.zone";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.25",
    settings: {
      evmVersion: "cancun",
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },

  networks: {
    // Local Hardhat node (for testing without real FHE — uses mock)
    hardhat: {
      chainId: 31337,
    },

    // Fhenix Helium Testnet
    fhenix_helium: {
      url: FHENIX_HELIUM_RPC,
      chainId: 8008135,
      accounts: DEPLOYER_PRIVATE_KEY ? [DEPLOYER_PRIVATE_KEY] : [],
      gas: "auto",
      gasPrice: "auto",
    },
  },

  // Path config
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts",
  },

  // TypeScript compilation
  typechain: {
    outDir: "typechain-types",
    target: "ethers-v6",
  },
};

export default config;
