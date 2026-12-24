/** False without WebGL, and on phones with little memory or a data-saving connection: they get stills. */
export function canShow3d() {
  if (navigator.connection?.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2)) return false;
  const context = document.createElement('canvas').getContext('webgl2');
  context?.getExtension('WEBGL_lose_context')?.loseContext();
  return Boolean(context);
}
