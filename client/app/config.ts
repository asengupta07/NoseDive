import { createConfig, http, cookieStorage, createStorage } from "wagmi";
import { avalanche, avalancheFuji } from "viem/chains";

export function getConfig() {
  return createConfig({
    chains: [avalancheFuji, avalanche], // Fuji first (default)
    ssr: true,
    storage: createStorage({
      storage: cookieStorage,
    }),
    transports: {
      [avalancheFuji.id]: http(), // Fuji testnet
      [avalanche.id]: http(), // Mainnet
    },
  });
}