'use server';

import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

export async function cerrarSesion() {
  await createClient().auth.signOut();
  redirect('/login');
}
