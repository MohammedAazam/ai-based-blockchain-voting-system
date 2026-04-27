"use client";

import { useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { VerifyForm } from "@/components/verify-form";
import EnrollForm from "@/components/EnrollForm";

export default function Home() {
  const [tab, setTab] = useState("verify");

  return (
    <main className="w-full min-h-screen bg-slate-50 py-10 px-4 md:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* GOV HEADER */}
        <Card className="border-2 border-slate-300 shadow-md bg-white">
          <CardHeader className="text-center space-y-1">
            <CardTitle className="text-2xl font-bold text-white">
              Government Voting System - Voter Verification & Enrollment
            </CardTitle>
            <CardDescription>
              Secure and efficient voter management using AI-powered biometric
              verification.
            </CardDescription>
          </CardHeader>
        </Card>

        {/* TABS */}
        <Tabs
          defaultValue="verify"
          value={tab}
          onValueChange={setTab}
          className="w-full"
        >
          {/* Tab Buttons */}
          <TabsList className="flex mx-auto bg-white shadow-md rounded-full p-1 w-[280px]">
            <TabsTrigger
              value="verify"
              className="rounded-full text-sm px-4 py-2 data-[state=active]:bg-emerald-600
               data-[state=active]:text-white text-slate-700 transition"
            >
              Voter Verification
            </TabsTrigger>

            <TabsTrigger
              value="enroll"
              className="rounded-full text-sm px-4 py-2 data-[state=active]:bg-blue-600
               data-[state=active]:text-white text-slate-700 transition"
            >
              Enroll New Voter+
            </TabsTrigger>
          </TabsList>

          {/* VERIFICATION TAB */}
          <TabsContent value="verify" className="mt-6">
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle>AI-Powered Voter Identity Verification</CardTitle>
                <CardDescription>
                  Facial recognition + liveness detection to authenticate voters
                  before voting.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VerifyForm />
              </CardContent>
            </Card>
          </TabsContent>

          {/* ENROLLMENT TAB */}
          <TabsContent value="enroll" className="mt-6">
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle>Register a New Voter</CardTitle>
                <CardDescription>
                  Capture voter details and store biometric embeddings securely.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <EnrollForm />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
