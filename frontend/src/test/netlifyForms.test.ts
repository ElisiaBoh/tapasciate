import { encodeNetlifyForm, submitNetlifyForm } from '../utils/netlifyForms'

const FIELDS = {
  'nome-evento': 'Tapasciata Test',
  data: '2027-03-15',
  'citta-luogo': 'Bergamo',
  organizzatore: 'Gruppo Podistico',
  link: 'https://example.com/evento',
  note: 'Evento di prova',
  'nome-mittente': 'Mario Rossi',
  'email-mittente': 'mario@example.com',
}

// AC-07: encodeNetlifyForm produces a valid x-www-form-urlencoded body
describe('encodeNetlifyForm', () => {
  it('inizia con form-name come primo campo (AC-07)', () => {
    const body = encodeNetlifyForm('segnalazione', FIELDS)
    expect(body).toMatch(/^form-name=segnalazione/)
  })

  it('contiene tutti i campi passati (AC-07)', () => {
    const body = encodeNetlifyForm('segnalazione', FIELDS)
    Object.entries(FIELDS).forEach(([key, value]) => {
      expect(body).toContain(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    })
  })

  it('non contiene campi extra oltre a form-name e quelli passati (AC-14)', () => {
    const body = encodeNetlifyForm('segnalazione', FIELDS)
    const decoded = new URLSearchParams(body)
    const keys = Array.from(decoded.keys())
    const expected = ['form-name', ...Object.keys(FIELDS)]
    expect(keys.sort()).toEqual(expected.sort())
  })

  it('codifica i caratteri speciali (AC-07)', () => {
    const body = encodeNetlifyForm('test', { field: 'valore con spazi & simboli' })
    expect(body).not.toContain(' ')
    // The & within the value must be percent-encoded as %26, not literal
    expect(new URLSearchParams(body).get('field')).toBe('valore con spazi & simboli')
    expect(body).toContain('%26')
  })
})

// AC-07: submitNetlifyForm chiama fetch con i parametri corretti
describe('submitNetlifyForm', () => {
  let mockFetch: jest.SpyInstance

  beforeEach(() => {
    mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as Response)
  })

  afterEach(() => {
    mockFetch.mockRestore()
  })

  it('chiama fetch su "/" con metodo POST (AC-07)', async () => {
    await submitNetlifyForm('segnalazione', FIELDS)
    expect(mockFetch).toHaveBeenCalledWith('/', expect.objectContaining({ method: 'POST' }))
  })

  it('usa Content-Type application/x-www-form-urlencoded (AC-07)', async () => {
    await submitNetlifyForm('segnalazione', FIELDS)
    const [, options] = mockFetch.mock.calls[0]
    expect((options as RequestInit).headers).toMatchObject({
      'Content-Type': 'application/x-www-form-urlencoded',
    })
  })

  it('il body inizia con form-name=segnalazione (AC-07)', async () => {
    await submitNetlifyForm('segnalazione', FIELDS)
    const [, options] = mockFetch.mock.calls[0]
    expect((options as RequestInit).body as string).toMatch(/^form-name=segnalazione/)
  })

  it('rigetta se la risposta non è ok (AC-09)', async () => {
    mockFetch.mockResolvedValue({ ok: false, status: 500 } as Response)
    await expect(submitNetlifyForm('segnalazione', FIELDS)).rejects.toThrow()
  })
})
