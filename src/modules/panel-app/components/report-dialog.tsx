import { Flag } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { useDb, type ReportReason, type ReportTargetType } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { REPORT_MESSAGE_MAX, REPORT_REASONS, REPORT_TARGET_LABELS } from '@/mocks/reports'
import { createReport } from '@/modules/panel-app/features/community/reports/actions'
import './report-dialog.css'

/**
 * "Denunciar": the member says what is wrong and brings proof, a link or a description. It is anonymous to the
 * person reported; only the designated staff read it and who sent it. The captain never does (04/12).
 */
export function ReportDialog({ open, onOpenChange, targetType, targetId, userId, onClose }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  targetType: ReportTargetType
  targetId: string
  userId: string
  /** Where focus goes back, such as the menu that opened the dialog. */
  onClose?: (event: Event) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent onCloseAutoFocus={onClose} title={`Denunciar: ${REPORT_TARGET_LABELS[targetType].toLowerCase()}`} description="Só a staff designada lê. A pessoa denunciada nunca sabe quem denunciou.">
        {open && <ReportForm key={targetId} targetType={targetType} targetId={targetId} userId={userId} onDone={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  )
}

function ReportForm({ targetType, targetId, userId, onDone }: { targetType: ReportTargetType; targetId: string; userId: string; onDone: () => void }) {
  const sent = useDb((s) => s.reports.some((r) => r.kind === 'report' && r.authorId === userId && r.targetType === targetType && r.targetId === targetId && r.status !== 'decided'))
  const [reason, setReason] = useState<ReportReason | null>(null)
  const [message, setMessage] = useState('')
  const [link, setLink] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [done, setDone] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await createReport(userId, { targetType, targetId, reason, message, evidenceUrl: link })
      setDone(true)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setPending(false)
    }
  }

  if (done || sent) {
    return (
      <div className="report-dialog">
        <p>{done ? 'Recebemos sua denúncia. A staff responde em até 3 dias que está olhando, e você acompanha o status pelo sino.' : 'Você já denunciou isto. A staff está analisando.'}</p>
        <div className="report-dialog__actions">
          <Button asChild variant="secondary"><Link to="/app/staff" onClick={onDone}>Ver minhas denúncias</Link></Button>
          <DialogClose asChild><Button>Fechar</Button></DialogClose>
        </div>
      </div>
    )
  }

  return (
    <form className="report-dialog" onSubmit={submit}>
      <fieldset className="report-dialog__fields" disabled={pending}>
        <RadioCards aria-label="Motivo" value={reason ?? ''} onValueChange={(v) => setReason(v as ReportReason)}>
          {Object.entries(REPORT_REASONS).map(([value, label]) => <RadioCard key={value} value={value} label={label} />)}
        </RadioCards>
        <Field id="report-link" label="Link da prova (opcional)" hint="Um link, ou um print enviado como link.">
          <Input id="report-link" type="url" inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" />
        </Field>
        <Field id="report-message" label="O que aconteceu" hint={link ? 'Opcional com um link.' : 'Sem link, descreva o ocorrido em ao menos 30 caracteres.'}>
          <Textarea id="report-message" rows={4} maxLength={REPORT_MESSAGE_MAX} value={message} onChange={(e) => setMessage(e.target.value)} />
        </Field>
      </fieldset>
      <FormMessage tone="error">{error}</FormMessage>
      <div className="report-dialog__actions">
        <DialogClose asChild><Button type="button" variant="secondary" disabled={pending}>Cancelar</Button></DialogClose>
        <Button type="submit" loading={pending} disabled={!reason}>Enviar denúncia</Button>
      </div>
    </form>
  )
}

/** A quiet flag button for a comment or a feedback: the same size as its other tools. */
export function ReportFlag({ targetType, targetId, userId, className }: { targetType: ReportTargetType; targetId: string; userId: string; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" className={className} aria-label="Denunciar" title="Denunciar" onClick={() => setOpen(true)}>
        <Flag size={14} aria-hidden />
      </button>
      <ReportDialog open={open} onOpenChange={setOpen} targetType={targetType} targetId={targetId} userId={userId} />
    </>
  )
}

/** "Denunciar" as a ghost button with its dialog, for a project or a feedback of someone else. */
export function ReportButton({ targetType, targetId, userId, className }: { targetType: ReportTargetType; targetId: string; userId: string; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="ghost" size="sm" className={className} onClick={() => setOpen(true)}>
        <Flag size={15} aria-hidden />
        Denunciar
      </Button>
      <ReportDialog open={open} onOpenChange={setOpen} targetType={targetType} targetId={targetId} userId={userId} />
    </>
  )
}
