import type { ReactNode } from 'react';
import { Chrome, Footer } from './Chrome';
import { Cta } from './ui';
import Drix from './Drix';

export default function Page({ page, children, cta = true }: { page: string; children: ReactNode; cta?: boolean }) {
  return (
    <>
      <Chrome page={page} />
      <main id="main" className={`page-${page}`}>
        {children}
        {cta && <Cta />}
      </main>
      <Footer />
      <Drix />
    </>
  );
}
