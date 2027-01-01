import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "REWD-P Grid & Climate Telemetry | Electricity Demand Predictor",
  description:
    "Liquid-glass frontend for Pakistan Residential Electricity Consumption Analysis & Prediction (REWD-P) with live Open-Meteo weather and client-side JS ML inference.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full bg-background text-foreground flex flex-col"
      >
        <div className="aurora" aria-hidden="true">
          <span className="aurora-blob aurora-blob-1" aria-hidden="true" />
          <span className="aurora-blob aurora-blob-2" aria-hidden="true" />
          <span className="aurora-blob aurora-blob-3" aria-hidden="true" />
        </div>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
