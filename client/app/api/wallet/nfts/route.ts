import { NextRequest } from "next/server";
import { createPublicClient, http } from "viem";
import { avalancheFuji } from "viem/chains";

const SNOWTRACE_API = process.env.SNOWTRACE_API || process.env.NEXT_PUBLIC_SNOWTRACE_API;
const SNOWTRACE_KEY = process.env.SNOWTRACE_KEY || process.env.NEXT_PUBLIC_SNOWTRACE_KEY;

const ERC721_ABI = [
  {
    constant: true,
    inputs: [{ name: "tokenId", type: "uint256" }],
    name: "tokenURI",
    outputs: [{ name: "", type: "string" }],
    payable: false,
    stateMutability: "view",
    type: "function",
  },
];

function resolveIpfs(uri?: string | null): string | null {
  if (!uri) return null;
  if (uri.startsWith("ipfs://")) {
    const path = uri.replace("ipfs://", "");
    return `https://ipfs.io/ipfs/${path}`;
  }
  if (uri.startsWith("ar://")) {
    return `https://arweave.net/${uri.slice(5)}`;
  }
  return uri;
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const address = searchParams.get("address");
    const offset = Number(searchParams.get("offset") || 100);
    if (!address) return Response.json({ success: false, error: "address required" }, { status: 400 });

    const base = SNOWTRACE_API || "https://api-testnet.snowtrace.io/api";
    const url = new URL(base);
    url.searchParams.set("module", "account");
    url.searchParams.set("action", "tokennfttx");
    url.searchParams.set("address", address);
    url.searchParams.set("startblock", "0");
    url.searchParams.set("endblock", "99999999");
    url.searchParams.set("page", "1");
    url.searchParams.set("offset", String(offset));
    url.searchParams.set("sort", "asc");
    if (SNOWTRACE_KEY) url.searchParams.set("apikey", SNOWTRACE_KEY);

    const txResp = await fetch(url.toString(), { cache: "no-store" });
    const txJson = await txResp.json();
    const transfers = Array.isArray(txJson.result) ? txJson.result : [];

    // Compute ownership by final state for each (contract, tokenID)
    type Key = string;
    const ownership = new Map<Key, boolean>();
    const meta = new Map<Key, { contractAddress: `0x${string}`; tokenID: string; tokenName?: string; tokenSymbol?: string }>();
    for (const t of transfers) {
      const key = `${t.contractAddress.toLowerCase()}-${t.tokenID}`;
      meta.set(key, {
        contractAddress: t.contractAddress,
        tokenID: t.tokenID,
        tokenName: t.tokenName,
        tokenSymbol: t.tokenSymbol,
      });
      if ((t.to || "").toLowerCase() === address.toLowerCase()) {
        ownership.set(key, true);
      }
      if ((t.from || "").toLowerCase() === address.toLowerCase()) {
        ownership.set(key, false);
      }
    }

    const owned = [...ownership.entries()].filter(([, isOwned]) => isOwned).map(([key]) => meta.get(key)!).filter(Boolean);

    const client = createPublicClient({
      chain: avalancheFuji,
      transport: http(process.env.NEXT_PUBLIC_AVAX_FUJI_RPC || "https://api.avax-test.network/ext/bc/C/rpc"),
    });

    const results: any[] = [];
    for (const item of owned.slice(0, 50)) {
      try {
        const tokenUri = await client.readContract({
          address: item.contractAddress,
          abi: ERC721_ABI as any,
          functionName: "tokenURI",
          args: [BigInt(item.tokenID)],
        });
        const uri = resolveIpfs(String(tokenUri));
        let metadata: any = null;
        if (uri) {
          const res = await fetch(uri);
          if (res.ok) {
            metadata = await res.json().catch(() => null);
          }
        }
        const image = resolveIpfs(metadata?.image || metadata?.image_url || null);
        results.push({
          contractAddress: item.contractAddress,
          tokenID: item.tokenID,
          tokenName: item.tokenName,
          tokenSymbol: item.tokenSymbol,
          tokenURI: uri,
          name: metadata?.name || `${item.tokenName} #${item.tokenID}`,
          description: metadata?.description || null,
          image,
        });
      } catch {
        results.push({
          contractAddress: item.contractAddress,
          tokenID: item.tokenID,
          tokenName: item.tokenName,
          tokenSymbol: item.tokenSymbol,
          tokenURI: null,
          name: `${item.tokenName} #${item.tokenID}`,
          description: null,
          image: null,
        });
      }
    }

    return Response.json({ success: true, result: results });
  } catch (e: any) {
    return Response.json({ success: false, error: String(e?.message || e) }, { status: 500 });
  }
}


