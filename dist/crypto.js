"use strict";
// Standard Web Crypto API for HMAC-SHA256 signing
// Compatible with Node 15+, Browsers, and modern React Native
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateHmacSignature = generateHmacSignature;
async function generateHmacSignature(payload, secretKey) {
    const encoder = new TextEncoder();
    const keyData = encoder.encode(secretKey);
    const data = encoder.encode(payload);
    const cryptoKey = await crypto.subtle.importKey('raw', keyData.buffer, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
    const signatureBuffer = await crypto.subtle.sign('HMAC', cryptoKey, data.buffer);
    // Convert ArrayBuffer to Hex string
    const hashArray = Array.from(new Uint8Array(signatureBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}
