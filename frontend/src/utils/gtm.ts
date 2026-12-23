export function pushDataLayer(event: string, payload?: object): void {
  ;(window as any).dataLayer = (window as any).dataLayer || []
  ;(window as any).dataLayer.push({ event, ...payload })
}
