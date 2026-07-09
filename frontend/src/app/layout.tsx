import type { Metadata } from "next";
import { inter, jetbrainsMono } from "@/lib/fonts";
import { QueryProvider } from "@/providers/query-provider";
import { AuthProvider } from "@/providers/auth-provider";
import { Toaster } from "sonner";
import { LoadingScreen } from "@/components/ui/loading-screen";
import "./globals.css";

export const metadata: Metadata = {
  title: "PriorityAI — AI-Powered Unified Work Queue",
  description:
    "Aggregate work from GitHub, Gmail, Jira, Slack, and more into a single intelligent dashboard. AI-powered prioritization for enterprise teams.",
  keywords: ["AI", "task management", "work queue", "prioritization", "enterprise", "SaaS"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jetbrainsMono.variable} dark`}>
      <head>
        <link href="https://api.fontshare.com/v2/css?f[]=clash-grotesk@200,300,400,500,600,700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased">
        <LoadingScreen>
          <QueryProvider>
            <AuthProvider>
              {children}
            <Toaster
              theme="dark"
              position="bottom-right"
              toastOptions={{
                style: {
                  background: "hsl(240 6% 10%)",
                  border: "1px solid hsl(240 4% 16%)",
                  color: "hsl(0 0% 98%)",
                  fontSize: "0.8125rem",
                },
              }}
            />
            </AuthProvider>
          </QueryProvider>
        </LoadingScreen>
      </body>
    </html>
  );
}
