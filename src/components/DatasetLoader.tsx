import { useRef } from 'react'
export default function DatasetLoader({ filename, busy, isSample, upload, reset }: {
  filename: string; busy: boolean; isSample: boolean; upload: (file: File) => void; reset: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  return <div className="dataset-controls">
    <div className="dataset-name"><span className="dataset-dot" aria-hidden="true" /><span><strong>{isSample ? 'Sample dataset' : 'Uploaded dataset'}</strong><small title={filename}>{filename}</small></span></div>
    <input ref={input} type="file" accept=".json,application/json" aria-label="Choose JSON dataset" className="visually-hidden" tabIndex={-1}
      onChange={event => { const file = event.target.files?.[0]; if (file) upload(file); event.target.value = '' }} />
    <button type="button" className="button button-primary" disabled={busy} onClick={() => input.current?.click()}><span aria-hidden="true">↑</span> Upload JSON</button>
    <button type="button" className="button" disabled={busy} onClick={reset} title="Restore the bundled sample dataset">Reset</button>
  </div>
}
