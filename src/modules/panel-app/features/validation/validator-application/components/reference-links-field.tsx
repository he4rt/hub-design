import { Ellipsis, FileText, FileUser, Globe, Share2, X, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import './reference-links-field.css'

export type ReferenceKind = 'site' | 'article' | 'resume' | 'social' | 'other'

/** A reference row; `rowId` exists only on the client and is dropped before the action. */
export type ReferenceRow = { rowId: string; kind: ReferenceKind; url: string }

const KINDS: Record<ReferenceKind, { label: string; icon: LucideIcon; placeholder: string }> = {
  site: { label: 'Site', icon: Globe, placeholder: 'https://seu-site.dev' },
  article: { label: 'Artigo', icon: FileText, placeholder: 'https://… o artigo ou palestra' },
  resume: { label: 'Currículo', icon: FileUser, placeholder: 'https://… o link do currículo' },
  social: { label: 'Rede social', icon: Share2, placeholder: 'https://… o perfil' },
  other: { label: 'Outro', icon: Ellipsis, placeholder: 'https://…' },
}
const KIND_ORDER: ReferenceKind[] = ['site', 'article', 'resume', 'social', 'other']

function referenceRow(kind: ReferenceKind, url = ''): ReferenceRow {
  return { rowId: crypto.randomUUID(), kind, url }
}

/** References beyond LinkedIn and GitHub: the portfolio from the profile, then links added by kind. */
export function ReferenceLinksField({
  portfolio,
  rows,
  onChange,
}: {
  portfolio: string | null
  rows: ReferenceRow[]
  onChange: (rows: ReferenceRow[]) => void
}) {
  return (
    <div className="reference-links">
      {(portfolio || rows.length > 0) && (
        <ul className="reference-links__list">
          {portfolio && (
            <li className="reference-links__row" data-saved>
              <span className="reference-links__kind">
                <Globe size={16} aria-hidden />
                Portfólio
              </span>
              <span className="reference-links__url" title={portfolio}>
                {portfolio}
              </span>
              <Link to="/app/settings/profile" className="reference-links__edit">
                Editar
              </Link>
            </li>
          )}
          {rows.map((row) => (
            <li key={row.rowId} className="reference-links__row">
              <KindLabel kind={row.kind} />
              <Input
                aria-label={KINDS[row.kind].label}
                inputMode="url"
                placeholder={KINDS[row.kind].placeholder}
                value={row.url}
                onChange={(e) => onChange(rows.map((r) => (r.rowId === row.rowId ? { ...r, url: e.target.value } : r)))}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label={`Remover ${KINDS[row.kind].label.toLowerCase()}`}
                onClick={() => onChange(rows.filter((r) => r.rowId !== row.rowId))}
              >
                <X size={16} aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="reference-links__add" role="group" aria-label="Adicionar referência">
        {KIND_ORDER.map((kind) => {
          const Icon = KINDS[kind].icon
          return (
            <Button key={kind} type="button" variant="secondary" size="sm" onClick={() => onChange([...rows, referenceRow(kind)])}>
              <Icon size={16} aria-hidden />
              {KINDS[kind].label}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

function KindLabel({ kind }: { kind: ReferenceKind }) {
  const Icon = KINDS[kind].icon
  return (
    <span className="reference-links__kind">
      <Icon size={16} aria-hidden />
      {KINDS[kind].label}
    </span>
  )
}
