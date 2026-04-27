import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "Secure Voting Verification",
  description: "Face verification gateway for secure voting flows."
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200">
        <Toaster richColors position="top-right" />
        <div className="min-h-screen flex items-center justify-center px-4 py-6">
          {children}
        </div>
      </body>
    </html>
  );
}
