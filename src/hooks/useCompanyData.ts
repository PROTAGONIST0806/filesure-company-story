import { useCallback, useEffect, useRef, useState } from 'react'
import type { ProcessedCompany } from '../types/company'

const MAX_BYTES = 10 * 1024 * 1024
export const DEFAULT_FILENAME = 'filings.json'

export function useCompanyData() {
  const [company, setCompany] = useState<ProcessedCompany | null>(null)
  const [version, setVersion] = useState(0)
  const [filename, setFilename] = useState(DEFAULT_FILENAME)
  const [isSample, setIsSample] = useState(true)
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const serial = useRef(0)
  const workerRef = useRef<Worker | null>(null)
  const abortRef = useRef<AbortController | null>(null)
  const cancel = useCallback(() => {
    serial.current++
    workerRef.current?.terminate(); workerRef.current = null
    abortRef.current?.abort(); abortRef.current = null
  }, [])
  const load = useCallback(async (file?: File) => {
    cancel()
    const request = serial.current
    setBusy(true); setError(null)
    const fail = (message: string) => {
      if (request !== serial.current) return
      setError(message); setBusy(false)
    }
    try {
      let text: string
      if (file) {
        if (file.size > MAX_BYTES) { fail('File exceeds the 10 MiB upload limit. Try a smaller JSON dataset.'); return }
        text = await file.text()
      } else {
        const controller = new AbortController(); abortRef.current = controller
        const response = await fetch(import.meta.env.BASE_URL + 'data/filings.json', { signal: controller.signal })
        if (!response.ok) throw new Error('Could not load the bundled dataset (HTTP ' + response.status + ').')
        text = await response.text()
      }
      if (request !== serial.current) return
      const worker = new Worker(new URL('./data.worker.ts', import.meta.url), { type: 'module' })
      workerRef.current = worker
      worker.onerror = () => { worker.terminate(); fail('Dataset processing failed. Try another JSON file or reset.'); }
      worker.onmessage = (event: MessageEvent<{ result?: ProcessedCompany; error?: string }>) => {
        worker.terminate()
        if (request !== serial.current) return
        workerRef.current = null
        const result = event.data.result
        if (!result || result.status === 'error') {
          fail(event.data.error ?? result?.issues[0]?.message ?? 'The file is not a compatible JSON dataset.')
          return
        }
        setCompany(result); setVersion(v => v + 1); setFilename(file?.name ?? DEFAULT_FILENAME); setIsSample(!file); setBusy(false)
      }
      worker.postMessage(text)
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Unable to read the dataset.')
    }
  }, [cancel])
  useEffect(() => { void load(); return cancel }, [load, cancel])
  return { company, version, filename, isSample, busy, error, upload: (file: File) => void load(file), reset: () => void load() }
}
