'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { DetectedAnomaly, DocumentRow } from '@/lib/types';

type Phase = 'idle' | 'preview' | 'uploading' | 'done' | 'error';

/**
 * Camera-as-scanner + PDF upload. Uses the native camera on mobile via
 * <input capture="environment">. Sends the file to /api/extract.
 */
export function ScanCapture() {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [phase, setPhase] = useState<Phase>('idle');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ document: DocumentRow; anomalies: DetectedAnomaly[] } | null>(
    null,
  );

  function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    if (!picked) return;
    setFile(picked);
    setError(null);
    setPreviewUrl(picked.type.startsWith('image/') ? URL.createObjectURL(picked) : null);
    setPhase('preview');
  }

  async function analyze() {
    if (!file) return;
    setPhase('uploading');
    setError(null);

    const form = new FormData();
    form.append('file', file);

    const res = await fetch('/api/extract', { method: 'POST', body: form });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      if (res.status === 402) {
        setError('You have used all your free scans this month.');
        setPhase('error');
        setTimeout(() => router.push('/upgrade'), 1200);
        return;
      }
      setError(data.error ?? 'Analysis failed. Please try again.');
      setPhase('error');
      return;
    }

    const data = (await res.json()) as { document: DocumentRow; anomalies: DetectedAnomaly[] };
    setResult(data);
    setPhase('done');
  }

  function reset() {
    setFile(null);
    setPreviewUrl(null);
    setResult(null);
    setError(null);
    setPhase('idle');
  }

  if (phase === 'done' && result) {
    return (
      <div className="card text-center">
        <p className="text-lg font-semibold text-slate-900">
          {result.document.type === 'invoice' ? 'Invoice' : 'Bank statement'} analyzed
        </p>
        <p className="mt-1 text-sm text-slate-500">
          {result.anomalies.length === 0
            ? 'No anomalies found in this document.'
            : `${result.anomalies.length} anomaly${result.anomalies.length === 1 ? '' : 's'} detected.`}
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <button className="btn-primary" onClick={() => router.push('/dashboard')}>
            View dashboard
          </button>
          <button className="btn-ghost" onClick={reset}>
            Scan another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onPick}
      />
      <input
        ref={fileRef}
        type="file"
        accept="image/*,application/pdf"
        className="hidden"
        onChange={onPick}
      />

      {phase === 'preview' && (
        <div className="card">
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={previewUrl} alt="Document preview" className="mx-auto max-h-72 rounded-lg" />
          ) : (
            <p className="py-8 text-center text-sm text-slate-500">{file?.name} (PDF ready)</p>
          )}
          <div className="mt-4 flex gap-2">
            <button className="btn-ghost flex-1" onClick={reset}>
              Retake
            </button>
            <button className="btn-primary flex-1" onClick={analyze}>
              Analyze
            </button>
          </div>
        </div>
      )}

      {phase === 'uploading' && (
        <div className="card text-center">
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-brand border-t-transparent" />
          <p className="text-sm text-slate-600">Reading your document with Claude Vision…</p>
        </div>
      )}

      {(phase === 'idle' || phase === 'error') && (
        <>
          <button
            className="btn-primary w-full py-4 text-base"
            onClick={() => cameraRef.current?.click()}
          >
            📷 Scan with camera
          </button>
          <button className="btn-ghost w-full" onClick={() => fileRef.current?.click()}>
            Upload a PDF or image
          </button>
          {error && <p className="text-center text-sm text-red-600">{error}</p>}
        </>
      )}
    </div>
  );
}
