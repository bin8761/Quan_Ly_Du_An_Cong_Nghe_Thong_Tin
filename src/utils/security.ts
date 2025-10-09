import { timingSafeEqual } from "crypto";

export function timingSafeEqualString(
  a: string,
  b: string,
  encoding: BufferEncoding = "utf8",
): boolean {
  const bufferA = Buffer.from(a, encoding);
  const bufferB = Buffer.from(b, encoding);

  const len = Math.max(bufferA.length, bufferB.length);
  if (len === 0) {
    return true;
  }

  const paddedA = Buffer.alloc(len);
  const paddedB = Buffer.alloc(len);
  bufferA.copy(paddedA, len - bufferA.length);
  bufferB.copy(paddedB, len - bufferB.length);

  return timingSafeEqual(paddedA, paddedB) && bufferA.length === bufferB.length;
}
