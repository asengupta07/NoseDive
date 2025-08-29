# NoseDiveID Contract Deployment Guide

This guide explains how to deploy the NoseDiveID soulbound token contract to various networks.

## Prerequisites

1. **Foundry Installation**: Make sure you have Foundry installed

   ```bash
   curl -L https://foundry.paradigm.xyz | bash
   foundryup
   ```

2. **Environment Variables**: Create a `.env` file in the project root:
   ```bash
   PRIVATE_KEY=your_private_key_here
   RPC_URL=your_rpc_url_here
   CHAIN_ID=your_chain_id_here
   EXPLORER_URL=your_explorer_url_here
   ```

## Network Configurations

### Avalanche C-Chain (Recommended)

- **RPC URL**: `https://api.avax.network/ext/bc/C/rpc`
- **Chain ID**: `43114`
- **Explorer**: `https://snowtrace.io`
- **Gas Token**: AVAX

### Ethereum Mainnet

- **RPC URL**: `https://eth.llamarpc.com`
- **Chain ID**: `1`
- **Explorer**: `https://etherscan.io`
- **Gas Token**: ETH

### Polygon

- **RPC URL**: `https://polygon-rpc.com`
- **Chain ID**: `137`
- **Explorer**: `https://polygonscan.com`
- **Gas Token**: MATIC

### Arbitrum One

- **RPC URL**: `https://arb1.arbitrum.io/rpc`
- **Chain ID**: `42161`
- **Explorer**: `https://arbiscan.io`
- **Gas Token**: ETH

## Deployment Commands

### 1. Basic Deployment

```bash
# Deploy to any network
forge script script/DeployNoseDiveID.s.sol:DeployNoseDiveID --rpc-url $RPC_URL --broadcast --verify
```

### 2. Deployment with Verification

```bash
# Deploy with verification instructions
forge script script/DeployNoseDiveID.s.sol:DeployNoseDiveIDWithVerification --rpc-url $RPC_URL --broadcast
```

### 3. Avalanche-Specific Deployment

```bash
# Deploy to Avalanche C-Chain
forge script script/DeployNoseDiveID.s.sol:DeployNoseDiveIDToAvalanche --rpc-url https://api.avax.network/ext/bc/C/rpc --broadcast
```

## Post-Deployment Steps

### 1. Contract Verification

After deployment, verify your contract on the block explorer:

**For Avalanche (Snowtrace):**

```bash
forge verify-contract \
  --chain-id 43114 \
  --etherscan-api-key $SNOWTRACE_API_KEY \
  --compiler-version 0.8.20 \
  $CONTRACT_ADDRESS \
  src/NoseDiveID.sol:NoseDiveID
```

**For Ethereum (Etherscan):**

```bash
forge verify-contract \
  --chain-id 1 \
  --etherscan-api-key $ETHERSCAN_API_KEY \
  --compiler-version 0.8.20 \
  $CONTRACT_ADDRESS \
  src/NoseDiveID.sol:NoseDiveID
```

### 2. Test the Contract

After deployment, test the basic functionality:

```bash
# Check contract details
cast call $CONTRACT_ADDRESS "name()" --rpc-url $RPC_URL
cast call $CONTRACT_ADDRESS "symbol()" --rpc-url $RPC_URL

# Mint a test username (replace with your address)
cast send $CONTRACT_ADDRESS "mint(string)" "testuser" --rpc-url $RPC_URL --private-key $PRIVATE_KEY
```

## Gas Estimation

### Avalanche C-Chain

- **Deployment**: ~1,500,000 gas (~0.15 AVAX at 100 gwei)
- **Mint**: ~80,000 gas (~0.008 AVAX at 100 gwei)
- **Burn**: ~50,000 gas (~0.005 AVAX at 100 gwei)

### Ethereum Mainnet

- **Deployment**: ~1,500,000 gas (~0.045 ETH at 30 gwei)
- **Mint**: ~80,000 gas (~0.0024 ETH at 30 gwei)
- **Burn**: ~50,000 gas (~0.0015 ETH at 30 gwei)

## Security Considerations

1. **Private Key Security**: Never commit your private key to version control
2. **Testnet First**: Always test on testnet before mainnet deployment
3. **Gas Limits**: Set appropriate gas limits for your target network
4. **Contract Verification**: Always verify your contract after deployment

## Troubleshooting

### Common Issues

1. **Insufficient Gas**: Increase gas limit or reduce gas price
2. **Nonce Issues**: Check your account nonce on the target network
3. **RPC Errors**: Verify your RPC endpoint is working
4. **Verification Failures**: Ensure compiler version matches deployment

### Getting Help

- Check Foundry documentation: https://book.getfoundry.sh/
- Review Solidity documentation: https://docs.soliditylang.org/
- Network-specific documentation (e.g., Avalanche docs)

## Contract Addresses

After deployment, save your contract addresses:

```bash
# Example for Avalanche
echo "NoseDiveID Contract: $CONTRACT_ADDRESS" >> deployed_addresses.txt
echo "Network: Avalanche C-Chain" >> deployed_addresses.txt
echo "Deployment Date: $(date)" >> deployed_addresses.txt
```

## Integration with Frontend

Once deployed, you can integrate the contract with your frontend:

```typescript
// Example contract interaction
const contract = new ethers.Contract(contractAddress, contractABI, signer);

// Mint a username
const tx = await contract.mint("username");
await tx.wait();

// Check if user has a username
const hasUsername = (await contract.balanceOf(userAddress)) > 0;
```
