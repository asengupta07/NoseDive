import { NextRequest } from "next/server";

const SNOWTRACE_API = process.env.SNOWTRACE_API || process.env.NEXT_PUBLIC_SNOWTRACE_API;
const SNOWTRACE_KEY = process.env.SNOWTRACE_KEY || process.env.NEXT_PUBLIC_SNOWTRACE_KEY;

// Proxy to SnowTrace list normal/erc20 txs for an address on Fuji
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const address = searchParams.get("address");
    const type = searchParams.get("type") || "normal"; // normal | erc20
    const page = Number(searchParams.get("page") || 1);
    const offset = Number(searchParams.get("offset") || 25);

    if (!address) {
      return Response.json({ success: false, error: "address required" }, { status: 400 });
    }

    const base = SNOWTRACE_API || "https://api-testnet.snowtrace.io/api";
    const module = type === "erc20" ? "account" : "account";
    const action = type === "erc20" ? "tokentx" : "txlist";
    const url = new URL(base);
    url.searchParams.set("module", module);
    url.searchParams.set("action", action);
    url.searchParams.set("address", address);
    url.searchParams.set("startblock", "0");
    url.searchParams.set("endblock", "99999999");
    url.searchParams.set("page", String(page));
    url.searchParams.set("offset", String(offset));
    url.searchParams.set("sort", "desc");
    if (SNOWTRACE_KEY) url.searchParams.set("apikey", SNOWTRACE_KEY);

    const resp = await fetch(url.toString(), { cache: "no-store" });
    const json = await resp.json();
    return Response.json({ success: true, result: json.result ?? [] });
  } catch (e: any) {
    return Response.json({ success: false, error: String(e?.message || e) }, { status: 500 });
  }
}


