"use client";

import { usePathname } from "next/navigation";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

const LIGHT_ONLY_PATHS: ReadonlySet<string> = new Set(["/"]);

/** next-themes, with the signed-out homepage held on Light for every visitor; a saved choice is left as it is. */
export function ThemeProvider({ children, ...props }: ComponentProps<typeof NextThemesProvider>) {
  const pathname = usePathname();
  const forcedTheme = pathname && LIGHT_ONLY_PATHS.has(pathname) ? "light" : undefined;
  return (
    <NextThemesProvider {...props} forcedTheme={forcedTheme}>
      {children}
    </NextThemesProvider>
  );
}
