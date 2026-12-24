// First visit: the site root opens the origin story once. Named pages, index.html included, never redirect.
// Change the version to show a new story again to people who have seen this one.
export const INTRO_KEY = 'corelab_story_completed_v1';

/**
 * Inline script for the <head> of index.html, so that it runs before anything is painted. It stays on the
 * homepage when storage cannot be written (the story could never be marked as seen), when the address has
 * a hash, and when it carries the parameters of a Supabase email link.
 */
export const introScript = `(function (l, k, s) {
  try {
    if (!/\\/$/.test(l.pathname) || l.hash || /[?&](code|error|token)/.test(l.search)) return;
    if (localStorage.getItem(k)) return;
    localStorage.setItem(k + '_probe', '1');
    localStorage.removeItem(k + '_probe');
    s.visibility = 'hidden';
    setTimeout(function () { s.visibility = ''; }, 4000);
    l.replace('./story.html');
  } catch (e) {}
})(location, '${INTRO_KEY}', document.documentElement.style);`;

export function finishIntro() {
  try {
    localStorage.setItem(INTRO_KEY, new Date().toISOString());
  } catch {
    // Without storage the root address simply opens the homepage; see introScript.
  }
}
