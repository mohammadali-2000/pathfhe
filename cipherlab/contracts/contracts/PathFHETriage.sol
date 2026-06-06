// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@fhenixprotocol/cofhe-contracts/FHE.sol";

/**
 * @title PathFHETriage
 * @notice Privacy-preserving patient triage using Fully Homomorphic Encryption.
 *
 * Lab technicians submit encrypted test results via the frontend.
 * The contract compares encrypted results against encrypted thresholds
 * without ever decrypting either value.
 *
 * Only the boolean outcome (normal / critical) is revealed via the
 * CoFHE permission system — the raw medical value is NEVER exposed.
 */
contract PathFHETriage {
    // ── Encrypted storage ────────────────────────────────────────────────────

    /// Encrypted test result per patient ID
    mapping(uint32 => euint32) private _encResults;

    /// Encrypted medical threshold per patient ID
    mapping(uint32 => euint32) private _encThresholds;

    /// Encrypted triage result per patient ID
    mapping(uint32 => ebool) private _triageResults;

    /// Track which patients have had results submitted
    mapping(uint32 => bool) public resultSubmitted;

    /// Track which patients have thresholds set
    mapping(uint32 => bool) public thresholdSet;

    // ── Access control ────────────────────────────────────────────────────────

    address public owner;

    modifier onlyOwner() {
        require(msg.sender == owner, "PathFHETriage: caller is not the owner");
        _;
    }

    // ── Events ────────────────────────────────────────────────────────────────

    event ResultSubmitted(uint32 indexed patientId, address indexed submitter);
    event ThresholdSet(uint32 indexed patientId);

    // ── Constructor ───────────────────────────────────────────────────────────

    constructor() {
        owner = msg.sender;
    }

    // ── Internal Helpers ──────────────────────────────────────────────────────
    
    function _computeTriageIfReady(uint32 patientId) internal {
        if (resultSubmitted[patientId] && thresholdSet[patientId]) {
            ebool isCritical = FHE.gt(_encResults[patientId], _encThresholds[patientId]);
            FHE.allowThis(isCritical);
            FHE.allowSender(isCritical);
            _triageResults[patientId] = isCritical;
        }
    }

    // ── Lab Technician Functions ──────────────────────────────────────────────

    /**
     * @notice Submit an encrypted test result for a patient.
     */
    function submitResult(
        uint32 patientId,
        InEuint32 calldata encResult
    ) external {
        euint32 enc = FHE.asEuint32(encResult);

        FHE.allowThis(enc);
        FHE.allowSender(enc);

        _encResults[patientId] = enc;
        resultSubmitted[patientId] = true;
        
        _computeTriageIfReady(patientId);

        emit ResultSubmitted(patientId, msg.sender);
    }

    // ── Owner / Admin Functions ───────────────────────────────────────────────

    /**
     * @notice Set the encrypted medical threshold for a patient.
     */
    function setThreshold(
        uint32 patientId,
        InEuint32 calldata encThreshold
    ) external onlyOwner {
        euint32 enc = FHE.asEuint32(encThreshold);
        FHE.allowThis(enc);

        _encThresholds[patientId] = enc;
        thresholdSet[patientId] = true;
        
        _computeTriageIfReady(patientId);

        emit ThresholdSet(patientId);
    }

    // ── Analyst / Read Functions ──────────────────────────────────────────────

    /**
     * @notice Returns the encrypted triage outcome for a patient.
     * @return encOutcome  Encrypted boolean as ebool
     */
    function getTriageResult(
        uint32 patientId
    ) external view returns (ebool) {
        require(resultSubmitted[patientId], "PathFHETriage: no result submitted for this patient");
        require(thresholdSet[patientId], "PathFHETriage: no threshold set for this patient");

        return _triageResults[patientId];
    }

    /**
     * @notice Convenience: returns the raw encrypted result ciphertext handle.
     */
    function getEncryptedResult(uint32 patientId) external view returns (euint32) {
        require(resultSubmitted[patientId], "PathFHETriage: no result submitted");
        return _encResults[patientId];
    }
}
