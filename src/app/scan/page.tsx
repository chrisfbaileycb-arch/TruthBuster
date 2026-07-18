import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/data';
import { ScanCapture } from '@/components/ScanCapture';
import { BottomNav } from '@/components/BottomNav';
import { PrimaryDisclosure } from '@/components/Disclosure';

export const dynamic = 'force-dynamic';

export default async function ScanPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  return (
    <>
      <main className="app-shell space-y-4">
        <header>
          <h1 className="text-xl font-bold text-slate-900">Scan a document</h1>
          <p className="text-sm text-slate-500">
            Photograph an invoice, or upload a PDF or image to analyze.
          </p>
        </header>
        <PrimaryDisclosure />
        <ScanCapture />
      </main>
      <BottomNav />
    </>
  );
}
