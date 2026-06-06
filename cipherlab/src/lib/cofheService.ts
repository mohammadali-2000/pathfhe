/**
 * PathFHE — CoFHE Service
 *
 * Wraps all @cofhe/sdk v0.6+ calls behind clean async functions.
 * Used by CipherLabContext to replace all simulated stubs.
 *
 * Architecture:
 *   createCofheConfig()    → creates SDK config
 *   createCofheClient()    → creates client instance (no connection yet)
 *   client.connect()       → connects walletClient + publicClient (viem)
 *   client.encryptInputs() → ZK-proves + encrypts values
 *   client.decryptForView()→ unseals encrypted output via permit
 */

"use client";

// ── SDK imports ───────────────────────────────────────────────────────────────
import {
  createCofheClient,
  createCofheConfig,
} from "@cofhe/sdk/web";
import { Encryptable, FheTypes, type CofheClient, type CofheConfig } from "@cofhe/sdk";

// ── Viem imports (used by CoFHE SDK) ─────────────────────────────────────────
import {
  createPublicClient,
  createWalletClient,
  custom,
  http,
  type PublicClient,
  type WalletClient,
} from "viem";

// ── Fhenix Helium Testnet chain definition ────────────────────────────────────
const fhenixHelium = {
  id: 8008135,
  name: "Fhenix Helium Testnet",
  nativeCurrency: { name: "tFHE", symbol: "tFHE", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://api.helium.fhenix.zone"] },
  },
  blockExplorers: {
    default: {
      name: "Fhenix Explorer",
      url: "https://explorer.helium.fhenix.zone",
    },
  },
  testnet: true,
} as const;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface WalletState {
  connected: boolean;
  address: string;
  chainId: number;
  networkOk: boolean;
}

// ── Module-level singleton state ──────────────────────────────────────────────

let cofheClient: CofheClient<CofheConfig> | null = null;
let publicClient: PublicClient | null = null;
let walletClient: WalletClient | null = null;

// ── Network helpers ───────────────────────────────────────────────────────────

/**
 * Prompt MetaMask to switch to / add the Fhenix Helium Testnet.
 */
async function ensureFhenixNetwork(): Promise<void> {
  const ethereum = (window as any).ethereum;
  if (!ethereum) throw new Error("MetaMask not found. Please install MetaMask.");

  const chainIdHex = await ethereum.request?.({ method: "eth_chainId" });
  const currentChainId = parseInt(chainIdHex as string, 16);

  if (currentChainId === fhenixHelium.id) return;

  try {
    await ethereum.request?.({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: "0x7A4737" }], // 8008135 in hex
    });
  } catch (switchError: unknown) {
    // 4902 = chain not added yet
    if ((switchError as { code?: number }).code === 4902) {
      await ethereum.request?.({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: "0x7A4737",
            chainName: "Fhenix Helium Testnet",
            rpcUrls: ["https://api.helium.fhenix.zone"],
            nativeCurrency: { name: "tFHE", symbol: "tFHE", decimals: 18 },
            blockExplorerUrls: ["https://explorer.helium.fhenix.zone"],
          },
        ],
      });
    } else {
      throw switchError;
    }
  }
}

// ── Initialization ────────────────────────────────────────────────────────────

/**
 * Connect MetaMask, switch to Fhenix Helium, and initialise the CoFHE client.
 * Safe to call multiple times — returns early if already connected.
 *
 * @returns WalletState describing the connected wallet
 */
export async function initCofheService(): Promise<WalletState> {
  const ethereum = (window as any).ethereum;
  if (!ethereum) throw new Error("MetaMask not found. Please install MetaMask.");

  // 1. Request account access
  const accounts = (await ethereum.request?.({
    method: "eth_requestAccounts",
  })) as string[];

  const address = accounts[0];

  // 2. Switch to Fhenix Helium Testnet
  await ensureFhenixNetwork();

  // 3. Create viem clients
  publicClient = createPublicClient({
    chain: fhenixHelium,
    transport: http("https://api.helium.fhenix.zone"),
  });

  walletClient = createWalletClient({
    chain: fhenixHelium,
    transport: custom(ethereum),
    account: address as `0x${string}`,
  });

  // 4. Create + connect CoFHE client
  if (!cofheClient) {
    const config = createCofheConfig({
      supportedChains: [{
        id: 8008135,
        name: "Fhenix Helium Testnet",
        network: "fhenix-helium",
        coFheUrl: "https://api.helium.fhenix.zone",
        verifierUrl: "https://api.helium.fhenix.zone",
        thresholdNetworkUrl: "https://api.helium.fhenix.zone",
        environment: "TESTNET"
      }]
    });
    cofheClient = createCofheClient(config);
  }

  await cofheClient.connect(publicClient, walletClient);

  return {
    connected: true,
    address,
    chainId: fhenixHelium.id,
    networkOk: true,
  };
}

/**
 * Returns true if the CoFHE client is connected and ready.
 */
export function isCofheReady(): boolean {
  return cofheClient !== null;
}

// ── Encryption ────────────────────────────────────────────────────────────────

/**
 * Encrypt a uint32 value using the CoFHE SDK.
 * Returns the encrypted input object to be passed to a Solidity InEuint32 param.
 *
 * @param value  Plain number to encrypt (e.g. a raw lab test result)
 */
export async function encryptUint32(value: number) {
  if (!cofheClient) throw new Error("CoFHE not initialised — call initCofheService() first");

  // encryptInputs returns a builder; execute() performs ZK-prove + encrypt
  const [encResult] = await cofheClient
    .encryptInputs([Encryptable.uint32(BigInt(value))])
    .execute();

  return encResult;
}

// ── Decryption ────────────────────────────────────────────────────────────────

/**
 * Decrypt/unseal an encrypted value returned from a contract view function.
 * Uses the active permit for the connected wallet.
 *
 * @param ctHash  The ciphertext handle (bigint) returned by the contract
 * @returns       The decrypted plaintext as bigint
 */
export async function decryptUint32(ctHash: bigint): Promise<bigint> {
  if (!cofheClient) throw new Error("CoFHE not initialised — call initCofheService() first");

  const unsealed = await cofheClient
    .decryptForView(ctHash, FheTypes.Uint32)
    .withPermit()
    .execute();

  return unsealed as bigint;
}

// ── Disconnect ────────────────────────────────────────────────────────────────

export function disconnectCofhe(): void {
  cofheClient?.disconnect();
  cofheClient = null;
  publicClient = null;
  walletClient = null;
}
