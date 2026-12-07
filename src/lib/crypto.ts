import * as Crypto from 'expo-crypto';

/**
 * Hash de contraseña para la demo local.
 *
 * Esto es didáctico: en producción la contraseña se valida en un backend con
 * bcrypt/Argon2. Aquí usamos SHA-256 con sal para no guardar texto plano.
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
    return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${password}`);
}

export function createSalt(): string {
    return Crypto.randomUUID();
}
