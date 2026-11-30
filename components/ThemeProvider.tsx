"use client";

import { usePathname } from "next/navigation";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

const LIGHT_ONLY_PATHS: ReadonlySet<string> = new Set(["/", "/referral", "/referral/rules"]);

export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
  const pathname = usePathname();
  const forcedTheme = pathname && LIGHT_ONLY_PATHS.has(pathname) ? "light" : undefined;
  return (
    <NextThemesProvider {...props} forcedTheme={forcedTheme}>
      {children}
    </NextThemesProvider>
  );
}
