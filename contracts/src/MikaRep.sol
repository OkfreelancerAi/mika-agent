// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.24;

interface IMikaID {
    function hasMikaID(address wallet) external view returns (bool);
}

/**
 * @title MikaRep
 * @notice Settlement-linked reputation counter.
 *         Only authorized settlers can increase Rep.
 *         Agent Pass = has Mika ID + Rep >= threshold.
 */
contract MikaRep {
    IMikaID public immutable mikaId;
    address public owner;

    uint256 public agentPassThreshold = 10;

    mapping(address => uint256) public repScore;
    mapping(address => bool) public settlers;
    mapping(bytes32 => bool) public usedReceipt;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event SettlerUpdated(address indexed settler, bool allowed);
    event ThresholdUpdated(uint256 oldThreshold, uint256 newThreshold);
    event RepIncreased(address indexed wallet, uint256 amount, uint256 newScore, bytes32 indexed receiptId);

    error NotOwner();
    error NotSettler();
    error ZeroAddress();
    error NoMikaID();
    error ReceiptUsed();
    error ZeroAmount();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlySettler() {
        if (!settlers[msg.sender]) revert NotSettler();
        _;
    }

    constructor(address mikaId_) {
        if (mikaId_ == address(0)) revert ZeroAddress();
        mikaId = IMikaID(mikaId_);
        owner = msg.sender;
        settlers[msg.sender] = true;
        emit OwnershipTransferred(address(0), msg.sender);
        emit SettlerUpdated(msg.sender, true);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function setSettler(address settler, bool allowed) external onlyOwner {
        if (settler == address(0)) revert ZeroAddress();
        settlers[settler] = allowed;
        emit SettlerUpdated(settler, allowed);
    }

    function setAgentPassThreshold(uint256 newThreshold) external onlyOwner {
        emit ThresholdUpdated(agentPassThreshold, newThreshold);
        agentPassThreshold = newThreshold;
    }

    function increaseRep(address wallet, uint256 amount, bytes32 receiptId) external onlySettler {
        if (wallet == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();
        if (!mikaId.hasMikaID(wallet)) revert NoMikaID();
        if (usedReceipt[receiptId]) revert ReceiptUsed();

        usedReceipt[receiptId] = true;
        repScore[wallet] += amount;

        emit RepIncreased(wallet, amount, repScore[wallet], receiptId);
    }

    function hasAgentPass(address wallet) public view returns (bool) {
        return mikaId.hasMikaID(wallet) && repScore[wallet] >= agentPassThreshold;
    }

    function getStatus(address wallet) external view returns (bool hasId, uint256 rep, bool pass, uint256 threshold) {
        hasId = mikaId.hasMikaID(wallet);
        rep = repScore[wallet];
        threshold = agentPassThreshold;
        pass = hasId && rep >= threshold;
    }
