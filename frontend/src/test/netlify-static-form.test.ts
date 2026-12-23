import * as fs from 'fs'
import * as path from 'path'

// AC-07b: index.html contains the hidden static form for Netlify bot detection
describe('Netlify static form in public/index.html', () => {
  let html: string

  beforeAll(() => {
    const indexPath = path.resolve(__dirname, '../../public/index.html')
    html = fs.readFileSync(indexPath, 'utf-8')
  })

  it('contiene un form con name="segnalazione" e attributo netlify (AC-07b)', () => {
    expect(html).toMatch(/name="segnalazione"/)
    // Netlify accepts both data-netlify="true" and the netlify attribute
    const hasNetlifyAttr = /data-netlify="true"/.test(html) || /<form[^>]*\snetlify[\s>]/.test(html)
    expect(hasNetlifyAttr).toBe(true)
  })

  it('contiene un input nascosto per form-name (AC-07b)', () => {
    expect(html).toMatch(/name="form-name"/)
  })

  it('contiene tutti e 8 i campi richiesti nel form statico (AC-07b)', () => {
    const requiredFields = [
      'nome-evento',
      'data',
      'citta-luogo',
      'organizzatore',
      'link',
      'note',
      'nome-mittente',
      'email-mittente',
    ]
    requiredFields.forEach(field => {
      expect(html).toMatch(new RegExp(`name="${field}"`))
    })
  })
})
