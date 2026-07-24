import type { ReactNode } from 'react';

type Tone = 'info' | 'success' | 'warning' | 'danger';

export default function Callout({ tone, children }: { tone: Tone; children: ReactNode }) {
  const announce = tone === 'danger' || tone === 'success';
  return (
    <div className={`callout callout--${tone}`} role={announce ? 'alert' : undefined}>
      {children}
    </div>
  );
}
