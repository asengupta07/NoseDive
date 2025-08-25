import { createConfig, http, cookieStorage, createStorage } from "wagmi";
import { avalanche, avalancheFuji } from "viem/chains";

export function getConfig() {
  return createConfig({
    chains: [avalanche, avalancheFuji ],
    ssr: true,
    storage: createStorage({
      storage: cookieStorage,
    }),
    transports: {
      [avalanche.id]: http(
      ),
      [avalancheFuji.id]: http(
      ),
    },
  });
}