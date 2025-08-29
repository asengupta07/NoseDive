# NoseDiveID - Soulbound Username NFT

A soulbound token (SBT) contract that allows users to mint unique usernames for onboarding onto the NoseDive social media platform.

## Overview

NoseDiveID is an ERC721-like contract that implements soulbound token behavior, meaning tokens cannot be transferred between addresses. Each address can mint exactly one unique username, creating identifiers like `arnab.nd.avax` for the platform.

## Features

- **One Username Per Address**: Each wallet can only hold one username
- **Unique Usernames**: No duplicate usernames allowed
- **Non-Transferable**: SBT behavior prevents trading/selling
- **Username Validation**: Enforces lowercase alphanumeric + hyphen rules
- **Burnable**: Users can relinquish their username
- **Metadata Support**: On-chain token URIs with username information

## Contract Functions

### Core Functions

- `mint(string username)` - Mint a new username (one per address)
- `burn()` - Relinquish your username
- `balanceOf(address owner)` - Check if address has a username
- `ownerOfUsername(string username)` - Find owner of a username
- `labelOf(address user)` - Get full label (e.g., "arnab.nd.avax")

### View Functions

- `name()` - Contract name ("NoseDive ID")
- `symbol()` - Contract symbol ("NDID")
- `tokenURI(uint256 tokenId)` - Get metadata URI
- `nextTokenId()` - Next available token ID

## Username Rules

- **Length**: 1-32 characters
- **Characters**: Lowercase letters (a-z), numbers (0-9), hyphens (-)
- **Format**: Must start and end with alphanumeric characters
- **Examples**: `alice`, `bob123`, `user-name`, `a`

## Testing

Run the comprehensive test suite:

```bash
# Run all tests
forge test

# Run only NoseDiveID tests with verbose output
forge test --match-contract NoseDiveIDTest -vv

# Run specific test
forge test --match-test test_MintValidUsername
```

The test suite covers:

- ✅ Username validation and minting
- ✅ Duplicate prevention
- ✅ SBT behavior (non-transferable)
- ✅ Burning and re-minting
- ✅ Edge cases and error conditions
- ✅ Event emissions
- ✅ Integration scenarios

## Deployment

### Prerequisites

1. Install Foundry: `curl -L https://foundry.paradigm.xyz | bash`
2. Set environment variables in `.env`:
   ```bash
   PRIVATE_KEY=your_private_key
   RPC_URL=your_rpc_url
   CHAIN_ID=your_chain_id
   ```

### Deploy to Avalanche (Recommended)

```bash
forge script script/DeployNoseDiveID.s.sol:DeployNoseDiveIDToAvalanche \
  --rpc-url https://api.avax.network/ext/bc/C/rpc \
  --broadcast
```

### Deploy to Other Networks

```bash
# Basic deployment
forge script script/DeployNoseDiveID.s.sol:DeployNoseDiveID \
  --rpc-url $RPC_URL \
  --broadcast

# With verification instructions
forge script script/DeployNoseDiveID.s.sol:DeployNoseDiveIDWithVerification \
  --rpc-url $RPC_URL \
  --broadcast
```

## Usage Examples

### Mint a Username

```bash
# Using cast (Foundry)
cast send $CONTRACT_ADDRESS "mint(string)" "yourusername" \
  --rpc-url $RPC_URL \
  --private-key $PRIVATE_KEY

# Using ethers.js
const tx = await contract.mint("yourusername");
await tx.wait();
```

### Check Username Status

```bash
# Check if address has username
cast call $CONTRACT_ADDRESS "balanceOf(address)" $USER_ADDRESS --rpc-url $RPC_URL

# Get username for address
cast call $CONTRACT_ADDRESS "addressToUsername(address)" $USER_ADDRESS --rpc-url $RPC_URL

# Check if username is taken
cast call $CONTRACT_ADDRESS "ownerOfUsername(string)" "username" --rpc-url $RPC_URL
```

### Burn Username

```bash
cast send $CONTRACT_ADDRESS "burn()" \
  --rpc-url $RPC_URL \
  --private-key $PRIVATE_KEY
```

## Gas Estimates

### Avalanche C-Chain

- **Deployment**: ~1,500,000 gas (~0.15 AVAX at 100 gwei)
- **Mint**: ~80,000 gas (~0.008 AVAX at 100 gwei)
- **Burn**: ~50,000 gas (~0.005 AVAX at 100 gwei)

### Ethereum Mainnet

- **Deployment**: ~1,500,000 gas (~0.045 ETH at 30 gwei)
- **Mint**: ~80,000 gas (~0.0024 ETH at 30 gwei)
- **Burn**: ~50,000 gas (~0.0015 ETH at 30 gwei)

## Integration

### Frontend Integration

```typescript
import { ethers } from "ethers";
import NoseDiveIDABI from "./NoseDiveID.json";

const contract = new ethers.Contract(contractAddress, NoseDiveIDABI, signer);

// Check onboarding status
const isOnboarded = (await contract.balanceOf(userAddress)) > 0;

// Get user's label
const label = await contract.labelOf(userAddress);
// Returns: "username.nd.avax" or "" if not onboarded
```

### Backend Integration

```typescript
// Verify user has valid username
const username = await contract.addressToUsername(userAddress);
if (username !== "") {
  const fullLabel = await contract.labelOf(userAddress);
  // User is onboarded with username
} else {
  // User needs to mint username
}
```

## Security Features

- **Soulbound**: Tokens cannot be transferred or approved
- **Unique Constraint**: One username per address enforced
- **Input Validation**: Username format strictly enforced
- **No Admin Functions**: Contract is immutable after deployment
- **Reentrancy Protection**: Standard OpenZeppelin patterns

## Network Support

- ✅ **Avalanche C-Chain** (Recommended - Low fees, fast)
- ✅ **Ethereum Mainnet** (High security, high fees)
- ✅ **Polygon** (Low fees, EVM compatible)
- ✅ **Arbitrum One** (Low fees, fast, EVM compatible)
- ✅ **Any EVM-compatible network**

## Development

### Project Structure

```
sbt/
├── src/
│   └── NoseDiveID.sol          # Main contract
├── test/
│   └── NoseDiveID.t.sol        # Test suite
├── script/
│   ├── DeployNoseDiveID.s.sol  # Deployment scripts
│   └── ExampleUsage.s.sol      # Usage examples
├── foundry.toml                 # Foundry configuration
└── README.md                    # This file
```

### Building

```bash
# Compile contracts
forge build

# Run tests
forge test

# Generate documentation
forge doc
```

## License

UNLICENSED - All rights reserved.

## Support

For questions or issues:

1. Check the test suite for usage examples
2. Review the deployment guide in `DEPLOYMENT.md`
3. Examine the contract source code for implementation details

---

**Note**: This contract is designed for the NoseDive social media platform. Users must hold a valid username NFT to be considered onboarded onto the platform.
