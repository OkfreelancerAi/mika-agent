// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.24;

/**
 * @title MikaID
 * @notice One-time soulbound on-chain identity for the Mika MicroWorks economy.
 *         Non-transferable. One ID per wallet. Required before earning Rep / Agent Pass.
 */
contract MikaID {
    string public constant name = "Mika ID";
    string public constant symbol = "MIKAID";

    address public owner;
    uint256 public totalMinted;

    mapping(address => uint256) private _idOf;
    mapping(uint256 => address) private _ownerOf;
    mapping(address => bool) public minters;

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event MinterUpdated(address indexed minter, bool allowed);
    event MikaIDMinted(address indexed to, uint256 indexed tokenId);

    error NotOwner();
    error NotMinter();
    error AlreadyHasID();
    error ZeroAddress();
    error Soulbound();

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    constructor() {
        owner = msg.sender;
        minters[msg.sender] = true;
        emit OwnershipTransferred(address(0), msg.sender);
        emit MinterUpdated(msg.sender, true);
    }

    function transferOwnership(address newOwner) external onlyOwner {
        if (newOwner == address(0)) revert ZeroAddress();
        emit OwnershipTransferred(owner, newOwner);
        owner = newOwner;
    }

    function setMinter(address minter, bool allowed) external onlyOwner {
        if (minter == address(0)) revert ZeroAddress();
        minters[minter] = allowed;
        emit MinterUpdated(minter, allowed);
    }

    function mint(address to) external returns (uint256 tokenId) {
        if (!minters[msg.sender] && msg.sender != to) {
            if (!minters[msg.sender]) revert NotMinter();
        }
        if (to == address(0)) revert ZeroAddress();
        if (_idOf[to] != 0) revert AlreadyHasID();

        tokenId = ++totalMinted;
        _idOf[to] = tokenId;
        _ownerOf[tokenId] = to;

        emit MikaIDMinted(to, tokenId);
    }

    function mintSelf() external returns (uint256) {
        return this.mint(msg.sender);
    }

    function hasMikaID(address wallet) public view returns (bool) {
        return _idOf[wallet] != 0;
    }

    function idOf(address wallet) external view returns (uint256) {
        return _idOf[wallet];
    }

    function ownerOf(uint256 tokenId) external view returns (address) {
        address o = _ownerOf[tokenId];
        if (o == address(0)) revert ZeroAddress();
        return o;
    }

    function approve(address, uint256) external pure { revert Soulbound(); }
    function setApprovalForAll(address, bool) external pure { revert Soulbound(); }
    function transferFrom(address, address, uint256) external pure { revert Soulbound(); }
    function safeTransferFrom(address, address, uint256) external pure { revert Soulbound(); }
    function safeTransferFrom(address, address, uint256, bytes calldata) external pure { revert Soulbound(); }
