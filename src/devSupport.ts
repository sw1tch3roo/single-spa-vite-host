const uniq = <T>(a: T[]) => Array.from(new Set(a))

// Определяем, что URL относится к dev-среде.
const isDevEntry = (u: string): boolean => {
  try {
    const { hostname } = new URL(u, location.href)

    return hostname.toLowerCase().includes('localhost')
  } catch {
    // На случай кривого урла из мап/overrides — просто игнорируем.
    return false
  }
}

const readImportMaps = async (): Promise<Record<string, string>> => {
  const scripts = Array.from(
    document.querySelectorAll<HTMLScriptElement>(
      'script[type="importmap-shim"]'
    )
  )
  const out: Record<string, string> = {}

  for (const s of scripts) {
    try {
      const text = s.src
        ? await (await fetch(s.src)).text()
        : s.textContent ?? ''
      const map = JSON.parse(text)
      Object.assign(out, map?.imports ?? {})
    } catch {}
  }

  return out
}

const readOverrides = (): Record<string, unknown> => {
  const imo = (window as any).importMapOverrides
  const maps = imo?.getOverrideMap?.()?.imports ?? {}

  return Object.fromEntries(
    Object.entries(maps).filter(([k]) => !imo?.isDisabled?.(k))
  )
}

const injected = new Set<string>()
const injectOnce = (key: string, el: HTMLScriptElement) => {
  if (injected.has(key)) return

  injected.add(key)
  document.head.append(el)
}

const installFor = async (origin: string) => {
  const isVite = await fetch(`${origin}/@vite/client`, { method: 'HEAD' })
    .then((r) => r.ok)
    .catch(() => false)

  if (!isVite) return

  const client = document.createElement('script')

  client.type = 'module-shim'
  client.src = `${origin}/@vite/client`
  injectOnce(`${origin}::vite-client`, client)

  const hasRefresh = await fetch(`${origin}/@react-refresh`, { method: 'HEAD' })
    .then((r) => r.ok)
    .catch(() => false)

  if (hasRefresh) {
    const pre = document.createElement('script')
    pre.type = 'module-shim'
    pre.text = `
      import { injectIntoGlobalHook } from '${origin}/@react-refresh';
      injectIntoGlobalHook(window);
      window.$RefreshReg$ = () => {};
      window.$RefreshSig$ = () => (t) => t;
      window.__vite_plugin_react_preamble_installed__ = true;
    `
    injectOnce(`${origin}::refresh`, pre)
  }
}

const collectDevOrigins = async (): Promise<string[]> => {
  const maps = await readImportMaps()
  const overrides = readOverrides()
  const allUrls = [...Object.values(maps), ...Object.values(overrides)].filter(
    (u): u is string => typeof u === 'string' && Boolean(u)
  )
  const devUrls = allUrls.filter(isDevEntry)

  return uniq(devUrls.map((u) => new URL(u, location.href).origin))
}

const installAll = async () => {
  const origins = await collectDevOrigins()
  await Promise.all(origins.map(installFor))

  return true
}

;(window as any).__vitePreambleReady = installAll()
