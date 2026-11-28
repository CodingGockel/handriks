// Löst Pfade zu Dateien aus /public relativ zur Vite-Base auf
// (lokal "/", auf GitHub Pages "/handriks/").
export function asset(path) {
  if (!path || typeof path !== 'string') return path
  const url = path.trim()
  if (/^(https?:)?\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) return url
  return import.meta.env.BASE_URL + url.replace(/^\.?\//, '')
}
