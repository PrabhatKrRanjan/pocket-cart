import type { CSSProperties } from 'react';

type CssVarName = `--${string}`;

export function cssVars(vars: Record<CssVarName, string | number | undefined>): CSSProperties {
  return vars as unknown as CSSProperties;
}
