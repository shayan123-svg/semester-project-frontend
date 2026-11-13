"use client";

import type { ReactNode } from "react";
import { ThemeProvider } from "next-themes";
import { Tooltip } from "@base-ui/react/tooltip";
import { Toaster } from "sonner";

/** Global client providers: theme management, accessible tooltips, and Sonner toasts. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
      <Tooltip.Provider delay={250}>
        {children}
        <Toaster
          position="bottom-right"
          richColors
          closeButton
          toastOptions={{
            classNames: {
              toast:
                "!bg-card !text-card-foreground !border !border-border !rounded-lg !shadow-md !font-sans",
              description: "!text-muted-foreground",
            },
          }}
        />
      </Tooltip.Provider>
    </ThemeProvider>
  );
}
