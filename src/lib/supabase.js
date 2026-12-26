let loading;
/**
 * The Supabase client and the auth service. They are two thirds of the script of a page, so they are a
 * separate file that loads beside the page and never holds up its first frame.
 */
export function backend() {
  loading ??= import('./supabase-client.js').catch((error) => {
    loading = undefined; // The next attempt may have a connection again.
    throw error;
  });
  return loading;
}
