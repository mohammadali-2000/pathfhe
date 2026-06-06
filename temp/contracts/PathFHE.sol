// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.28;

import "@fhenixprotocol/contracts/FHE.sol";
import "@fhenixprotocol/contracts/access/Permissioned.sol";

contract PathFHE is Permissioned {
    // Store patient thresholds and encrypted test results
    mapping(uint256 => uint32) public thresholds; // e.g. 125 for Blood Sugar
    mapping(uint256 => euint32) private _testResults;
    mapping(uint256 => ebool) private _isCritical;
    mapping(uint256 => bool) public isProcessed;

    event ResultSubmitted(uint256 indexed patientId);

    // Only owner can set thresholds for simplicity
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    // Set plaintext thresholds for tests
    function setThreshold(uint256 patientId, uint32 threshold) external onlyOwner {
        thresholds[patientId] = threshold;
    }

    // Lab tech submits the encrypted raw result
    function submitTestResult(uint256 patientId, inEuint32 calldata encryptedValue) external onlyOwner {
        require(thresholds[patientId] > 0, "Threshold not set");
        
        euint32 value = FHE.asEuint32(encryptedValue);
        _testResults[patientId] = value;
        
        // Triage Logic: Critical if testValue > threshold
        euint32 encryptedThreshold = FHE.asEuint32(thresholds[patientId]);
        ebool critical = FHE.gt(value, encryptedThreshold);
        _isCritical[patientId] = critical;
        
        isProcessed[patientId] = true;
        
        emit ResultSubmitted(patientId);
    }

    // Securely unseal the triage status using an EIP-712 permit
    function getTriageStatus(uint256 patientId, Permission calldata permit) external view onlySender(permit) onlyOwner returns (string memory) {
        require(isProcessed[patientId], "Result not processed");
        
        ebool critical = _isCritical[patientId];
        
        // Decrypt the boolean using the sealed output permit
        string memory unsealedResult = FHE.sealoutput(critical, permit.publicKey);
        return unsealedResult;
    }
}
