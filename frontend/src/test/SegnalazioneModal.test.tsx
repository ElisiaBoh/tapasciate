import '@testing-library/jest-dom'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import SegnalazioneModal from '../components/SegnalazioneModal/SegnalazioneModal'

const FIELD_LABELS = [
  'Nome dell\'evento',
  'Data',
  'Città / luogo',
  'Organizzatore',
  'Link alla pagina dell\'evento',
  'Note',
  'Il tuo nome',
  'La tua email',
]

const FIELD_VALUES = {
  'Nome dell\'evento': 'Tapasciata Test',
  'Data': '2027-03-15',
  'Città / luogo': 'Bergamo',
  'Organizzatore': 'Gruppo Podistico',
  'Link alla pagina dell\'evento': 'https://example.com/evento',
  'Note': 'Evento di prova',
  'Il tuo nome': 'Mario Rossi',
  'La tua email': 'mario@example.com',
}

function renderModal(onClose = jest.fn()) {
  render(<SegnalazioneModal onClose={onClose} />)
  return { onClose }
}

function fillAllFields() {
  fireEvent.change(screen.getByLabelText(/nome dell'evento/i), { target: { value: FIELD_VALUES['Nome dell\'evento'] } })
  fireEvent.change(screen.getByLabelText(/data/i), { target: { value: FIELD_VALUES['Data'] } })
  fireEvent.change(screen.getByLabelText(/città \/ luogo/i), { target: { value: FIELD_VALUES['Città / luogo'] } })
  fireEvent.change(screen.getByLabelText(/organizzatore/i), { target: { value: FIELD_VALUES['Organizzatore'] } })
  fireEvent.change(screen.getByLabelText(/link alla pagina/i), { target: { value: FIELD_VALUES['Link alla pagina dell\'evento'] } })
  fireEvent.change(screen.getByLabelText(/note/i), { target: { value: FIELD_VALUES['Note'] } })
  fireEvent.change(screen.getByLabelText(/il tuo nome/i), { target: { value: FIELD_VALUES['Il tuo nome'] } })
  fireEvent.change(screen.getByLabelText(/la tua email/i), { target: { value: FIELD_VALUES['La tua email'] } })
}

// AC-03: modal opens with dialog role, backdrop, scroll lock
describe('SegnalazioneModal — struttura', () => {
  it('è un dialog con backdrop che blocca lo scroll (AC-03)', () => {
    renderModal()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByTestId('sg-backdrop')).toBeInTheDocument()
    expect(document.body.style.overflow).toBe('hidden')
  })

  // AC-04: title + aria-labelledby
  it('ha il titolo "Segnala una tapasciata" come nome accessibile (AC-04)', () => {
    renderModal()
    expect(screen.getByRole('dialog', { name: 'Segnala una tapasciata' })).toBeInTheDocument()
  })

  // AC-13: ARIA attributes
  it('ha role=dialog, aria-modal=true e aria-labelledby sul titolo (AC-13)', () => {
    renderModal()
    const dialog = screen.getByRole('dialog')
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(dialog).toHaveAttribute('aria-labelledby')
    const labelId = dialog.getAttribute('aria-labelledby')!
    expect(document.getElementById(labelId)).toHaveTextContent('Segnala una tapasciata')
  })

  // AC-13: focus moves into dialog on open
  it('il focus entra nel dialog all\'apertura (AC-13)', () => {
    renderModal()
    expect(screen.getByRole('dialog').contains(document.activeElement)).toBe(true)
  })
})

// AC-05 / AC-16: 8 fields all present and required
describe('SegnalazioneModal — campi', () => {
  it('mostra tutti e 8 i campi richiesti al montaggio (AC-05, AC-16)', () => {
    renderModal()
    FIELD_LABELS.forEach(label => {
      expect(screen.getByLabelText(new RegExp(label.replace(/[/()]/g, '\\$&'), 'i'))).toBeInTheDocument()
    })
  })

  it('tutti i campi hanno l\'attributo required (AC-05)', () => {
    renderModal()
    FIELD_LABELS.forEach(label => {
      const input = screen.getByLabelText(new RegExp(label.replace(/[/()]/g, '\\$&'), 'i'))
      expect(input).toBeRequired()
    })
  })

  it('i tipi degli input sono corretti (AC-05)', () => {
    renderModal()
    expect(screen.getByLabelText(/nome dell'evento/i)).toHaveAttribute('type', 'text')
    expect(screen.getByLabelText(/data/i)).toHaveAttribute('type', 'date')
    expect(screen.getByLabelText(/link alla pagina/i)).toHaveAttribute('type', 'url')
    expect(screen.getByLabelText(/la tua email/i)).toHaveAttribute('type', 'email')
    // Note (textarea) does not have a type attribute
    const note = screen.getByLabelText(/note/i)
    expect(note.tagName.toLowerCase()).toBe('textarea')
  })

  it('ogni input ha un label associato (AC-13)', () => {
    renderModal()
    FIELD_LABELS.forEach(label => {
      const input = screen.getByLabelText(new RegExp(label.replace(/[/()]/g, '\\$&'), 'i'))
      expect(input).toBeInTheDocument()
    })
  })
})

// AC-06: native validation — no fetch call with empty fields
describe('SegnalazioneModal — validazione', () => {
  it('non chiama fetch se i campi sono vuoti (AC-06)', () => {
    const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as Response)
    renderModal()
    // Click submit without filling fields — native validation should block the fetch
    fireEvent.click(screen.getByRole('button', { name: /invia/i }))
    expect(mockFetch).not.toHaveBeenCalled()
    mockFetch.mockRestore()
  })
})

// AC-07: submission calls fetch with correct arguments
describe('SegnalazioneModal — invio', () => {
  it('chiama fetch su "/" con POST e Content-Type URL-encoded (AC-07)', async () => {
    const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as Response)
    renderModal()
    fillAllFields()
    await act(async () => {
      fireEvent.submit(screen.getByRole('form'))
    })
    expect(mockFetch).toHaveBeenCalledWith(
      '/',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ 'Content-Type': 'application/x-www-form-urlencoded' }),
      })
    )
    const body = (mockFetch.mock.calls[0][1] as RequestInit).body as string
    expect(body).toMatch(/^form-name=segnalazione/)
    mockFetch.mockRestore()
  })

  // AC-14: no extra fields in payload
  it('il body contiene solo form-name e gli 8 campi (AC-14)', async () => {
    const mockFetch = jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as Response)
    renderModal()
    fillAllFields()
    await act(async () => {
      fireEvent.submit(screen.getByRole('form'))
    })
    const body = (mockFetch.mock.calls[0][1] as RequestInit).body as string
    const decoded = new URLSearchParams(body)
    expect(decoded.get('form-name')).toBe('segnalazione')
    // Should have exactly 9 keys: form-name + 8 fields
    expect(Array.from(decoded.keys())).toHaveLength(9)
    mockFetch.mockRestore()
  })
})

// AC-08 / AC-17: success state
describe('SegnalazioneModal — stato successo', () => {
  it('dopo invio riuscito mostra il messaggio di conferma e nasconde il form (AC-08, AC-17)', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as Response)
    renderModal()
    fillAllFields()
    await act(async () => {
      fireEvent.submit(screen.getByRole('form'))
    })
    await waitFor(() => {
      expect(screen.getByText(/grazie/i)).toBeInTheDocument()
    })
    FIELD_LABELS.forEach(label => {
      expect(screen.queryByLabelText(new RegExp(label.replace(/[/()]/g, '\\$&'), 'i'))).not.toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: /chiudi/i })).toBeInTheDocument()
    jest.restoreAllMocks()
  })

  // AC-21: GTM event on success
  it('dopo invio riuscito aggiunge segnalazione_submitted a dataLayer (AC-21)', async () => {
    ;(window as any).dataLayer = []
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: true } as Response)
    renderModal()
    fillAllFields()
    await act(async () => {
      fireEvent.submit(screen.getByRole('form'))
    })
    await waitFor(() => {
      expect((window as any).dataLayer).toContainEqual(
        expect.objectContaining({ event: 'segnalazione_submitted' })
      )
    })
    jest.restoreAllMocks()
  })
})

// AC-09 / AC-18: error state
describe('SegnalazioneModal — stato errore', () => {
  it('dopo un errore di rete mostra il messaggio di errore e mantiene il form (AC-09, AC-18)', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('Network error'))
    renderModal()
    fillAllFields()
    await act(async () => {
      fireEvent.submit(screen.getByRole('form'))
    })
    await waitFor(() => {
      expect(screen.getByText(/errore/i)).toBeInTheDocument()
    })
    expect(screen.getByLabelText(/nome dell'evento/i)).toBeInTheDocument()
    jest.restoreAllMocks()
  })

  it('dopo risposta non-ok mostra il messaggio di errore (AC-09)', async () => {
    jest.spyOn(global, 'fetch').mockResolvedValue({ ok: false, status: 500 } as Response)
    renderModal()
    fillAllFields()
    await act(async () => {
      fireEvent.submit(screen.getByRole('form'))
    })
    await waitFor(() => {
      expect(screen.getByText(/errore/i)).toBeInTheDocument()
    })
    jest.restoreAllMocks()
  })
})

// AC-10: loading state
describe('SegnalazioneModal — stato caricamento', () => {
  it('durante l\'invio il pulsante è disabilitato con label "Invio in corso" (AC-10)', async () => {
    jest.spyOn(global, 'fetch').mockReturnValue(new Promise(() => {}))
    renderModal()
    fillAllFields()
    await act(async () => {
      fireEvent.submit(screen.getByRole('form'))
    })
    const submitBtn = screen.getByRole('button', { name: /invio in corso/i })
    expect(submitBtn).toBeDisabled()
    jest.restoreAllMocks()
  })
})

// AC-11: modal closes
describe('SegnalazioneModal — chiusura', () => {
  it('si chiude con il pulsante di chiusura (AC-11)', () => {
    const { onClose } = renderModal()
    fireEvent.click(screen.getByRole('button', { name: /chiudi/i }))
    expect(onClose).toHaveBeenCalled()
  })

  it('si chiude con il tasto Escape (AC-11)', () => {
    const { onClose } = renderModal()
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' })
    expect(onClose).toHaveBeenCalled()
  })

  it('si chiude cliccando il backdrop (AC-11)', () => {
    const { onClose } = renderModal()
    fireEvent.click(screen.getByTestId('sg-backdrop'))
    expect(onClose).toHaveBeenCalled()
  })
})

// AC-12: reopening resets the form
describe('SegnalazioneModal — reset al riavvio', () => {
  it('smontando e rimontando il componente i campi tornano vuoti (AC-12)', () => {
    const { unmount } = render(<SegnalazioneModal onClose={jest.fn()} />)
    fireEvent.change(screen.getByLabelText(/nome dell'evento/i), { target: { value: 'Valore digitato' } })
    expect(screen.getByLabelText(/nome dell'evento/i)).toHaveValue('Valore digitato')
    unmount()
    render(<SegnalazioneModal onClose={jest.fn()} />)
    expect(screen.getByLabelText(/nome dell'evento/i)).toHaveValue('')
  })
})
