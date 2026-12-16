import { CryptoDigestAlgorithm, digest, getRandomValues } from "expo-crypto";

// Supabase PKCE needs a secure verifier and SHA-256 over its UTF-8 bytes.
// Keep native WebCrypto methods wherever they exist.
const cryptoApi = globalThis.crypto ?? Object.assign(globalThis, { crypto: {} }).crypto;
if (typeof cryptoApi.getRandomValues !== "function") {
  Object.assign(cryptoApi, { getRandomValues });
}
if (!cryptoApi.subtle) Object.assign(cryptoApi, { subtle: {} });
if (typeof cryptoApi.subtle.digest !== "function") {
  Object.assign(cryptoApi.subtle, {
    async digest(algorithm: string | { name: string }, data: BufferSource) {
      const name = typeof algorithm === "string" ? algorithm : algorithm.name;
      if (name.toUpperCase() !== "SHA-256") {
        throw new Error("Only SHA-256 is available in the PKCE adapter.");
      }
      return digest(CryptoDigestAlgorithm.SHA256, data);
    },
  });
}
