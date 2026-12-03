import type { NextConfig } from 'next';

const config: NextConfig = {
  // Native modules must not be bundled by Next.
  serverExternalPackages: ['better-sqlite3', '@lancedb/lancedb'],
};

export default config;
