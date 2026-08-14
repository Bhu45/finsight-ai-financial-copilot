import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";
import { LineChart } from "lucide-react";

export const metadata: Metadata = {
  title: "FinSight | Understand Your Money",
  description: "An AI-assisted financial decision platform that helps you understand your financial health.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-screen flex flex-col bg-[var(--color-background)] text-[var(--color-foreground)] selection:bg-blue-200">
        <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-black/5 transition-all duration-300">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-[3.5rem] flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group active:scale-95 transition-transform duration-200">
              <div className="bg-[#0071e3] p-1.5 rounded-lg group-hover:bg-[#0077ED] transition-colors shadow-sm">
                <LineChart className="w-5 h-5 text-white" />
              </div>
              <span className="font-semibold text-[19px] tracking-tight text-[#1d1d1f]">FinSight</span>
            </Link>
            <nav className="flex items-center gap-6">
              <Link href="/assessment" className="text-[13px] tracking-wide font-medium text-[#1d1d1f]/70 hover:text-[#1d1d1f] active:text-[#1d1d1f]/50 transition-colors">
                Assessment
              </Link>
              <Link href="/dashboard" className="text-[13px] tracking-wide font-medium text-[#1d1d1f]/70 hover:text-[#1d1d1f] active:text-[#1d1d1f]/50 transition-colors">
                Dashboard
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 flex flex-col">{children}</main>

        <footer className="border-t border-black/5 bg-white py-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-[12px] text-[#1d1d1f]/50">
            <p>FinSight is a prototype financial decision-support tool and does not provide lending, credit approval, or regulated financial advice.</p>
            <p className="mt-2">© {new Date().getFullYear()} FinSight. Built for Open Innovation Hackathon.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
