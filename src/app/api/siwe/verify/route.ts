import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createPublicClient, http, isAddress } from "viem";
import { base, baseSepolia } from "viem/chains";
import { z } from "zod";

const VerifyBodySchema = z.object({
  message: z.string().min(1),
  signature: z.string().regex(/^0x[0-9a-fA-F]+$/),
  address: z.string().refine(isAddress, "Invalid EVM address"),
  chainId: z.number().int(),
});

function getClient(chainId: number) {
  const chain = chainId === baseSepolia.id ? baseSepolia : base;
  return createPublicClient({
    chain,
    transport: http(chainId === baseSepolia.id ? "https://sepolia.base.org" : undefined),
  });
}

export async function POST(request: Request) {
  const body = VerifyBodySchema.parse(await request.json());
  const cookieStore = await cookies();
  const expectedNonce = cookieStore.get("base_autopilot_nonce")?.value;

  if (!expectedNonce || !body.message.includes(`Nonce: ${expectedNonce}`)) {
    return NextResponse.json({ error: "Invalid or expired nonce" }, { status: 401 });
  }

  const client = getClient(body.chainId);
  const valid = await client.verifySiweMessage({
    address: body.address,
    message: body.message,
    signature: body.signature as `0x${string}`,
  });

  if (!valid) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const linkedAt = new Date().toISOString();
  const session = {
    address: body.address,
    chainId: body.chainId,
    linkedAt,
  };

  cookieStore.set("base_autopilot_link", JSON.stringify(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
  cookieStore.delete("base_autopilot_nonce");

  return NextResponse.json({ ok: true, session });
}
