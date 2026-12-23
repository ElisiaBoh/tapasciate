export function encodeNetlifyForm(formName: string, fields: Record<string, string>): string {
  const pairs = [
    `${encodeURIComponent('form-name')}=${encodeURIComponent(formName)}`,
    ...Object.entries(fields).map(
      ([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`
    ),
  ]
  return pairs.join('&')
}

export async function submitNetlifyForm(formName: string, fields: Record<string, string>): Promise<void> {
  const response = await fetch('/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: encodeNetlifyForm(formName, fields),
  })
  if (!response.ok) {
    throw new Error(`Form submission failed with status ${response.status}`)
  }
}
