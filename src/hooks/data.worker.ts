import { processJSON } from '../engine/processDataset'

self.onmessage = (event: MessageEvent<string>) => {
  try { self.postMessage({ result: processJSON(event.data) }) }
  catch (error) { self.postMessage({ error: error instanceof Error ? error.message : 'Unable to process the dataset.' }) }
}
