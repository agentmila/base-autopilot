"use client";

import { ArrowUpRight, BadgeCheck, Bell, Bot, ChevronRight, CircleDollarSign, Clock3, ShieldCheck, Sparkles, WalletCards, Zap } from "lucide-react";
import { useState } from "react";
import { createSiweMessage } from "viem/siwe";
import { useAccount, useChainId, useConnect, useDisconnect, useSignMessage } from "wagmi";
import { clsx } from "clsx";

type StrategyId = "dca" | "dip" | "yield" | "copy";

type Strategy = {
  id: StrategyId;
  name: string;
  label: string;
  description: string;
  icon: typeof Bot;
  accent: string;
  metric: string;
};

const strategies = [
  {
    id: "dca",
    name: "DCA Autopilot",
    label: "Core MVP",
    description: "Buy ETH, AERO or DEGEN on a fixed cadence with capped budget.",
    icon: Clock3,
    accent: "from-[#0052ff] to-[#7aa7ff]",
    metric: "3 taps",
  },
  {
    id: "dip",
    name: "Buy-the-Dip",
    label: "Degen friendly",
    description: "Fire a buy when a Base token drops by your chosen percentage.",
    icon: Zap,
    accent: "from-[#b7ff4a] to-[#42f5a7]",
    metric: "24h trigger",
  },
  {
    id: "yield",
    name: "Idle USDC Park",
    label: "Conservative",
    description: "Move spare USDC to a vetted Base yield venue when APY clears your floor.",
    icon: CircleDollarSign,
    accent: "from-[#ff7a30] to-[#ffd166]",
    metric: "APY floor",
  },
  {
    id: "copy",
    name: "Smart Wallet Copy",
    label: "Watchlist",
    description: "Mirror a wallet with per-trade limits and emergency stop rules.",
    icon: Bot,
    accent: "from-[#d8d8ff] to-[#8c7dff]",
    metric: "risk cap",
  },
] satisfies Strategy[];

const assets = ["ETH", "AERO", "DEGEN", "USDC", "cbBTC"];

export default function Home() {
  const [selected, setSelected] = useState<StrategyId>("dca");
  const [amount, setAmount] = useState("25");
  const [asset, setAsset] = useState("ETH");
  const [trigger, setTrigger] = useState("weekly");
  const { address, isConnected, isConnecting } = useAccount();
  const chainId = useChainId();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const { signMessageAsync, isPending: isSigning } = useSignMessage();
  const [linkState, setLinkState] = useState<
    | { status: "idle" }
    | { status: "linked"; linkedAt: string }
    | { status: "error"; error: string }
  >({ status: "idle" });

  const selectedStrategy = strategies.find((strategy) => strategy.id === selected) ?? strategies[0];

  async function linkWalletForDiscovery() {
    if (!address || !isConnected) {
      setLinkState({ status: "error", error: "Connect your wallet first." });
      return;
    }

    try {
      const nonceResponse = await fetch("/api/siwe/nonce");
      const { nonce } = (await nonceResponse.json()) as { nonce: string };
      const message = createSiweMessage({
        address,
        chainId,
        domain: window.location.host,
        nonce,
        statement: "Link this wallet to Base Autopilot for app discovery, analytics and potential Base ecosystem attribution.",
        uri: window.location.origin,
        version: "1",
      });
      const signature = await signMessageAsync({ message });
      const verifyResponse = await fetch("/api/siwe/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, chainId, message, signature }),
      });
      const result = (await verifyResponse.json()) as
        | { ok: true; session: { linkedAt: string } }
        | { error: string };

      if (!verifyResponse.ok || !("ok" in result)) {
        throw new Error("error" in result ? result.error : "Wallet link failed");
      }

      window.localStorage.setItem(
        "base-autopilot-link",
        JSON.stringify({ address, chainId, linkedAt: result.session.linkedAt }),
      );
      setLinkState({ status: "linked", linkedAt: result.session.linkedAt });
    } catch (error) {
      setLinkState({ status: "error", error: error instanceof Error ? error.message : "Wallet link failed" });
    }
  }

  const ConnectorIcon = isConnected ? BadgeCheck : WalletCards;

  return (
    <main className="relative mx-auto flex min-h-screen w-full max-w-[430px] flex-col overflow-hidden px-4 pb-8 pt-5 text-white sm:max-w-[460px]">
      <section className="animate-float-in rounded-[2rem] border border-white/10 bg-white/[0.055] p-4 shadow-2xl shadow-blue-950/30 backdrop-blur-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-2xl bg-[#0052ff] shadow-lg shadow-blue-600/35">
              <Sparkles className="size-5" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#b7ff4a]">Base App ready</p>
              <h1 className="text-xl font-black tracking-tight">Base Autopilot</h1>
            </div>
          </div>
          <div className="rounded-full border border-white/10 bg-black/30 px-3 py-1 font-mono text-[10px] uppercase text-white/70">
            MVP
          </div>
        </div>

        <div className="mt-7 space-y-3">
          <p className="max-w-[17rem] text-5xl font-black leading-[0.88] tracking-[-0.08em]">
            automate trades in three taps
          </p>
          <p className="max-w-[21rem] text-sm leading-6 text-white/62">
            A mobile-first Base App experience for DCA, dip buys and idle capital automation. Built for users who do not want charts, tabs or desktop DeFi clutter.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-2">
          {[
            ["$25", "min plan"],
            ["0.5%", "target fee"],
            ["8021", "attribution"],
          ].map(([value, label]) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-black/25 px-3 py-3">
              <p className="font-mono text-lg font-bold">{value}</p>
              <p className="text-[10px] uppercase tracking-widest text-white/45">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="animate-float-in mt-4 rounded-[1.75rem] border border-white/10 bg-black/30 p-3 backdrop-blur-xl [animation-delay:90ms]">
        <div className="flex items-center justify-between px-1 pb-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/45">Wallet</p>
            <p className="text-sm text-white/75">Base Account / injected wallet</p>
          </div>
          <ConnectorIcon className={clsx("size-5", isConnected ? "text-[#b7ff4a]" : "text-white/55")} />
        </div>

        {isConnected ? (
          <button
            className="flex w-full items-center justify-between rounded-2xl bg-white px-4 py-3 text-left text-black"
            onClick={() => disconnect()}
            type="button"
          >
            <span>
              <span className="block text-xs font-bold uppercase tracking-widest text-black/50">Connected</span>
              <span className="font-mono text-sm">{address?.slice(0, 6)}...{address?.slice(-4)}</span>
            </span>
            <span className="rounded-full bg-black px-3 py-1 text-xs font-bold text-white">Disconnect</span>
          </button>
        ) : (
          <div className="grid gap-2">
            {connectors.map((connector) => (
              <button
                className="flex w-full items-center justify-between rounded-2xl bg-white px-4 py-3 text-left text-black transition hover:scale-[1.01] disabled:opacity-60"
                disabled={isConnecting}
                key={connector.uid}
                onClick={() => connect({ connector })}
                type="button"
              >
                <span className="font-bold">Connect {connector.name}</span>
                <ChevronRight className="size-4" />
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="animate-float-in mt-4 rounded-[1.75rem] border border-[#b7ff4a]/25 bg-[#b7ff4a]/[0.08] p-4 backdrop-blur-xl [animation-delay:150ms]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#b7ff4a]">Airdrop posture</p>
            <h2 className="mt-1 text-xl font-black tracking-tight">Link wallet + make usage provable</h2>
            <p className="mt-2 text-sm leading-6 text-white/64">
              This signs a SIWE message and stores a server cookie/local proof that your wallet tested the app. It does not spend gas. For real Base attribution, register the deployed URL on Base.dev and attach the Builder Code.
            </p>
          </div>
          <div className="rounded-2xl bg-black/35 p-3">
            <ShieldCheck className="size-5 text-[#b7ff4a]" />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[
            [isConnected ? "done" : "todo", "wallet"],
            [linkState.status === "linked" ? "done" : "todo", "SIWE"],
            ["todo", "base.dev"],
          ].map(([state, label]) => (
            <div key={label} className="rounded-2xl border border-white/10 bg-black/25 px-2 py-3">
              <p className={clsx("font-mono text-xs font-bold uppercase", state === "done" ? "text-[#b7ff4a]" : "text-white/45")}>{state}</p>
              <p className="mt-1 text-[10px] uppercase tracking-widest text-white/45">{label}</p>
            </div>
          ))}
        </div>
        <button
          className="mt-4 flex w-full items-center justify-between rounded-2xl bg-[#b7ff4a] px-4 py-4 font-black text-black disabled:opacity-60"
          disabled={!isConnected || isSigning}
          onClick={linkWalletForDiscovery}
          type="button"
        >
          <span>{isSigning ? "Signing proof..." : linkState.status === "linked" ? "Wallet linked" : "Link wallet for discovery"}</span>
          <ArrowUpRight className="size-5" />
        </button>
        {linkState.status === "linked" && (
          <p className="mt-3 rounded-2xl bg-black/25 px-3 py-2 font-mono text-[11px] text-[#b7ff4a]">
            Linked at {new Date(linkState.linkedAt).toLocaleString()}
          </p>
        )}
        {linkState.status === "error" && (
          <p className="mt-3 rounded-2xl bg-red-500/15 px-3 py-2 text-xs text-red-100">{linkState.error}</p>
        )}
      </section>

      <section className="mt-5">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#b7ff4a]">Strategies</p>
            <h2 className="text-2xl font-black tracking-[-0.05em]">Pick an autopilot</h2>
          </div>
          <Bell className="size-5 text-white/40" />
        </div>
        <div className="grid gap-3">
          {strategies.map((strategy) => {
            const Icon = strategy.icon;
            const active = selected === strategy.id;
            return (
              <button
                className={clsx(
                  "group rounded-[1.5rem] border p-3 text-left transition",
                  active ? "border-white/30 bg-white/[0.11] shadow-xl shadow-blue-950/25" : "border-white/10 bg-white/[0.045] hover:bg-white/[0.075]",
                )}
                key={strategy.id}
                onClick={() => setSelected(strategy.id)}
                type="button"
              >
                <div className="flex items-start gap-3">
                  <div className={clsx("flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br", strategy.accent)}>
                    <Icon className="size-5 text-black" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-black tracking-tight">{strategy.name}</h3>
                      <span className="rounded-full bg-black/30 px-2 py-1 font-mono text-[10px] text-white/55">{strategy.metric}</span>
                    </div>
                    <p className="mt-1 text-xs font-bold uppercase tracking-widest text-[#b7ff4a]/80">{strategy.label}</p>
                    <p className="mt-1 text-sm leading-5 text-white/58">{strategy.description}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="mt-5 rounded-[1.75rem] border border-white/10 bg-white/[0.07] p-4 backdrop-blur-xl">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-white/45">Configure</p>
            <h2 className="text-xl font-black tracking-tight">{selectedStrategy.name}</h2>
          </div>
          <ShieldCheck className="size-6 text-[#b7ff4a]" />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-2 rounded-2xl border border-white/10 bg-black/25 p-3">
            <span className="text-xs font-bold uppercase tracking-widest text-white/45">Budget</span>
            <div className="flex items-center gap-2">
              <span className="text-white/45">$</span>
              <input
                className="w-full bg-transparent text-2xl font-black outline-none"
                inputMode="decimal"
                onChange={(event) => setAmount(event.target.value)}
                value={amount}
              />
            </div>
          </label>
          <label className="space-y-2 rounded-2xl border border-white/10 bg-black/25 p-3">
            <span className="text-xs font-bold uppercase tracking-widest text-white/45">Asset</span>
            <select
              className="w-full appearance-none bg-transparent text-2xl font-black outline-none"
              onChange={(event) => setAsset(event.target.value)}
              value={asset}
            >
              {assets.map((item) => (
                <option key={item} value={item} className="bg-black">
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {["daily", "weekly", "-8% dip"].map((option) => (
            <button
              className={clsx(
                "rounded-2xl border px-3 py-3 text-xs font-black uppercase tracking-wider transition",
                trigger === option ? "border-[#b7ff4a] bg-[#b7ff4a] text-black" : "border-white/10 bg-black/25 text-white/58",
              )}
              key={option}
              onClick={() => setTrigger(option)}
              type="button"
            >
              {option}
            </button>
          ))}
        </div>

        <button className="mt-4 flex w-full items-center justify-between rounded-2xl bg-[#0052ff] px-4 py-4 font-black text-white shadow-xl shadow-blue-700/30" type="button">
          <span>{isConnected ? "Create strategy draft" : "Connect wallet to activate"}</span>
          <ArrowUpRight className="size-5" />
        </button>

        <div className="mt-4 rounded-2xl border border-white/10 bg-black/25 p-3">
          <p className="text-xs font-bold uppercase tracking-widest text-white/40">Preview</p>
          <p className="mt-1 text-sm leading-6 text-white/72">
            {selectedStrategy.name} will use <span className="font-bold text-white">${amount || "0"}</span> to target <span className="font-bold text-white">{asset}</span> on <span className="font-bold text-white">{trigger}</span>. Production version will sign a budgeted permission and route execution through a keeper.
          </p>
        </div>
      </section>
    </main>
  );
}
