import { NextResponse, type NextRequest } from "next/server";
import { cookies } from "next/headers";

function buildLogoutResponse(): NextResponse {
  const response = NextResponse.json({ success: true }, { status: 200 });

  // Best-effort: expire all cookies in the current scope
  try {
    const all = cookies().getAll();
    for (const c of all) {
      // Expire cookie at root path; value cleared, maxAge=0
      // Preserve agent key cookie
      if (c.name === 'nosedive_agent_pk') continue;
      response.cookies.set(c.name, "", {
        expires: new Date(0),
        maxAge: 0,
        httpOnly: c.name.toLowerCase().includes("token") || c.name.toLowerCase().includes("session") || c.name.toLowerCase().includes("auth") ? true : c.httpOnly,
        sameSite: c.sameSite ?? "lax",
        secure: true,
        path: "/",
      });
    }
  } catch {
    // Non-fatal: proceed without enumerating cookies
  }

  // Harden response for sensitive operation
  response.headers.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  response.headers.set("Pragma", "no-cache");
  response.headers.set("Expires", "0");

  return response;
}

export async function POST(_req: NextRequest) {
  return buildLogoutResponse();
}

export async function GET(_req: NextRequest) {
  return buildLogoutResponse();
}


