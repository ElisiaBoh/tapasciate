import { test, expect, type Page } from '@playwright/test'

// --- Mock helpers (reused from ui.spec.ts pattern) ---

function isoDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

const lombardiaBG = { city: 'Bergamo', province: 'BG', province_name: 'Bergamo', region: 'Lombardia' }

function mockEvent(id: number, name: string, date: string, location: typeof lombardiaBG) {
  return {
    id, name, date, location,
    poster_pages: [], organizer: null, distances: [],
    url: `https://example.com/${id}`,
    location_id: id,
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
  }
}

const mockEvents = [
  mockEvent(1, 'Tapasciata dei Colli', isoDate(new Date(Date.now() + 7 * 86400000)), lombardiaBG),
]

async function mockSupabase(page: Page, data: unknown[]) {
  await page.route('**/rest/v1/events**', route =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(data) })
  )
}

// --- Tests ---

// AC-01: button only on home page
test.describe('Pulsante Segnala (AC-01)', () => {
  test('il pulsante appare sulla home "/"', async ({ page }) => {
    await mockSupabase(page, mockEvents)
    await page.goto('/')
    await expect(page.getByRole('button', { name: /segnala una tapasciata/i })).toBeVisible()
  })

  test('il pulsante NON appare su una pagina regione', async ({ page }) => {
    await mockSupabase(page, mockEvents)
    await page.goto('/lombardia')
    await expect(page.getByRole('button', { name: /segnala una tapasciata/i })).toHaveCount(0)
  })

  test('il pulsante NON appare su una pagina provincia', async ({ page }) => {
    await mockSupabase(page, mockEvents)
    await page.goto('/lombardia/bergamo')
    await expect(page.getByRole('button', { name: /segnala una tapasciata/i })).toHaveCount(0)
  })

  test('il pulsante NON appare su una pagina evento', async ({ page }) => {
    await mockSupabase(page, mockEvents)
    await page.goto('/evento/1-tapasciata-dei-colli')
    await expect(page.getByRole('button', { name: /segnala una tapasciata/i })).toHaveCount(0)
  })
})

// AC-02: button position — after main, before footer
test('il pulsante è dopo il contenuto principale e prima del footer (AC-02)', async ({ page }) => {
  await mockSupabase(page, mockEvents)
  await page.goto('/')
  const button = page.getByRole('button', { name: /segnala una tapasciata/i })
  const footer = page.locator('footer')
  await expect(button).toBeVisible()
  await expect(footer).toBeVisible()
  // The button's bounding box Y should be less than the footer's Y (button appears above footer)
  const buttonBox = await button.boundingBox()
  const footerBox = await footer.boundingBox()
  expect(buttonBox!.y).toBeLessThan(footerBox!.y)
})

// AC-19: full happy path with mocked Netlify POST
test.describe('Form Segnalazione — percorso completo (AC-19)', () => {
  test('apre il modal, compila il form, invia e vede il messaggio di successo', async ({ page }) => {
    await mockSupabase(page, mockEvents)

    // Mock the Netlify Forms POST to return 200
    await page.route('/', route => {
      if (route.request().method() === 'POST') {
        route.fulfill({ status: 200, body: '' })
      } else {
        route.continue()
      }
    })

    await page.goto('/')

    // Open modal
    await page.getByRole('button', { name: /segnala una tapasciata/i }).click()
    const dialog = page.getByRole('dialog', { name: /segnala una tapasciata/i })
    await expect(dialog).toBeVisible()

    // Fill all 8 required fields
    await dialog.getByLabel(/nome dell'evento/i).fill('Tapasciata Test')
    await dialog.getByLabel(/data/i).fill('2027-03-15')
    await dialog.getByLabel(/città \/ luogo/i).fill('Bergamo')
    await dialog.getByLabel(/organizzatore/i).fill('Gruppo Podistico')
    await dialog.getByLabel(/link alla pagina/i).fill('https://example.com/evento')
    await dialog.getByLabel(/note/i).fill('Evento di prova')
    await dialog.getByLabel(/il tuo nome/i).fill('Mario Rossi')
    await dialog.getByLabel(/la tua email/i).fill('mario@example.com')

    // Submit
    await dialog.getByRole('button', { name: /invia/i }).click()

    // Assert success message
    await expect(dialog.getByText(/grazie/i)).toBeVisible()
    await expect(dialog.getByLabel(/nome dell'evento/i)).toHaveCount(0)
  })

  test('mostra il messaggio di errore se il POST fallisce', async ({ page }) => {
    await mockSupabase(page, mockEvents)
    await page.route('/', route => {
      if (route.request().method() === 'POST') {
        route.abort('failed')
      } else {
        route.continue()
      }
    })

    await page.goto('/')
    await page.getByRole('button', { name: /segnala una tapasciata/i }).click()
    const dialog = page.getByRole('dialog', { name: /segnala una tapasciata/i })

    await dialog.getByLabel(/nome dell'evento/i).fill('Tapasciata Test')
    await dialog.getByLabel(/data/i).fill('2027-03-15')
    await dialog.getByLabel(/città \/ luogo/i).fill('Bergamo')
    await dialog.getByLabel(/organizzatore/i).fill('Gruppo Podistico')
    await dialog.getByLabel(/link alla pagina/i).fill('https://example.com/evento')
    await dialog.getByLabel(/note/i).fill('Evento di prova')
    await dialog.getByLabel(/il tuo nome/i).fill('Mario Rossi')
    await dialog.getByLabel(/la tua email/i).fill('mario@example.com')

    await dialog.getByRole('button', { name: /invia/i }).click()
    await expect(dialog.getByText(/errore/i)).toBeVisible()
    await expect(dialog.getByLabel(/nome dell'evento/i)).toBeVisible()
  })
})

// AC-20: GTM dataLayer push on modal open
test('cliccando il pulsante aggiunge segnalazione_modal_open a dataLayer (AC-20)', async ({ page }) => {
  await mockSupabase(page, mockEvents)
  await page.goto('/')
  await page.getByRole('button', { name: /segnala una tapasciata/i }).click()
  const dataLayer = await page.evaluate(() => (window as any).dataLayer as unknown[])
  expect(dataLayer).toContainEqual(expect.objectContaining({ event: 'segnalazione_modal_open' }))
})
