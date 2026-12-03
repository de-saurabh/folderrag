import path from 'node:path';
import * as lancedb from '@lancedb/lancedb';
import { config } from './config';

/** LanceDB is embedded: it's just a folder, no server. One table per RAG comes in M3. */
export function openVectorStore(dir = path.join(config.dataDir, 'vectors')) {
  return lancedb.connect(dir);
}
