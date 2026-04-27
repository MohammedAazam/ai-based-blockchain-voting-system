"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { contractAddress, contractABI } from "@/lib/contract-info";

type Candidate = {
  id: number;
  name: string;
  voteCount: number;
};

export default function LiveVoteDashboard() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [totalVotes, setTotalVotes] = useState<number>(0);
  const [networkInfo, setNetworkInfo] = useState({ name: "unknown", block: 0 });

  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        if (!(window as any).ethereum) {
          console.warn("MetaMask not present - dashboard will show limited info.");
          return;
        }

        const provider = new ethers.providers.Web3Provider((window as any).ethereum);
        const contract = new ethers.Contract(contractAddress, contractABI as any, provider);

        async function refresh() {
          try {
            const raw = await contract.getAllCandidates();
            const mapped: Candidate[] = raw.map((r: any) => ({
              id: r.id.toNumber ? r.id.toNumber() : Number(r.id),
              name: r.name,
              voteCount: r.voteCount.toNumber ? r.voteCount.toNumber() : Number(r.voteCount),
            }));

            const sum = mapped.reduce((a, b) => a + b.voteCount, 0);
            if (!mounted) return;
            setCandidates(mapped);
            setTotalVotes(sum);

            try {
              const block = await provider.getBlockNumber();
              const network = await provider.getNetwork();
              setNetworkInfo({ name: network.name || "local", block });
            } catch {}
          } catch (err) {
            console.error("refresh dashboard failed", err);
          }
        }

        await refresh();
        const id = setInterval(refresh, 8000);
        return () => clearInterval(id);
      } catch (err) {
        console.error(err);
      }
    }

    init();
    return () => { mounted = false; };
  }, []);

  const colors = ["bg-indigo-600", "bg-green-500", "bg-amber-500"];

  return (
    <div className="w-full">
      <div className="p-4 rounded-2xl bg-white shadow border">
        <h2 className="text-xl font-semibold text-slate-900">Live Vote Counting Dashboard</h2>
        <p className="text-sm text-slate-600 mt-1">Real-time blockchain-synced vote tally from the Election contract.</p>

        {/* Metrics: stack vertically on narrow widths, 3 columns on md+ */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          <div className="p-4 rounded-xl bg-slate-50 border flex flex-col items-start">
            <div className="text-slate-500 text-sm">Total Votes</div>
            <div className="text-3xl font-bold text-slate-900 mt-2">{totalVotes}</div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border">
            <div className="text-slate-500 text-sm">Blockchain Status</div>
            <div className="mt-2 text-slate-700 text-sm">
              <div>⛓️ Network: <span className="font-semibold">{networkInfo.name}</span></div>
              <div>Last Synced Block: <span className="font-semibold">{networkInfo.block}</span></div>
              <div>Finality: <span className="font-semibold text-green-600">✔ Stable</span></div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border flex items-center justify-center">
            <div className="text-center">
              <div className="text-slate-500 text-sm mb-2">Vote Share (%)</div>
              <div className="w-28 h-28 mx-auto rounded-full overflow-hidden">
                <div
                  className="w-full h-full rounded-full"
                  style={{
                    background: candidates.length > 0 && totalVotes > 0
                      ? `conic-gradient(${candidates.map((c, i) => `${i===0? '#4F46E5': i===1? '#10B981':'#F59E0B'} ${(c.voteCount/totalVotes)*360}deg`).join(',')})`
                      : undefined,
                  }}
                />
              </div>
              <div className="flex gap-3 mt-3 text-xs justify-center">
                {candidates.slice(0,3).map((c, i) => (
                  <div key={c.id} className="flex items-center gap-2">
                    <div className={`w-3 h-3 ${colors[i%colors.length]} rounded`} />
                    <div className="text-xs text-slate-700">{c.name}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 p-4 bg-white rounded-2xl border shadow">
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Candidate-wise Live Results</h3>

        {candidates.length === 0 ? (
          <div className="text-sm text-gray-500">No candidates on contract.</div>
        ) : (
          <div className="space-y-4">
            {candidates.map((cand, idx) => {
              const percent = totalVotes > 0 ? ((cand.voteCount / totalVotes) * 100).toFixed(1) : "0.0";
              return (
                <div key={cand.id}>
                  <div className="flex justify-between mb-1">
                    <span className="font-medium text-slate-700">{cand.name}</span>
                    <span className="text-sm text-slate-600">{cand.voteCount} votes ({percent}%)</span>
                  </div>
                  <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden">
                    <div className={`h-full ${colors[idx%colors.length]} transition-all`} style={{ width: `${percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
