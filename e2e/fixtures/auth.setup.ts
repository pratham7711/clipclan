import { test as setup } from '@playwright/test';
import path from 'path';
import fs from 'fs';

const authFile = path.join(__dirname, '.auth.json');

setup('authenticate as admin', async () => {
  // Generate a valid NextAuth JWT directly using encode from next-auth/jwt.
  // This bypasses the DB-dependent login flow (Supabase may be paused on free tier).
  const { encode } = await import('next-auth/jwt');

  /* No fallback: the old literal here was the secret production ended up running on, and the repo is public.
     playwright.config loads .env.local and CI generates a throwaway secret, so a missing value is a setup error. */
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error('NEXTAUTH_SECRET is not set: add it to .env.local (playwright.config loads it) or export it');
  const cookieName = 'authjs.session-token';

  const token = await encode({
    token: {
      sub: 'cmnbxspfv00016vfdz6yuds55',
      id: 'cmnbxspfv00016vfdz6yuds55',
      email: 'admin@demo.com',
      name: 'Admin',
      orgId: 'cmnbxsoos00006vfd7jhdvusb',
      role: 'OWNER',
    },
    secret,
    salt: cookieName,
  });

  const authData = {
    cookies: [
      {
        name: cookieName,
        value: token,
        domain: 'localhost',
        path: '/',
        expires: -1,
        httpOnly: true,
        secure: false,
        sameSite: 'Lax' as const,
      },
    ],
    origins: [],
  };

  fs.mkdirSync(path.dirname(authFile), { recursive: true });
  fs.writeFileSync(authFile, JSON.stringify(authData, null, 2));
});
