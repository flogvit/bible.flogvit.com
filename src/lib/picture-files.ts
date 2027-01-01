// Where the readers' own pictures are kept: a private bucket (S3_BUCKET and its keys), or a folder in
// development (PICTURES_DIR). A key begins with the number of the account, `<uid>/…`.

import { S3Client } from 'bun';
import { mkdir, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';

export interface PictureFiles {
  put(key: string, data: Uint8Array, type: string): Promise<void>;
  remove(key: string): Promise<void>;
  /** Where the browser fetches it for the next hour, or the file itself where there is no bucket. */
  open(key: string, type: string): Promise<string | Blob>;
}

/** How long an address into the bucket holds. */
export const OPEN_SECONDS = 3600;

const folder = (root: string): PictureFiles => ({
  async put(key, data) {
    await mkdir(dirname(join(root, key)), { recursive: true });
    await Bun.write(join(root, key), data);
  },
  remove: (key) => rm(join(root, key), { force: true }),
  open: async (key, type) => new Blob([await Bun.file(join(root, key)).arrayBuffer()], { type }),
});

function bucket(name: string): PictureFiles {
  const region = process.env.S3_REGION || 'fr-par';
  const s3 = new S3Client({
    bucket: name, region, endpoint: process.env.S3_ENDPOINT || `https://s3.${region}.scw.cloud`,
    accessKeyId: process.env.S3_ACCESS_KEY, secretAccessKey: process.env.S3_SECRET_KEY,
  });
  return {
    put: async (key, data, type) => void (await s3.write(key, data, { type })),
    remove: (key) => s3.delete(key),
    open: async (key) => s3.presign(key, { method: 'GET', expiresIn: OPEN_SECONDS }),
  };
}

/** Null when nothing is set up: pictures are then only linked to. */
export function pictureFiles(): PictureFiles | null {
  if (process.env.S3_BUCKET) return bucket(process.env.S3_BUCKET);
  return process.env.PICTURES_DIR ? folder(process.env.PICTURES_DIR) : null;
}
/** A folder on one's own machine costs nobody room. */
export const isCounted = () => Boolean(process.env.S3_BUCKET);
