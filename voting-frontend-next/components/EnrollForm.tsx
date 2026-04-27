"use client";

import React, { useState, useRef, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000";

import { ethers } from "ethers";
import { contractAddress, contractABI } from "@/lib/contract-info";

export function EnrollForm() {
  const [voterId, setVoterId] = useState("");
  const [name, setName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<{
    tone: "idle" | "success" | "error";
    message: string;
  }>({
    tone: "idle",
    message: "Upload voter details and face image to enroll a voter.",
  });

  const [walletAccount, setWalletAccount] = useState<string | null>(null);
  const [contract, setContract] = useState<any>(null);
  const [candidateName, setCandidateName] = useState("");
  const [authorizeAddress, setAuthorizeAddress] = useState("");
  const [ownerAddress, setOwnerAddress] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if ((window as any).ethereum) {
      const provider = new ethers.providers.Web3Provider((window as any).ethereum);
      provider.listAccounts().then((a) => {
        if (a.length > 0) {
          const acct = a[0];
          setWalletAccount(acct);
          const signer = provider.getSigner();
          setContract(new ethers.Contract(contractAddress, contractABI as any, signer));
        }
      }).catch(() => {});
    }
  }, []);

  // when contract or walletAccount changes, fetch owner and set owner flag
  useEffect(() => {
    let mounted = true;
    async function fetchOwner() {
      if (!contract) return;
      try {
        const owner = await contract.owner();
        if (!mounted) return;
        setOwnerAddress(owner);
        setIsOwner(walletAccount ? owner.toLowerCase() === walletAccount.toLowerCase() : false);
      } catch (e) {
        console.error('failed to fetch owner', e);
      }
    }
    void fetchOwner();
    return () => { mounted = false; };
  }, [contract, walletAccount]);

  async function connectWallet() {
    try {
      if (!(window as any).ethereum) return toast.error("MetaMask not found");
      const provider = new ethers.providers.Web3Provider((window as any).ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      const signer = provider.getSigner();
      setWalletAccount(accounts[0]);
      setContract(new ethers.Contract(contractAddress, contractABI as any, signer));
      toast.success("Wallet connected");
    } catch (err) {
      console.error(err);
      toast.error("Wallet connect failed");
    }
  }

  async function handleAddCandidate() {
    if (!contract) return toast.error("Connect wallet first");
    if (!isOwner) return toast.error("Only contract owner can add candidates");
    if (!candidateName) return toast.error("Enter candidate name");
    try {
      const tx = await contract.addCandidate(candidateName);
      await tx.wait();
      toast.success("Candidate added on chain");
      setCandidateName("");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.reason || err?.message || "Add candidate failed");
    }
  }

  async function handleAuthorizeAddress() {
    if (!contract) return toast.error("Connect wallet first");
    if (!isOwner) return toast.error("Only contract owner can authorize voters");
    if (!ethers.utils.isAddress(authorizeAddress)) return toast.error("Invalid address");
    try {
      const tx = await contract.authorize(authorizeAddress);
      await tx.wait();
      toast.success("Voter authorized on chain");
      setAuthorizeAddress("");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.reason || err?.message || "Authorize failed");
    }
  }

  async function handleStartElection() {
    if (!contract) return toast.error("Connect wallet first");
    if (!isOwner) return toast.error("Only contract owner can start the election");
    try {
      const tx = await contract.startElection();
      await tx.wait();
      toast.success("Election started on chain");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.reason || err?.message || "Start election failed");
    }
  }

  async function handleEndElection() {
    if (!contract) return toast.error("Connect wallet first");
    if (!isOwner) return toast.error("Only contract owner can end the election");
    try {
      const tx = await contract.endElection();
      await tx.wait();
      toast.success("Election ended on chain");
    } catch (err: any) {
      console.error(err);
      toast.error(err?.reason || err?.message || "End election failed");
    }
  }

  const handleEnroll = async () => {
    if (!file) {
      toast.error("Please capture an image from the camera first.");
      return;
    }

    if (!voterId || !name) {
      toast.error("Voter ID and Name are required.");
      
      return;
    }

    const formData = new FormData();
    formData.append("voter_id", voterId);
    formData.append("name", name);
    formData.append("image", file, "capture.jpg");

    try {
      const res = await fetch(`${API_BASE}/enroll`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      console.log("ENROLL RESPONSE:", data);

      if (data.success) {
        setStatus({
          tone: "success",
          message: `Voter enrolled successfully! (${data.voter_id} - ${data.name})`,
        });
        toast.success("Voter enrollment completed.");
      } else {
        setStatus({
          tone: "error",
          message: data.message || "Failed to enroll voter.",
        });
        toast.error("Enrollment failed.");
      }
    } catch (err) {
      console.error(err);
      setStatus({
        tone: "error",
        message: "Backend error during enrollment.",
      });
      toast.error("Backend error.");
    }
  };

  const startCamera = async () => {
    try {
      if (streamRef.current) return; // already running
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.playsInline = true;
        videoRef.current.muted = true;
        try { await videoRef.current.play(); } catch {}
      }
      setStatus({ tone: "idle", message: "Camera started. Click Capture to take a photo." });
    } catch (err) {
      console.error(err);
      toast.error("Unable to access camera.");
      setStatus({ tone: "error", message: "Unable to access camera." });
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      try { videoRef.current.pause(); } catch {}
      try { videoRef.current.srcObject = null; } catch {}
    }
    setStatus({ tone: "idle", message: "Camera stopped." });
  };

  const capturePhoto = async () => {
    const v = videoRef.current;
    if (!v) return toast.error("Camera not started.");

    const w = v.videoWidth || 640;
    const h = v.videoHeight || 480;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) return toast.error("Capture failed.");
    ctx.drawImage(v, 0, 0, w, h);

    try {
      const blob = await new Promise<Blob | null>((res) =>
        canvas.toBlob((b) => res(b), "image/jpeg", 0.95)
      );
      if (!blob) return toast.error("Capture failed.");

      // revoke previous preview
      if (previewUrl) {
        try { URL.revokeObjectURL(previewUrl); } catch {}
      }

      const f = new File([blob], "capture.jpg", { type: "image/jpeg" });
      setFile(f);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      toast.success("Photo captured.");
    } catch (err) {
      console.error(err);
      toast.error("Capture failed.");
    }
  };

  // cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
      if (previewUrl) {
        try { URL.revokeObjectURL(previewUrl); } catch {}
      }
    };
  }, [previewUrl]);

  const alertTone =
    status.tone === "success"
      ? "success"
      : status.tone === "error"
      ? "error"
      : "info";

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Enroll New Voter</CardTitle>
          <CardDescription>
            Capture voter metadata and upload a facial sample. The backend will
            extract the 512-dimensional embedding and store it securely.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Status */}
          <Alert tone={alertTone as any} title={status.message} />

          {/* Form Fields */}
          <div className="flex flex-col gap-4 pt-2">
            <div className="flex flex-col">
              <label className="text-sm mb-1 text-slate-600">Voter ID</label>
              <input
                type="text"
                placeholder="KA-MCE-001"
                className="border rounded-xl p-2 text-sm"
                value={voterId}
                onChange={(e) => setVoterId(e.target.value)}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm mb-1 text-slate-600">Full Name</label>
              <input
                type="text"
                placeholder="Mohammed Aazam"
                className="border rounded-xl p-2 text-sm"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="flex flex-col">
              <label className="text-sm mb-1 text-slate-600">Face Image</label>
              <input
                type="file"
                accept="image/*"
                className="border rounded-xl p-2 text-sm"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
            </div>

            <Button
              className="w-full py-3 text-base rounded-xl"
              onClick={handleEnroll}
            >
              Enroll Voter
            </Button>
            <div className="mt-4 grid grid-cols-1 gap-3">
              <div className="flex gap-2">
                {!walletAccount ? (
                  <button onClick={connectWallet} className="px-3 py-2 rounded-xl border">Connect Wallet</button>
                ) : (
                  <div className="text-xs font-mono bg-gray-100 px-2 py-1 rounded-md">{walletAccount.substring(0,6)}...{walletAccount.substring(walletAccount.length-4)}</div>
                )}
              </div>

              {isOwner ? (
                <>
                  <div className="flex gap-2">
                    <input value={candidateName} onChange={(e) => setCandidateName(e.target.value)} placeholder="Candidate name" className="flex-1 border rounded-xl p-2 text-sm" />
                    <button onClick={handleAddCandidate} className="px-3 py-2 rounded-xl bg-indigo-600 text-white">Add Candidate</button>
                  </div>

                  <div className="flex gap-2">
                    <input value={authorizeAddress} onChange={(e) => setAuthorizeAddress(e.target.value)} placeholder="Wallet address to authorize" className="flex-1 border rounded-xl p-2 text-sm" />
                    <button onClick={handleAuthorizeAddress} className="px-3 py-2 rounded-xl bg-emerald-600 text-white">Authorize Voter</button>
                  </div>

                  <div className="flex gap-2 mt-2">
                    <button onClick={handleStartElection} className="px-3 py-2 rounded-xl bg-green-600 text-white">Start Election</button>
                    <button onClick={handleEndElection} className="px-3 py-2 rounded-xl bg-red-600 text-white">End Election</button>
                  </div>
                </>
              ) : (
                <div className="text-sm text-slate-600">Admin actions are restricted to the contract owner. {ownerAddress ? (<span>Owner: <span className="font-mono">{ownerAddress.substring(0,6)}...{ownerAddress.substring(ownerAddress.length-4)}</span></span>) : null}</div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mt-4 p-2 text-center text-[11px] text-slate-400">
        All embeddings are stored securely. No raw images are stored in the
        database.
      </div>
    </div>
  );
}

export default EnrollForm;
