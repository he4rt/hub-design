import { Award, Link2, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import type { LearningRecord } from '@/mocks/db'
import './certifications-field.css'

/** A new certification row; `rowId` exists only on the client and is dropped before the action. */
export type CertificationRow = { rowId: string; name: string; issuer: string; year: string; url: string }

const FIRST_YEAR = 1980
// The year the page loaded; a certification is never from the future.
const THIS_YEAR = new Date().getFullYear()
const YEARS = Array.from({ length: THIS_YEAR - FIRST_YEAR + 1 }, (_, i) => String(THIS_YEAR - i)).map((y) => ({ value: y, label: y }))

function newCertificationRow(): CertificationRow {
  return { rowId: crypto.randomUUID(), name: '', issuer: '', year: '', url: '' }
}

/** The member's "Cursos e certificações" on the profile, read only, and new ones added here, which go to the profile. */
export function CertificationsField({
  saved,
  rows,
  onChange,
}: {
  saved: LearningRecord[]
  rows: CertificationRow[]
  onChange: (rows: CertificationRow[]) => void
}) {
  const add = () => onChange([...rows, newCertificationRow()])
  const update = (rowId: string, patch: Partial<CertificationRow>) => onChange(rows.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r)))

  return (
    <TooltipProvider delayDuration={300}>
      <div className="certifications-field">
        {saved.length === 0 && rows.length === 0 && (
          <button type="button" className="certifications-field__empty" onClick={add}>
            <span className="certifications-field__empty-title">
              <Plus size={16} aria-hidden />
              Adicionar certificação
            </span>
            <span className="certifications-field__meta">Cursos, formações ou certificações de que você tem orgulho.</span>
          </button>
        )}

        {saved.length > 0 && (
          <ul className="certifications-field__saved">
            {saved.map((c) => (
              <li key={c.id}>
                <Award size={18} aria-hidden className="certifications-field__icon" />
                <span className="certifications-field__text">
                  <span className="certifications-field__name" title={c.title}>
                    {c.title}
                  </span>
                  <span className="certifications-field__meta">
                    {[c.description, c.completedAt.slice(0, 4)].filter(Boolean).join(', ')}
                  </span>
                </span>
                {c.url && (
                  <a href={c.url} target="_blank" rel="noreferrer" className="certifications-field__credential">
                    Ver credencial
                  </a>
                )}
              </li>
            ))}
          </ul>
        )}

        {rows.map((row, i) => {
          const id = `cert-${row.rowId}`
          return (
            <div key={row.rowId} className="certifications-field__card" data-filled={row.name.trim() ? true : undefined}>
              <header className="certifications-field__card-head">
                <Award size={18} aria-hidden className="certifications-field__card-icon" />
                <span className="certifications-field__text">
                  <span className="certifications-field__name" title={row.name || undefined}>
                    {row.name.trim() || `Nova certificação`}
                  </span>
                  <span className="certifications-field__meta">{[row.issuer.trim(), row.year].filter(Boolean).join(', ') || 'Emissor e ano'}</span>
                </span>
                <Tooltip label="Remover certificação">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label={`Remover certificação ${i + 1}`}
                    onClick={() => onChange(rows.filter((r) => r.rowId !== row.rowId))}
                  >
                    <Trash2 size={16} aria-hidden />
                  </Button>
                </Tooltip>
              </header>
              <div className="certifications-field__fields">
                <div className="certifications-field__field" data-area="name">
                  <Label htmlFor={`${id}-name`}>Certificação</Label>
                  <Input id={`${id}-name`} placeholder="Ex.: AWS Solutions Architect" value={row.name} onChange={(e) => update(row.rowId, { name: e.target.value })} />
                </div>
                <div className="certifications-field__field" data-area="issuer">
                  <Label htmlFor={`${id}-issuer`}>Emissor</Label>
                  <Input id={`${id}-issuer`} placeholder="Ex.: Amazon (AWS)" value={row.issuer} onChange={(e) => update(row.rowId, { issuer: e.target.value })} />
                </div>
                <div className="certifications-field__field" data-area="year">
                  <Label htmlFor={`${id}-year`}>Ano</Label>
                  <Combobox
                    id={`${id}-year`}
                    placeholder="Ano"
                    inputMode="numeric"
                    options={YEARS}
                    value={row.year || null}
                    onValueChange={(year) => update(row.rowId, { year: year ?? '' })}
                    emptyText="Ano inválido."
                  />
                </div>
                <div className="certifications-field__field" data-area="url">
                  <Label htmlFor={`${id}-url`} className="certifications-field__sr">
                    Link da credencial
                  </Label>
                  <div className="certifications-field__link">
                    <Link2 size={16} aria-hidden />
                    <Input
                      id={`${id}-url`}
                      inputMode="url"
                      placeholder="Link da credencial (opcional)"
                      value={row.url}
                      onChange={(e) => update(row.rowId, { url: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {(saved.length > 0 || rows.length > 0) && (
          <Button type="button" variant="secondary" size="sm" onClick={add}>
            <Plus size={16} aria-hidden />
            Adicionar certificação
          </Button>
        )}
      </div>
    </TooltipProvider>
  )
}
