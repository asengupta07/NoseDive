"use client"

import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Wallet, ArrowUpRight, ArrowDownLeft, Gift, Send, DollarSign, RefreshCw, Copy, ExternalLink, ChevronLeft, ChevronRight } from "lucide-react";
import { useUser } from "@/lib/user-context";
import { getPublicClient, getWalletClient } from "@/lib/wallet";
import { shortAddress, formatWeiToEth } from "@/lib/utils";
import { loadAgentPrivateKeyLocally } from "@/lib/secure-storage";
import type { Address } from "viem";
import { isAddress, parseEther, formatUnits } from "viem";

export default function WalletPage() {
  const { user } = useUser();
  const [address, setAddress] = useState<Address | undefined>();
  const [balance, setBalance] = useState<bigint | undefined>();
  const [txs, setTxs] = useState<any[]>([]);
  const [expandedHash, setExpandedHash] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingTxs, setIsLoadingTxs] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendTo, setSendTo] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [avaxPriceUsd, setAvaxPriceUsd] = useState<number | null>(null);
  const [latestBlock, setLatestBlock] = useState<bigint | null>(null);
  const [gasPrice, setGasPrice] = useState<bigint | null>(null);
  const [txType, setTxType] = useState<"normal" | "erc20">("normal");
  const [nfts, setNfts] = useState<any[]>([]);
  const [isLoadingNfts, setIsLoadingNfts] = useState(false);
  const [activeTab, setActiveTab] = useState<"tx" | "nfts">("tx");
  const [nonce, setNonce] = useState<number | null>(null);
  const nftStripRef = useRef<HTMLDivElement | null>(null);

  function formatGwei(gweiWei?: bigint | null) {
    if (gweiWei === undefined || gweiWei === null) return "-";
    return `${formatUnits(gweiWei, 9)} gwei`;
  }

  function formatUsdFromWei(wei?: bigint, price?: number | null) {
    if (wei === undefined || wei === null || !price) return "-";
    const eth = Number(formatUnits(wei, 18));
    const usd = eth * price;
    return `$${usd.toFixed(2)}`;
  }

  useEffect(() => {
    if (user?.walletAddress) {
      setAddress(user.walletAddress as Address);
    }
  }, [user?.walletAddress]);

  useEffect(() => {
    const run = async () => {
      if (!address) return;
      setIsLoading(true);
      try {
        const client = getPublicClient();
        const [bal, blockNum, gp, txCount] = await Promise.all([
          client.getBalance({ address }),
          client.getBlockNumber(),
          client.getGasPrice(),
          client.getTransactionCount({ address }),
        ]);
        setBalance(bal);
        setLatestBlock(blockNum);
        setGasPrice(gp);
        setNonce(Number(txCount));
      } catch (e: any) {
        setError(String(e?.message || e));
      } finally {
        setIsLoading(false);
      }
    };
    run();
  }, [address]);

  useEffect(() => {
    const loadTxs = async () => {
      if (!address) return;
      setIsLoadingTxs(true);
      try {
        const resp = await fetch(`/api/wallet/txs?address=${address}&type=${txType}&offset=25`);
        const json = await resp.json();
        setTxs(Array.isArray(json.result) ? json.result : []);
      } catch (e: any) {
        setError(String(e?.message || e));
      } finally {
        setIsLoadingTxs(false);
      }
    };
    loadTxs();
  }, [address, txType]);

  useEffect(() => {
    // Fetch AVAX USD price
    fetch("https://api.coingecko.com/api/v3/simple/price?ids=avalanche-2&vs_currencies=usd")
      .then((r) => r.json())
      .then((j) => setAvaxPriceUsd(j?.["avalanche-2"]?.usd ?? null))
      .catch(() => setAvaxPriceUsd(null));
  }, []);

  const txs24h = useMemo(() => {
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;
    return txs.filter((t) => t.timeStamp && now - Number(t.timeStamp) * 1000 <= dayMs).length;
  }, [txs]);

  useEffect(() => {
    const loadNfts = async () => {
      if (!address) return;
      setIsLoadingNfts(true);
      try {
        const r = await fetch(`/api/wallet/nfts?address=${address}&offset=300`);
        const j = await r.json();
        if (j.success) setNfts(j.result || []);
      } finally {
        setIsLoadingNfts(false);
      }
    };
    loadNfts();
  }, [address]);

  const onSend = async () => {
    if (!address || !sendTo || !sendAmount) return;
    setIsSending(true);
    setError(null);
    try {
      if (!isAddress(sendTo)) {
        throw new Error("Invalid recipient address");
      }
      const salt = user?.encryptionSalt || "";
      const pk = await loadAgentPrivateKeyLocally(salt);
      if (!pk) throw new Error("Private key not available locally");
      const wallet = getWalletClient(pk as `0x${string}`);
      const hash = await wallet.sendTransaction({
        account: wallet.account!,
        to: sendTo as Address,
        value: parseEther(sendAmount),
      });
      // Refresh after send
      const client = getPublicClient();
      setBalance(await client.getBalance({ address }));
      const resp = await fetch(`/api/wallet/txs?address=${address}&type=normal&offset=25`);
      const json = await resp.json();
      setTxs(Array.isArray(json.result) ? json.result : []);
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-[100rem] mx-auto px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-white text-3xl font-light">Wallet</h1>
          <p className="text-white/60">Avalanche Fuji · {address ? (
            <a href={`https://testnet.snowtrace.io/address/${address}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
              {shortAddress(address)}
            </a>
          ) : "No wallet"}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-white/10 text-white border-white/20">
            <Wallet className="w-3 h-3 mr-1" /> Avalanche C-Chain (Fuji)
          </Badge>
          {address && (
            <>
              <Button
                onClick={() => navigator.clipboard?.writeText(String(address))}
                className="bg-white/10 text-white hover:bg-white/20"
                title="Copy address"
              >
                <Copy className="w-4 h-4 mr-2" /> Copy
              </Button>
              <a
                className="inline-flex items-center bg-white/10 text-white hover:bg-white/20 px-3 py-2 rounded-md border border-white/10"
                href={`https://testnet.snowtrace.io/address/${address}`}
                target="_blank"
                rel="noopener noreferrer"
                title="Open on SnowTrace"
              >
                <ExternalLink className="w-4 h-4 mr-2" /> SnowTrace
              </a>
            </>
          )}
          <Button onClick={() => {
            if (!address) return;
            const client = getPublicClient();
            setIsLoading(true);
            Promise.all([
              client.getBalance({ address }),
              client.getBlockNumber(),
              client.getGasPrice(),
              fetch(`/api/wallet/txs?address=${address}&type=${txType}&offset=25`).then(r => r.json())
            ]).then(([bal, blockNum, gp, j]) => {
              setBalance(bal);
              setLatestBlock(blockNum);
              setGasPrice(gp);
              setTxs(Array.isArray(j.result) ? j.result : []);
            }).finally(() => setIsLoading(false));
          }} className="bg-white/10 text-white hover:bg-white/20"><RefreshCw className="w-4 h-4 mr-2"/>Refresh</Button>
        </div>
      </div>

      {/* Overview mini-cards */}
      <div className="grid grid-cols-12 gap-4">
        <Card className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wide text-white/60">Balance</div>
            <div className="text-white text-2xl font-light">{balance !== undefined ? `${formatWeiToEth(balance)} AVAX` : (isLoading ? "..." : "0")}</div>
          </CardContent>
        </Card>
        <Card className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wide text-white/60">Balance (USD)</div>
            <div className="text-white text-2xl font-light">{balance !== undefined ? ((() => {
              const val = (formatUnits(balance, 18));
              const usd = avaxPriceUsd ? (Number(val) * avaxPriceUsd) : null;
              return usd ? `$${usd.toFixed(2)}` : "-";
            })()) : "-"}</div>
          </CardContent>
        </Card>
        <Card className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wide text-white/60">View</div>
            <div className="text-white text-2xl font-light">{activeTab === "tx" ? "Transactions" : "NFTs"}</div>
          </CardContent>
        </Card>
        <Card className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wide text-white/60">Transactions</div>
            <div className="text-white text-2xl font-light">{isLoadingTxs ? "..." : txs.length}</div>
          </CardContent>
        </Card>
        <Card className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wide text-white/60">Gas Price</div>
            <div className="text-white text-2xl font-light">{gasPrice ? `${formatUnits(gasPrice, 9)} gwei` : "-"}</div>
          </CardContent>
        </Card>
        <Card className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white/5 border-white/10">
          <CardContent className="p-4">
            <div className="text-[11px] uppercase tracking-wide text-white/60">Latest Block</div>
            <div className="text-white text-2xl font-light">{latestBlock ? latestBlock.toString() : "-"}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 lg:col-span-7 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-white/70">Balances</span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-5 rounded-lg bg-white/5 border border-white/10">
                <div className="text-white/60 text-sm">AVAX Balance</div>
                <div className="text-white text-3xl font-light">{balance !== undefined ? formatWeiToEth(balance) : (isLoading ? "Loading..." : "0")}</div>
                <div className="text-white/50 text-sm mt-1">
                  {balance !== undefined ? ((() => {
                    const val = (formatUnits(balance, 18));
                    const usd = avaxPriceUsd ? (Number(val) * avaxPriceUsd) : null;
                    return usd ? `$${usd.toFixed(2)}` : "-";
                  })()) : "-"}
                </div>
                <div className="text-white/40 text-xs mt-1">Fuji</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[11px] uppercase tracking-wide text-white/60">Gas Price</div>
                  <div className="text-white text-xl">{gasPrice ? `${formatUnits(gasPrice, 9)} gwei` : "-"}</div>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[11px] uppercase tracking-wide text-white/60">Latest Block</div>
                  <div className="text-white text-xl">{latestBlock ? latestBlock.toString() : "-"}</div>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[11px] uppercase tracking-wide text-white/60">Next Nonce</div>
                  <div className="text-white text-xl">{nonce ?? "-"}</div>
                </div>
                <div className="p-4 rounded-lg bg-white/5 border border-white/10">
                  <div className="text-[11px] uppercase tracking-wide text-white/60">Tx (24h)</div>
                  <div className="text-white text-xl">{txs24h}</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-12 lg:col-span-5 bg-white/5 border-white/10 backdrop-blur-xl relative">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <span className="text-white/70">Your NFTs</span>
              <Button size="sm" variant="ghost" className="text-white" onClick={() => setActiveTab("nfts")}>View all</Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoadingNfts && <div className="text-white/60 text-sm">Loading...</div>}
            {!isLoadingNfts && nfts.length === 0 && <div className="text-white/50 text-sm">No NFTs found</div>}
            {nfts.length > 0 && (
              <div className="relative">
                <div className="flex gap-2 overflow-x-auto scrollbar-thin scrollbar-thumb-white/20 py-1" ref={nftStripRef}>
                  {nfts.slice(0, 80).map((nft) => (
                    <a
                      key={`${nft.contractAddress}-${nft.tokenID}`}
                      href={`https://testnet.snowtrace.io/token/${nft.contractAddress}?a=${nft.tokenID}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative rounded-md border border-white/10 bg-white/5 hover:bg-white/10 transition-all overflow-hidden flex-shrink-0"
                      style={{ width: 72, height: 72 }}
                      title={nft.name || `#${nft.tokenID}`}
                    >
                      <div className="w-full h-full bg-black/30 flex items-center justify-center">
                        {nft.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={nft.image} alt={nft.name || "NFT"} className="w-full h-full object-cover" />
                        ) : (
                          <div className="text-white/40 text-[10px]">No Image</div>
                        )}
                      </div>
                    </a>
                  ))}
                </div>
                <button
                  className="absolute left-0 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1 border border-white/10"
                  onClick={() => nftStripRef.current?.scrollBy({ left: -300, behavior: 'smooth' })}
                  aria-label="Scroll left"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M15.75 19.5L8.25 12l7.5-7.5"/></svg>
                </button>
                <button
                  className="absolute right-0 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full p-1 border border-white/10"
                  onClick={() => nftStripRef.current?.scrollBy({ left: 300, behavior: 'smooth' })}
                  aria-label="Scroll right"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 rotate-180"><path d="M15.75 19.5L8.25 12l7.5-7.5"/></svg>
                </button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <span className="text-white/70">Quick Actions</span>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <Input placeholder="Recipient 0x..." value={sendTo} onChange={(e) => setSendTo(e.target.value)} />
              <Input placeholder="Amount AVAX" value={sendAmount} onChange={(e) => setSendAmount(e.target.value)} />
            </div>
            <div className="flex items-center gap-2">
              <Button className="bg-gradient-to-r from-purple-400 to-pink-400 text-white hover:from-purple-500 hover:to-pink-500" onClick={onSend} disabled={isSending || !sendTo || !sendAmount}>
                <Send className="w-4 h-4 mr-2" /> {isSending ? "Sending..." : "Send AVAX"}
              </Button>
              {error && <div className="text-red-400 text-sm">{error}</div>}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <Card className="col-span-12 bg-white/5 border-white/10 backdrop-blur-xl">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button size="sm" variant="ghost" className={`text-white ${activeTab === "tx" ? "bg-white/10" : ""}`} onClick={() => setActiveTab("tx")}>Transactions</Button>
                <Button size="sm" variant="ghost" className={`text-white ${activeTab === "nfts" ? "bg-white/10" : ""}`} onClick={() => setActiveTab("nfts")}>NFTs</Button>
              </div>
              {activeTab === "tx" && (
                <div className="flex items-center gap-2 text-xs">
                  <Button size="sm" variant="ghost" className={`text-white ${txType === "normal" ? "bg-white/10" : ""}`} onClick={() => setTxType("normal")}>Native</Button>
                  <Button size="sm" variant="ghost" className={`text-white ${txType === "erc20" ? "bg-white/10" : ""}`} onClick={() => setTxType("erc20")}>ERC-20</Button>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {activeTab === "tx" && txs.length === 0 && <div className="text-white/50 text-sm">No transactions</div>}
            {activeTab === "tx" && txs.map((t) => {
              const lowerAddr = String(address || "").toLowerCase();
              const isIncoming = (t.to || "").toLowerCase() === lowerAddr;
              const success = String(t.isError || "0") === "0"; // SnowTrace/Etherscan style
              const ts = t.timeStamp ? new Date(Number(t.timeStamp) * 1000) : null;
              const gasUsed = t.gasUsed ? BigInt(t.gasUsed) : null;
              const gasPrice = t.gasPrice ? BigInt(t.gasPrice) : null;
              const feeWei = gasUsed !== null && gasPrice !== null ? gasUsed * gasPrice : null;
              return (
                <div key={t.hash} className="rounded-lg hover:bg-white/5 transition-all">
                  <button
                    className="w-full flex items-center justify-between p-2 text-left"
                    onClick={() => setExpandedHash((prev) => (prev === t.hash ? null : t.hash))}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${success ? "bg-green-400" : "bg-red-400"}`} />
                      <div className="text-white/80 text-sm">
                        {txType === "erc20" ? (
                          <>
                            {(isIncoming ? "Received" : "Sent")} {(() => {
                              const dec = Number(t.tokenDecimal || 18);
                              const amt = formatUnits(BigInt(t.value || 0), dec);
                              return `${amt} ${t.tokenSymbol || "TOKEN"}`;
                            })()}
                          </>
                        ) : (
                          <>
                            {isIncoming ? "Received" : "Sent"} {formatWeiToEth(BigInt(t.value || 0))} AVAX
                          </>
                        )}
                      </div>
                    </div>
                    <div className="text-white/50 text-xs sm:text-sm flex items-center gap-3">
                      {ts && <span>{ts.toLocaleString()}</span>}
                      <a href={`https://testnet.snowtrace.io/tx/${t.hash}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                        {shortAddress(t.hash)}
                      </a>
                    </div>
                  </button>
                  {expandedHash === t.hash && (
                    <div className="px-3 pb-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs sm:text-sm">
                        <div className="text-white/60">Status</div>
                        <div className="text-white/80">{success ? "Success" : "Failed"}</div>
                        <div className="text-white/60">Block</div>
                        <div className="text-white/80">{t.blockNumber}</div>
                        <div className="text-white/60">From</div>
                        <div className="text-white/80 truncate">
                          <a href={`https://testnet.snowtrace.io/address/${t.from}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                            {shortAddress(t.from)}
                          </a>
                        </div>
                        <div className="text-white/60">To</div>
                        <div className="text-white/80 truncate">
                          <a href={`https://testnet.snowtrace.io/address/${t.to}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                            {shortAddress(t.to)}
                          </a>
                        </div>
                        <div className="text-white/60">Nonce</div>
                        <div className="text-white/80">{t.nonce}</div>
                        <div className="text-white/60">Gas</div>
                        <div className="text-white/80">{t.gas} @ {t.gasPrice ? `${formatUnits(BigInt(t.gasPrice), 9)} gwei` : "-"}</div>
                        <div className="text-white/60">Gas Used</div>
                        <div className="text-white/80">{t.gasUsed ?? "-"}</div>
                        <div className="text-white/60">Fee</div>
                        <div className="text-white/80">{feeWei !== null ? `${formatWeiToEth(feeWei)} AVAX` : "-"}</div>
                        {t.functionName && (
                          <>
                            <div className="text-white/60">Method</div>
                            <div className="text-white/80">{t.functionName}</div>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {activeTab === "nfts" && (
              <div>
                {nfts.length === 0 && !isLoadingNfts && (
                  <div className="text-white/50 text-sm">No NFTs found</div>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {nfts.map((nft) => (
                    <a key={`${nft.contractAddress}-${nft.tokenID}`} href={`https://testnet.snowtrace.io/token/${nft.contractAddress}?a=${nft.tokenID}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 transition-all overflow-hidden">
                      <div className="w-full aspect-square bg-black/30 flex items-center justify-center">
                        {nft.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={nft.image} alt={nft.name || "NFT"} className="w-full h-full object-cover"/>
                        ) : (
                          <div className="text-white/40 text-xs">No Image</div>
                        )}
                      </div>
                      <div className="p-2">
                        <div className="text-white text-xs truncate">{nft.name || `#${nft.tokenID}`}</div>
                        <div className="text-white/50 text-[10px] truncate">{shortAddress(nft.contractAddress)}</div>
                      </div>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}



