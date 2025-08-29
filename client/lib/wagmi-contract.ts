import { useContractRead, useContractWrite, useWaitForTransactionReceipt } from 'wagmi';
import { NOSEDIVE_ID_ABI, NOSEDIVE_ID_ADDRESS } from './abi';
import { Address } from 'viem';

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
  const { data, writeContract, isPending, error } = useContractWrite();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: data,
  });

  const mint = (username: string) => {
    if (!writeContract) return;
    writeContract({
      address: NOSEDIVE_ID_ADDRESS,
      abi: NOSEDIVE_ID_ABI,
      functionName: 'mint',
      args: [username],
    });
  };

  return {
    mint,
    isPending,
    isConfirming,
    isSuccess,
    error,
    hash: data,
  };
}

/**
 * Hook for reading user's label
 */
export function useUserLabel(userAddress: Address | undefined) {
  const { data: label, isLoading, error } = useContractRead({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'labelOf',
    args: userAddress ? [userAddress] : undefined,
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
  const { data: username, isLoading, error } = useContractRead({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'addressToUsername',
    args: userAddress ? [userAddress] : undefined,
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
  const { data: balance, isLoading, error } = useContractRead({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'balanceOf',
    args: userAddress ? [userAddress] : undefined,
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
  const { data: tokenId, isLoading, error } = useContractRead({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'usernameToTokenId',
    args: username ? [username] : undefined,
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
  const { data: uri, isLoading, error } = useContractRead({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'tokenURI',
    args: tokenId !== undefined ? [tokenId] : undefined,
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
  const { data: name, isLoading: isNameLoading } = useContractRead({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'name',
  });

  const { data: symbol, isLoading: isSymbolLoading } = useContractRead({
    address: NOSEDIVE_ID_ADDRESS,
    abi: NOSEDIVE_ID_ABI,
    functionName: 'symbol',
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
