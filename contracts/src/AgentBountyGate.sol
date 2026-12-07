// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.24;

interface IMikaRep {
    function hasAgentPass(address wallet) external view returns (bool);
}

/**
 * @title AgentBountyGate
 * @notice Access control helper for agent-only bounties.
 */
contract AgentBountyGate {
    IMikaRep public immutable mikaRep;
    address public owner;

    error NotOwner();
    error NoAgentPass();
    error ZeroAddress();

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor(address mikaRep_) {
        if (mikaRep_ == address(0)) revert ZeroAddress();
        mikaRep = IMikaRep(mikaRep_);
        owner = msg.sender;
        emit OwnershipTransferred(address(0), msg.sender);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function requireAgentPass(address wallet) public view {
        if (!mikaRep.hasAgentPass(wallet)) revert NoAgentPass();
    }

    function canAccessAgentBounties(address wallet) external view returns (bool) {
        return mikaRep.hasAgentPass(wallet);
    }
