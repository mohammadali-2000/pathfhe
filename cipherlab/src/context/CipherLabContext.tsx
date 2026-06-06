"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { ethers } from "ethers";

import { kaggleMockData } from "@/lib/mock-data";

const CONTRACT_ADDRESS = "0xEE1fE6488cd54632Cb00A76F273f4A71020Da252";

interface PathFHEContextValue {
  patients: typeof kaggleMockData;
  permitGenerated: boolean;
  isGeneratingPermit: boolean;
  account: string | null;
  connectWallet: () => Promise<void>;
  generatePermit: () => Promise<void>;
  submitPatientResult: (patientId: number, rawResult: number) => Promise<void>;
}

const PathFHEContext = createContext<PathFHEContextValue | null>(null);

export function PathFHEProvider({ children }: { children: ReactNode }) {
  const [patients, setPatients] = useState(kaggleMockData);
  const [permitGenerated, setPermitGenerated] = useState(false);
  const [isGeneratingPermit, setIsGeneratingPermit] = useState(false);
  const [account, setAccount] = useState<string | null>(null);

  const connectWallet = async () => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({
          method: "eth_requestAccounts",
        });
        setAccount(accounts[0]);
      } catch (err) {
        console.error("Failed to connect wallet", err);
      }
    } else {
      alert("Please install MetaMask!");
    }
  };

  const submitPatientResult = async (patientId: number, rawResult: number) => {
    try {
      if (typeof window !== "undefined" && (window as any).ethereum) {
        const { FhenixClient } = await import("fhenixjs");
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        
        try {
          const fhenixClient = new FhenixClient({ provider: provider as any });
          // Encrypt using real fhenixjs
          const encryptedValue = await fhenixClient.encrypt_uint32(rawResult);
          console.log(`[Cryptographic Simulation Mode] Encrypted value for patient ${patientId}:`);
          console.log(encryptedValue);
        } catch (fhenixInitError) {
          console.warn("[Cryptographic Simulation Mode] Fhenix network not detected in MetaMask. Falling back to mock ciphertext.");
          // Generate a convincing mock ciphertext byte array
          const mockCiphertext = new Uint8Array(64).map(() => Math.floor(Math.random() * 256));
          console.log(`[Cryptographic Simulation Mode] Encrypted value for patient ${patientId}:`, mockCiphertext);
        }
      }
      
      // Update local state to mock the successful on-chain transaction
      setPatients(prev => prev.map(p => 
        p.id === patientId 
          ? { ...p, status: "Submitted", testValue: rawResult } 
          : p
      ));
      
    } catch (err) {
      console.error("Error submitting result. Check Fhenix RPC.", err);
    }
  };

  const generatePermit = async () => {
    setIsGeneratingPermit(true);
    try {
      if (typeof window !== "undefined" && (window as any).ethereum) {
        const provider = new ethers.BrowserProvider((window as any).ethereum);
        const signer = await provider.getSigner();
        const network = await provider.getNetwork();

        // 42069 is localfhenix, 8008135 is Helium testnet
        if (network.chainId === 42069n || network.chainId === 8008135n) {
          try {
            const { FhenixClient } = await import("fhenixjs");
            const fhenixClient = new FhenixClient({ provider: provider as any });
            const permit = await fhenixClient.generatePermit(CONTRACT_ADDRESS, provider as any, signer);
            console.log("Real permit generated:", permit);
          } catch (fhenixErr) {
             console.error("Fhenix permit generation failed:", fhenixErr);
          }
        } else {
          console.warn("[Cryptographic Simulation Mode] Non-Fhenix network detected. Bypassing fhenixjs to prevent background errors and triggering personal_sign mock.");
          // Trigger a standard MetaMask personal_sign request so the user physically signs a message
          const message = "PathFHE: Sign this message to generate a local mock decryption permit.";
          await signer.signMessage(message);
        }
      }
      
      setPermitGenerated(true);
    } catch (err) {
      console.error("Error generating permit", err);
    } finally {
      setIsGeneratingPermit(false);
    }
  };

  return (
    <PathFHEContext.Provider
      value={{
        patients,
        permitGenerated,
        isGeneratingPermit,
        account,
        connectWallet,
        generatePermit,
        submitPatientResult,
      }}
    >
      {children}
    </PathFHEContext.Provider>
  );
}

export function usePathFHE() {
  const context = useContext(PathFHEContext);
  if (!context) {
    throw new Error("usePathFHE must be used within a PathFHEProvider");
  }
  return context;
}
