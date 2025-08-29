// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.13;

/// @title NoseDiveID - Soulbound username NFT for onboarding
/// @notice Mints a non-transferable ERC721-like token bound to an address and a unique username.
/// Each address may mint exactly one username. Transfers and approvals are disabled.
contract NoseDiveID {
    // ERC721-like events for broad wallet/indexer compatibility
    event Transfer(
        address indexed from,
        address indexed to,
        uint256 indexed tokenId
    );
    event Approval(
        address indexed owner,
        address indexed approved,
        uint256 indexed tokenId
    );
    event ApprovalForAll(
        address indexed owner,
        address indexed operator,
        bool approved
    );

    string public constant name = "NoseDive ID";
    string public constant symbol = "NDID";

    // Simple storage needed for a minimal ERC721-like
    mapping(uint256 => address) private _owners;
    mapping(address => uint256) private _balances;

    // Username management
    // We store the raw username provided; callers must pass lowercase if they want case-insensitive uniqueness.
    mapping(string => uint256) public usernameToTokenId; // 0 means unassigned
    mapping(address => string) public addressToUsername; // empty means unassigned

    uint256 public nextTokenId = 1;

    // Errors
    error NonTransferable();
    error AlreadyHasUsername();
    error UsernameTaken();
    error InvalidUsername();
    error NonexistentToken();

    /// @notice Returns the number of tokens owned by `owner` (0 or 1 in this SBT).
    function balanceOf(address owner) public view returns (uint256) {
        require(owner != address(0), "ZeroAddress");
        return _balances[owner];
    }

    /// @notice Returns the owner of `tokenId`.
    function ownerOf(uint256 tokenId) public view returns (address) {
        address owner = _owners[tokenId];
        if (owner == address(0)) revert NonexistentToken();
        return owner;
    }

    /// @notice Resolve a username to its owner address.
    function ownerOfUsername(
        string memory username
    ) public view returns (address) {
        uint256 tokenId = usernameToTokenId[username];
        if (tokenId == 0) return address(0);
        return _owners[tokenId];
    }

    /// @notice Returns the full label that this username represents, e.g., "arnab.nd.avax".
    function labelOf(address user) public view returns (string memory) {
        string memory username = addressToUsername[user];
        if (bytes(username).length == 0) return "";
        return string(abi.encodePacked(username, ".nd.avax"));
    }

    /// @notice Mint a new soulbound username token. One per address. Username must be unique.
    /// @dev For simplicity, we recommend passing lowercase [a-z0-9-] usernames.
    function mint(string calldata username) external returns (uint256 tokenId) {
        if (
            _balances[msg.sender] != 0 ||
            bytes(addressToUsername[msg.sender]).length != 0
        ) {
            revert AlreadyHasUsername();
        }
        if (!_isValidUsername(username)) revert InvalidUsername();
        if (usernameToTokenId[username] != 0) revert UsernameTaken();

        tokenId = nextTokenId++;
        _owners[tokenId] = msg.sender;
        _balances[msg.sender] = 1;
        usernameToTokenId[username] = tokenId;
        addressToUsername[msg.sender] = username;

        emit Transfer(address(0), msg.sender, tokenId);
    }

    /// @notice Allow the current holder to burn their SBT (freeing the username).
    function burn() external {
        if (_balances[msg.sender] == 0) revert NonexistentToken();
        string memory username = addressToUsername[msg.sender];
        uint256 tokenId = usernameToTokenId[username];

        delete _owners[tokenId];
        delete usernameToTokenId[username];
        delete addressToUsername[msg.sender];
        _balances[msg.sender] = 0;

        emit Transfer(msg.sender, address(0), tokenId);
    }

    // ------- Non-transferable behavior (SBT) -------
    function approve(address /*to*/, uint256 /*tokenId*/) external pure {
        revert NonTransferable();
    }

    function getApproved(uint256 /*tokenId*/) external pure returns (address) {
        return address(0);
    }

    function setApprovalForAll(
        address /*operator*/,
        bool /*approved*/
    ) external pure {
        revert NonTransferable();
    }

    function isApprovedForAll(
        address /*owner*/,
        address /*operator*/
    ) external pure returns (bool) {
        return false;
    }

    function transferFrom(
        address /*from*/,
        address /*to*/,
        uint256 /*tokenId*/
    ) public pure {
        revert NonTransferable();
    }

    function safeTransferFrom(
        address /*from*/,
        address /*to*/,
        uint256 /*tokenId*/
    ) external pure {
        revert NonTransferable();
    }

    function safeTransferFrom(
        address /*from*/,
        address /*to*/,
        uint256 /*tokenId*/,
        bytes calldata /*data*/
    ) external pure {
        revert NonTransferable();
    }

    /// @notice Optional metadata: returns a minimal data: URI with the full label as name.
    function tokenURI(uint256 tokenId) external view returns (string memory) {
        address owner = _owners[tokenId];
        if (owner == address(0)) revert NonexistentToken();
        string memory username = addressToUsername[owner];
        string memory full = string(abi.encodePacked(username, ".nd.avax"));
        string memory json = string(
            abi.encodePacked(
                '{"name":"',
                full,
                '","description":"NoseDive soulbound username.","attributes":[{"trait_type":"Username","value":"',
                username,
                '"}]}'
            )
        );
        return string(abi.encodePacked("data:application/json;utf8,", json));
    }

    // ------- Internal helpers -------
    function _isValidUsername(
        string memory username
    ) internal pure returns (bool) {
        bytes memory u = bytes(username);
        if (u.length < 1 || u.length > 32) return false;
        // allow [a-z0-9-], must start with [a-z0-9], must end with [a-z0-9]
        if (!_isAlphaNum(u[0]) || !_isAlphaNum(u[u.length - 1])) return false;
        for (uint256 i = 0; i < u.length; i++) {
            bytes1 c = u[i];
            if (_isAlphaNum(c)) continue;
            if (c == 0x2d) continue; // '-'
            return false;
        }
        return true;
    }

    function _isAlphaNum(bytes1 c) private pure returns (bool) {
        return (c >= 0x30 && c <= 0x39) || (c >= 0x61 && c <= 0x7a); // 0-9 // a-z
    }
}
