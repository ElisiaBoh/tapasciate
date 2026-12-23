import { useState } from 'react'
import type { FormEvent } from 'react'
import { useModal } from '../../hooks/useModal'
import Tile from '../Tile/Tile'
import { submitNetlifyForm } from '../../utils/netlifyForms'
import { pushDataLayer } from '../../utils/gtm'
import './SegnalazioneModal.css'

type Status = 'idle' | 'submitting' | 'success' | 'error'

interface Props {
  onClose: () => void
}

export default function SegnalazioneModal({ onClose }: Props) {
  const [status, setStatus] = useState<Status>('idle')
  const { containerRef, onKeyDown } = useModal(onClose)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.target as HTMLFormElement
    if (!form.checkValidity()) return
    setStatus('submitting')
    const data = new FormData(form)
    const fields: Record<string, string> = {}
    data.forEach((value, key) => { fields[key] = value as string })
    try {
      await submitNetlifyForm('segnalazione', fields)
      setStatus('success')
      pushDataLayer('segnalazione_submitted')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="sg-backdrop" data-testid="sg-backdrop" onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <div
        className="sg-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sg-title"
        tabIndex={-1}
        ref={containerRef}
        onKeyDown={onKeyDown}
      >
        <div className="sg-head">
          <h2 id="sg-title">Segnala una tapasciata</h2>
          {status !== 'success' && (
            <button type="button" className="sg-close" aria-label="Chiudi" onClick={onClose}>
              <Tile icon="close" />
            </button>
          )}
        </div>

        {status === 'success' ? (
          <div className="sg-success">
            <p>Grazie! La tua segnalazione è stata inviata.</p>
            <button type="button" className="sg-btn" onClick={onClose}>Chiudi</button>
          </div>
        ) : (
          <form className="sg-form" role="form" onSubmit={onSubmit} noValidate={false}>
            {status === 'error' && (
              <div className="sg-error">
                Si è verificato un errore. Riprova più tardi.
              </div>
            )}
            <div className="sg-field">
              <label htmlFor="sg-nome-evento">Nome dell&apos;evento</label>
              <input id="sg-nome-evento" name="nome-evento" type="text" required />
            </div>
            <div className="sg-field">
              <label htmlFor="sg-data">Data</label>
              <input id="sg-data" name="data" type="date" required />
            </div>
            <div className="sg-field">
              <label htmlFor="sg-citta-luogo">Città / luogo</label>
              <input id="sg-citta-luogo" name="citta-luogo" type="text" required />
            </div>
            <div className="sg-field">
              <label htmlFor="sg-organizzatore">Organizzatore</label>
              <input id="sg-organizzatore" name="organizzatore" type="text" required />
            </div>
            <div className="sg-field">
              <label htmlFor="sg-link">Link alla pagina dell&apos;evento</label>
              <input id="sg-link" name="link" type="url" required />
            </div>
            <div className="sg-field">
              <label htmlFor="sg-note">Note</label>
              <textarea id="sg-note" name="note" required />
            </div>
            <div className="sg-field">
              <label htmlFor="sg-nome-mittente">Il tuo nome</label>
              <input id="sg-nome-mittente" name="nome-mittente" type="text" required />
            </div>
            <div className="sg-field">
              <label htmlFor="sg-email-mittente">La tua email</label>
              <input id="sg-email-mittente" name="email-mittente" type="email" required />
            </div>
            <div className="sg-actions">
              <button type="submit" className="sg-btn" disabled={status === 'submitting'}>
                {status === 'submitting' ? 'Invio in corso…' : 'Invia la segnalazione'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
