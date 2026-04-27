"use client";

import { useSearchParams, useRouter } from "next/navigation";
import LiveVoteDashboard from "@/components/LiveVoteDashboard";
import VotingDapp from "./dapp";
import Link from "next/link";

export default function VotePage() {
  const params = useSearchParams();
  const router = useRouter();
  const verified = params?.get("verified") === "1";

  return (
    <main className="w-full max-w-6xl mx-auto mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
      <section className="lg:col-span-2">
        {!verified ? (
          <div className="p-8 bg-white rounded-2xl border shadow">
            <h2 className="text-xl font-semibold mb-2">Secure Voting Access</h2>
            <p className="text-sm text-slate-600 mb-4">
              To cast your vote you must first complete the face verification
              step at the entrance. Click below to open the verification gateway.
            </p>
            <div className="flex gap-3">
              <Link href="/" className="px-4 py-2 rounded-lg bg-emerald-600 text-white">Open Verification</Link>
              <button onClick={() => router.refresh()} className="px-4 py-2 rounded-lg border">Refresh</button>
            </div>
          </div>
        ) : (
          <VotingDapp />
        )}
      </section>

      <aside className="lg:col-span-1">
        <LiveVoteDashboard />
      </aside>
    </main>
  );
}
