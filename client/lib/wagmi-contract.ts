import { useReadContract, useWriteContract, useWaitForTransactionReceipt, useSimulateContract } from 'wagmi';
import { NOSEDIVE_ID_ABI, NOSEDIVE_ID_ADDRESS } from './abi';
import { Address } from 'viem';
import { avalancheFuji } from 'viem/chains';

export interface MintResult {
  success: boolean;
  tokenId?: string;
  transactionHash?: string;
  error?: string;
  label?: string;
}

/**
 * Hook for minting a NoseDive ID NFT
 */
export function useMintNoseDiveID() {
  const { data, writeContract, isPending, error } = useWriteContract();

  const { 
    isLoading: isConfirming, 
    isSuccess, 
    isError: isReceiptError,
    error: receiptError 
  } = useWaitForTransactionReceipt({
    hash: data,
  });

  // Simulate the transaction to catch potential issues
  const { data: simulationData, error: simulationError, isSuccess: isSimulationSuccess } = useSimulateContract({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'mint',
    args: ['test'], // We'll update this dynamically
    chainId: avalancheFuji.id,
    query: {
      enabled: false, // Disabled by default
    },
  });

  const mint = (username: string, userAddress?: Address) => {
    if (!writeContract) {
      console.error('writeContract is not available');
      return;
    }
    
    console.log('=== MINTING DEBUG INFO ===');
    console.log('Username:', username);
    console.log('User address:', userAddress);
    console.log('Contract address:', NOSEDIVE_ID_ADDRESS);
    console.log('Contract address type:', typeof NOSEDIVE_ID_ADDRESS);
    console.log('Chain ID:', avalancheFuji.id);
    console.log('Environment variable:', process.env.NEXT_PUBLIC_NOSEDIVE_ID_ADDRESS);
    console.log('========================');
    
    if (!NOSEDIVE_ID_ADDRESS) {
      console.error('Contract address is undefined! Check NEXT_PUBLIC_NOSEDIVE_ID_ADDRESS environment variable');
      return;
    }

    // Check if username is valid format
    if (!username || username.length < 1 || username.length > 32) {
      console.error('Username length invalid:', username?.length);
      return;
    }

    // Check if username contains only valid characters
    // Contract only allows: lowercase letters, numbers, hyphens
    // Must start and end with alphanumeric (no hyphens at start/end)
    const validUsernameRegex = /^[a-z0-9][a-z0-9-]*[a-z0-9]$/;
    if (!validUsernameRegex.test(username)) {
      console.error('Username format invalid:', username);
      console.error('Username must contain only lowercase letters, numbers, and hyphens');
      console.error('Username must start and end with alphanumeric characters (no hyphens at start/end)');
      console.error('Valid examples: "alice", "bob123", "user-name", "test123"');
      console.error('Invalid examples: "user_name", "-username", "username-", "_user"');
      return;
    }
    
    console.log('Username validation passed, proceeding with mint...');
    
    writeContract({
      address: NOSEDIVE_ID_ADDRESS,
      abi: NOSEDIVE_ID_ABI,
      functionName: 'mint',
      args: [username],
      chainId: avalancheFuji.id, // Explicitly use Fuji testnet
    });
  };

  // Format error for better user experience
  const formatError = (error: any, receiptError?: any): string => {
    // Check receipt error first (on-chain failure)
    if (receiptError) {
      console.log('Receipt error detected:', receiptError);
      return 'Transaction failed on-chain. This usually means the contract reverted or there was insufficient gas. Check your wallet for more details.';
    }
    
    if (!error) return '';
    
    console.log('Raw write error object:', error);
    
    // Handle different error types
    if (error.name === 'UserRejectedRequestError') {
      return 'Transaction was rejected by user';
    }
    
    if (error.name === 'InsufficientFundsError') {
      return 'Insufficient funds for gas fees';
    }
    
    if (error.name === 'ContractFunctionExecutionError') {
      // Extract contract error details
      const contractError = error.details || error.message || '';
      
      // Map common contract errors to user-friendly messages
      if (contractError.includes('AlreadyHasUsername')) {
        return 'You already have a username minted';
      }
      if (contractError.includes('UsernameTaken')) {
        return 'This username is already taken by another user';
      }
      if (contractError.includes('InvalidUsername')) {
        return 'Invalid username format. Username must be 1-32 characters, lowercase letters, numbers, and hyphens only, starting and ending with alphanumeric characters';
      }
      if (contractError.includes('NonTransferable')) {
        return 'This NFT cannot be transferred';
      }
      
      return `Contract error: ${contractError}`;
    }
    
    if (error.name === 'TransactionExecutionError') {
      return `Transaction failed: ${error.details || error.message || 'Unknown error'}`;
    }
    
    if (error.name === 'SwitchChainError') {
      return 'Please switch to Fuji testnet to continue';
    }
    
    if (error.name === 'DisconnectedError') {
      return 'Wallet is disconnected. Please reconnect your wallet';
    }
    
    // Generic error handling
    if (error.message) {
      return error.message;
    }
    
    if (error.details) {
      return error.details;
    }
    
    return 'An unexpected error occurred during minting';
  };

  return {
    mint,
    isPending,
    isConfirming,
    isSuccess,
    error,
    isReceiptError,
    receiptError,
    formattedError: formatError(error, receiptError),
    hash: data,
    // Add simulation data for debugging
    simulationData,
    simulationError,
    isSimulationSuccess,
  };
}

/**
 * Hook for reading user's label
 */
export function useUserLabel(userAddress: Address | undefined) {
  const { data: label, isLoading, error } = useReadContract({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'labelOf',
    args: userAddress ? [userAddress] : undefined,
    chainId: avalancheFuji.id, // Explicitly use Fuji testnet
    query: {
      enabled: !!userAddress,
    },
  });

  return {
    label: label as string,
    isLoading,
    error,
  };
}

/**
 * Hook for reading user's username
 */
export function useUserUsername(userAddress: Address | undefined) {
  const { data: username, isLoading, error } = useReadContract({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'addressToUsername',
    args: userAddress ? [userAddress] : undefined,
    chainId: avalancheFuji.id, // Explicitly use Fuji testnet
    query: {
      enabled: !!userAddress,
    },
  });

  return {
    username: username as string,
    isLoading,
    error,
  };
}

/**
 * Hook for reading user's balance
 */
export function useUserBalance(userAddress: Address | undefined) {
  const { data: balance, isLoading, error } = useReadContract({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'balanceOf',
    args: userAddress ? [userAddress] : undefined,
    chainId: avalancheFuji.id, // Explicitly use Fuji testnet
    query: {
      enabled: !!userAddress,
    },
  });

  return {
    balance: balance as bigint,
    isLoading,
    error,
  };
}

/**
 * Hook for checking if username is taken
 */
export function useUsernameAvailability(username: string | undefined) {
  const { data: tokenId, isLoading, error } = useReadContract({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'usernameToTokenId',
    args: username ? [username] : undefined,
    chainId: avalancheFuji.id, // Explicitly use Fuji testnet
    query: {
      enabled: !!username,
    },
  });

  return {
    isTaken: tokenId && tokenId > 0,
    tokenId: tokenId as bigint,
    isLoading,
    error,
  };
}

/**
 * Hook for reading token URI
 */
export function useTokenURI(tokenId: bigint | undefined) {
  const { data: uri, isLoading, error } = useReadContract({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'tokenURI',
    args: tokenId !== undefined ? [tokenId] : undefined,
    chainId: avalancheFuji.id, // Explicitly use Fuji testnet
    query: {
      enabled: tokenId !== undefined,
    },
  });

  return {
    uri: uri as string,
    isLoading,
    error,
  };
}

/**
 * Hook for reading contract metadata
 */
export function useContractMetadata() {
  const { data: name, isLoading: isNameLoading } = useReadContract({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'name',
    chainId: avalancheFuji.id, // Explicitly use Fuji testnet
  });

  const { data: symbol, isLoading: isSymbolLoading } = useReadContract({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'symbol',
    chainId: avalancheFuji.id, // Explicitly use Fuji testnet
  });

  return {
    name: name as string,
    symbol: symbol as string,
    isLoading: isNameLoading || isSymbolLoading,
  };
}

/**
 * Validates a username according to the contract rules
 */
export function validateUsername(username: string): boolean {
  // Contract validation rules:
  // - Length: 1-32 characters
  // - Must start and end with alphanumeric [a-z0-9]
  // - Can contain [a-z0-9-] in between
  
  if (username.length < 1 || username.length > 32) {
    return false;
  }

  // Must start with alphanumeric
  if (!/^[a-z0-9]/.test(username)) {
    return false;
  }

  // Must end with alphanumeric
  if (!/[a-z0-9]$/.test(username)) {
    return false;
  }

  return true;
}
