import { SignJWT, jwtVerify } from 'jose';
import { environment } from '../config/environment.js';

const TOKEN_LIFETIME = '8h';

function getSecret() {
  if (!environment.jwtSecret || Buffer.byteLength(environment.jwtSecret) < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 characters before authentication can be used.');
  }

  return new TextEncoder().encode(environment.jwtSecret);
}

export function generateToken(user) {
  return new SignJWT({ email: user.email, role: user.role })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime(TOKEN_LIFETIME)
    .sign(getSecret());
}

export async function verifyToken(token) {
  const { payload } = await jwtVerify(token, getSecret(), { algorithms: ['HS256'] });
  return payload;
}
