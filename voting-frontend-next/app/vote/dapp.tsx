"use client";

import { useEffect, useState } from "react";
import { ethers } from "ethers";
import { contractAddress, contractABI } from "@/lib/contract-info";

type Candidate = {
  id: number;
  name: string;
  voteCount: number;
};

export default function VotingDapp() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(null);
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<any>(null);
  const [contract, setContract] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    // If MetaMask is available, set provider
    if ((window as any).ethereum) {
      const p = new ethers.providers.Web3Provider((window as any).ethereum);
      setProvider(p);
      p.listAccounts().then((acct: string[]) => {
        if (acct.length > 0) handleConnect(acct[0], p);
      }).catch(() => {});
    }
  }, []);

  // Listen for account / chain changes from MetaMask
  useEffect(() => {
    const eth = (window as any).ethereum;
    if (!eth) return;

    function onAccountsChanged(accounts: string[]) {
      if (accounts.length === 0) {
        // disconnected
        disconnectWallet();
      } else {
        // update to new account
        const acct = accounts[0];
        setAccount(acct);
        try {
          const prov = new ethers.providers.Web3Provider(eth);
          const signer = prov.getSigner(acct);
          const c = new ethers.Contract(contractAddress, contractABI as any, signer);
          setProvider(prov);
          setContract(c);
          fetchCandidates(c);
        } catch (e) {
          console.error("account change init failed", e);
        }
      }
    }

    function onChainChanged(_chainId: string) {
      // reload to reset provider and contract
      window.location.reload();
    }

    try {
      eth.on && eth.on('accountsChanged', onAccountsChanged);
      eth.on && eth.on('chainChanged', onChainChanged);
    } catch (e) {
      // ignore
    }

    return () => {
      try {
        eth.removeListener && eth.removeListener('accountsChanged', onAccountsChanged);
        eth.removeListener && eth.removeListener('chainChanged', onChainChanged);
      } catch (e) {}
    };
  }, []);

  // Auto-connect if the user was redirected after verification
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("verified") === "1" && (window as any).ethereum) {
        // trigger wallet connect automatically
        void handleConnect();
      }
    } catch (e) {}
  }, []);

  async function handleConnect(requestedAccount?: string, p?: any) {
    try {
      const prov = p || new ethers.providers.Web3Provider((window as any).ethereum);
      // prefer standardized request API
      const accounts = requestedAccount
        ? [requestedAccount]
        : await ((window as any).ethereum.request
            ? (window as any).ethereum.request({ method: "eth_requestAccounts" })
            : prov.send("eth_requestAccounts", []));
      const acct = accounts[0];
      setAccount(acct);
      const signer = prov.getSigner();
      const c = new ethers.Contract(contractAddress, contractABI as any, signer);
      setContract(c);
      setProvider(prov);
      await fetchCandidates(c);
    } catch (err) {
      console.error("connect failed", err);
      // show a simple hint to user
      if ((window as any).ethereum === undefined) {
        alert("MetaMask not detected. Please install MetaMask and refresh.");
      } else {
        alert("Could not connect wallet: " + (err as any)?.message || String(err));
      }
    }
  }

  function disconnectWallet() {
    setAccount(null);
    setContract(null);
    setProvider(null);
    setCandidates([]);
    setSelectedCandidateId(null);
    setTxHash("");
  }

  async function switchAccount() {
    try {
      if (!(window as any).ethereum) return alert('MetaMask not installed');
      const eth = (window as any).ethereum;
      // Try to ask for account permissions first which can prompt the account chooser
      try {
        await eth.request?.({ method: 'wallet_requestPermissions', params: [{ eth_accounts: {} }] });
      } catch (e) {
        // ignore permission errors — continue to request accounts
      }

      const accounts = await eth.request({ method: 'eth_requestAccounts' });
      if (accounts && accounts.length > 0) {
        await handleConnect(accounts[0]);
      } else {
        alert('No accounts returned by MetaMask. Please open MetaMask and switch accounts manually.');
      }
    } catch (e) {
      console.error('switch account failed', e);
    }
  }

  async function fetchCandidates(c?: any) {
    try {
      const ctc = c || contract;
      if (!ctc) return;
      const raw = await ctc.getAllCandidates();
      const mapped: Candidate[] = raw.map((r: any) => ({
        id: r.id.toNumber ? r.id.toNumber() : Number(r.id),
        name: r.name,
        voteCount: r.voteCount.toNumber ? r.voteCount.toNumber() : Number(r.voteCount),
      }));
      setCandidates(mapped);
    } catch (err) {
      console.error("fetchCandidates", err);
    }
  }

  async function castVote() {
    if (!contract || selectedCandidateId === null) return;
    setLoading(true);
    try {
      const tx = await contract.vote(selectedCandidateId);
      const receipt = await tx.wait();
      setTxHash(receipt.transactionHash);
      await fetchCandidates();
    } catch (err: any) {
      console.error("vote failed", err);
      alert(err?.reason || err?.message || "Vote failed");
    } finally {
      setLoading(false);
      setShowModal(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border rounded-xl p-4 bg-white shadow-sm">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Cast Your Vote</h2>
            <p className="text-sm text-slate-500 mt-1">Select your preferred candidate and submit your vote.</p>
          </div>
          <div>
              {!account ? (
                (window as any).ethereum ? (
                  <button
                    onClick={() => handleConnect()}
                    className="px-3 py-1 rounded-lg bg-indigo-600 text-white text-sm"
                  >
                    Connect Wallet
                  </button>
                ) : (
                  <a
                    href="https://metamask.io/download.html"
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1 rounded-lg bg-amber-400 text-white text-sm"
                  >
                    Install MetaMask
                  </a>
                )
              ) : (
                <div className="flex items-center gap-2">
                  <div className="text-xs font-mono bg-gray-100 px-2 py-1 rounded-md">{account.substring(0,6)}...{account.substring(account.length-4)}</div>
                  <button onClick={switchAccount} className="px-3 py-1 rounded-md border text-sm">Switch</button>
                  <button onClick={disconnectWallet} className="px-3 py-1 rounded-md text-sm bg-red-50 text-red-600">Disconnect</button>
                </div>
              )}
          </div>
        </div>

        <div className="mt-4 space-y-2">
          {candidates.length === 0 && (
            <p className="text-sm text-gray-500">No candidates available.</p>
          )}

          {candidates.map((cand) => (
            <label key={cand.id} className="flex items-center gap-3 p-2 border rounded-lg cursor-pointer hover:bg-slate-50">
              <input
                type="radio"
                name="candidate"
                checked={selectedCandidateId === cand.id}
                onChange={() => setSelectedCandidateId(cand.id)}
              />
              <div className="flex-1">
                <div className="text-slate-700 font-medium">{cand.name}</div>
                <div className="text-xs text-slate-500">ID: {cand.id} · Votes: {cand.voteCount}</div>
              </div>
            </label>
          ))}
        </div>

        <button
          disabled={!selectedCandidateId || !account}
          onClick={() => setShowModal(true)}
          className="mt-4 w-full py-2 rounded-lg bg-indigo-600 text-white disabled:bg-slate-400"
        >
          Cast Vote
        </button>
      </div>

      {loading && (
        <div className="p-4 bg-yellow-50 border border-yellow-300 rounded-lg">⏳ Submitting transaction to blockchain…</div>
      )}

      {txHash && !loading && (
        <div className="p-4 bg-green-50 border border-green-300 rounded-lg">✅ Vote recorded on blockchain
          <p className="text-xs text-green-900 mt-2 break-all">{txHash}</p>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-[380px] rounded-xl shadow-xl p-5">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-lg font-semibold">Confirm Transaction</h3>
            </div>
            <p className="text-sm text-slate-600">This will open MetaMask to approve the transaction.</p>
            <div className="mt-4 p-3 bg-slate-100 rounded-lg">
              <p className="text-xs text-slate-700">Casting vote for:</p>
              <div className="font-semibold text-slate-900">{candidates.find(c=>c.id===selectedCandidateId)?.name}</div>
            </div>
            <div className="flex justify-end gap-3 mt-5">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm rounded-lg border">Cancel</button>
              <button onClick={castVote} className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white">Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
