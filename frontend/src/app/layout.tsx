import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "MoneyManage — Smart UPI Expense Tracker",
  description: "Upload your UPI transactions and let AI categorize your spending automatically. Track food, shopping, bills and more.",
  keywords: ["money management", "UPI tracker", "expense categorizer", "spending analytics"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          {/* Background gradient blobs */}
          <div className="gradient-blob blob-1" />
          <div className="gradient-blob blob-2" />
          <main className="relative z-10">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
