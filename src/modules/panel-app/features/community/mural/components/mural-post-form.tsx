import { useActionState, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { RadioCard, RadioCards } from '@/components/ui/radio-cards'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Tooltip } from '@/components/ui/tooltip'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useNow } from '@/hooks/use-now'
import type { EventPlace } from '@/lib/events'
import { useDb, type MuralPost, type MuralPostContent, type MuralPostKind } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { isPublished, KIND_LABELS } from '@/modules/panel-app/lib/mural'
import { BODY_MAX, changesEventSchedule, storeMuralPost, TITLE_MAX, updateMuralPost, validateContent, type Publication } from '../actions'
import { MuralPostCard } from '@/modules/panel-app/components/mural-post-card'
import { FIXED_EVENTS, formatFixedEvent, nextFixedDate } from '../lib/fixed-events'
import './mural-post-form.css'

const KIND_HINTS: Record<MuralPostKind, string> = {
  news: 'Mudanças no próprio Hub, como um changelog para pessoas.',
  notice: 'Regras, manutenção, parcerias: tudo da comunidade que não é produto.',
  application: 'Vagas abertas num projeto de squad, com prazo.',
  event: 'Lives, workshops e encontros, com data e lugar.',
}

const EMPTY: MuralPostContent = {
  kind: 'notice', title: '', body: '', linkUrl: null, projectId: null, opensAt: null, closesAt: null,
  startsAt: null, durationMinutes: 60, place: { mode: 'online', platform: 'Twitch', url: '' }, recordingUrl: null,
}

/** ISO to the value of a datetime-local input, in the reader's time zone. */
function toLocal(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

/** Value of a datetime-local input to ISO in UTC. */
function fromLocal(value: string): string | null {
  return value ? new Date(value).toISOString() : null
}

function contentOf(post: MuralPost): MuralPostContent {
  const { kind, title, body, linkUrl, projectId, opensAt, closesAt, startsAt, durationMinutes, place, recordingUrl } = post
  return { kind, title, body, linkUrl, projectId, opensAt, closesAt, startsAt, durationMinutes, place, recordingUrl }
}

/**
 * Publishing on the mural, always as He4rt Developers: the kind, its fields, the card exactly as it
 * will show, and then publish now, schedule or keep as a draft. Editing keeps the same window.
 */
export function MuralPostForm({ userId, post, onClose, onDone }: { userId: string; post?: MuralPost; onClose: () => void; onDone: (text: string) => void }) {
  const now = useNow()
  const titleInput = useRef<HTMLInputElement>(null)
  const projects = useDb((s) => s.projects)
  const squads = useDb((s) => s.squads)
  const [content, setContent] = useState<MuralPostContent>(post ? contentOf(post) : EMPTY)
  const [mode, setMode] = useState<Publication['mode']>('now')
  const [publishAt, setPublishAt] = useState('')
  const [notify, setNotify] = useState<'yes' | 'no' | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [fixed, setFixed] = useState('none')
  const set = (patch: Partial<MuralPostContent>) => setContent((c) => ({ ...c, ...patch }))
  const setPlace = (patch: Partial<EventPlace>) => setContent((c) => ({ ...c, place: { ...c.place, ...patch } as EventPlace }))
  /** A fixed event fills its next date, time, length, place and text; the staff adds the theme. */
  function chooseFixed(id: string) {
    setFixed(id)
    const event = FIXED_EVENTS.find((f) => f.id === id)
    if (!event) return
    setContent((c) => ({
      ...c,
      title: c.title.trim() ? c.title : event.title,
      body: c.body.trim() ? c.body : event.body,
      startsAt: nextFixedDate(event, Date.now()),
      durationMinutes: event.durationMinutes,
      place: event.place,
    }))
  }
  const editingPublished = !!post && isPublished(post, now)
  const moved = editingPublished && changesEventSchedule(contentOf(post!), content)
  const openProjects = projects.filter((p) => p.status !== 'ended' || p.id === post?.projectId)

  const [result, submit, pending] = useActionState(async (): Promise<{ error: string; field?: string } | null> => {
    const problem = validateContent(content)
    if (problem) return { error: problem.message, field: problem.field }
    if (moved && notify === null) return { error: 'Escolha se os membros seriam avisados da mudança.' }
    if (!post && mode === 'now' && !confirming) {
      setConfirming(true)
      return null
    }
    try {
      if (post) {
        await updateMuralPost(userId, post.id, content, moved ? notify === 'yes' : null)
        onDone(moved && notify === 'yes' ? 'Post atualizado. Aviso registrado na simulação, sem envio.' : 'Post atualizado.')
      } else {
        const publication: Publication = mode === 'schedule' ? { mode, publishAt: fromLocal(publishAt) ?? '' } : { mode }
        await storeMuralPost(userId, content, publication)
        onDone(mode === 'now' ? 'Publicado no mural como He4rt Developers.' : mode === 'schedule' ? 'Post agendado.' : 'Rascunho salvo.')
      }
      return null
    } catch (e) {
      setConfirming(false)
      return { error: errorMessage(e) }
    }
  }, null)

  const preview: MuralPost = {
    ...content,
    title: content.title || 'Título do post',
    body: content.body || 'O texto aparece aqui.',
    id: post?.id ?? 'preview',
    pinnedAt: post?.pinnedAt ?? null,
    createdBy: userId,
    createdAt: new Date(now).toISOString(),
    publishedBy: userId,
    publishAt: new Date(now).toISOString(),
    editedAt: editingPublished ? new Date(now).toISOString() : null,
    unpublishedAt: null,
    unpublishedBy: null,
    revisions: [],
    reactions: post?.reactions ?? [],
  }
  const canPreview = content.kind !== 'event' || (!!content.startsAt && !!content.place)
  const canPreviewApplication = content.kind !== 'application' || (!!content.projectId && !!content.opensAt && !!content.closesAt)
  const submitLabel = post ? 'Salvar alterações' : mode === 'now' ? 'Publicar agora' : mode === 'schedule' ? 'Agendar' : 'Salvar rascunho'

  useDebugActions('Publicar no mural', [
    {
      label: 'Preencher evento válido (amanhã, 20h)',
      run: () => {
        const start = new Date()
        start.setDate(start.getDate() + 1)
        start.setHours(20, 0, 0, 0)
        setContent({ ...EMPTY, kind: 'event', title: 'Live: perguntas sobre o teste de entrada', body: 'Tire dúvidas sobre o pull request do teste.', startsAt: start.toISOString(), durationMinutes: 60, place: { mode: 'online', platform: 'Twitch', url: 'https://twitch.tv/danielhe4rt' } })
      },
    },
    { label: 'Preencher o próximo aulão', run: () => { setContent({ ...EMPTY, kind: 'event' }); chooseFixed('class') } },
    { label: 'Preencher candidatura com prazo invertido (erro esperado)', run: () => setContent({ ...EMPTY, kind: 'application', title: 'Candidaturas para o Checkout', body: 'Teste de entrada aprovado.', projectId: 'p1', opensAt: new Date(Date.now() + 86_400_000).toISOString(), closesAt: new Date().toISOString() }) },
    { label: 'Preencher comunicado válido', run: () => setContent({ ...EMPTY, kind: 'notice', title: 'Manutenção programada no sábado', body: 'O Hub fica fora do ar por até uma hora no sábado de manhã. Nenhum registro é perdido.' }) },
  ])

  const error = result?.error ?? null

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && !pending && onClose()}>
        <DialogContent
          className="mural-form-dialog"
          onOpenAutoFocus={(event) => { event.preventDefault(); titleInput.current?.focus() }}
          title={<span className="mural-form__heading">{post ? 'Editar post' : 'Publicar no mural'}<Tooltip label="Fechar"><Button variant="ghost" size="sm" aria-label="Fechar formulário" disabled={pending} onClick={onClose}><X size={18} aria-hidden /></Button></Tooltip></span>}
          description="Publicando como He4rt Developers."
          footer={
            <>
              <FormMessage tone="error">{error}</FormMessage>
              <Button variant="secondary" disabled={pending} onClick={onClose}>
                Cancelar
              </Button>
              <Button
                loading={pending}
                type="submit"
                form="mural-post-form"
              >
                {submitLabel}
              </Button>
            </>
          }
        >
          <form id="mural-post-form" action={submit} className="mural-form" noValidate>
            <fieldset disabled={pending} className="mural-form__fields">
              {!post && (
                <div className="mural-form__group">
                  <span className="mural-form__label" id="mural-kind-label">Tipo</span>
                  <ToggleGroup type="single"
                    aria-labelledby="mural-kind-label"
                    value={content.kind}
                    onValueChange={(kind) => kind && set({ kind: kind as MuralPostKind })}
                    className="mural-form__kinds"
                  >
                    {(Object.keys(KIND_LABELS) as MuralPostKind[]).map((k) => (
                      <ToggleGroupItem key={k} value={k}>{KIND_LABELS[k]}</ToggleGroupItem>
                    ))}
                  </ToggleGroup>
                  <p className="mural-form__hint">{KIND_HINTS[content.kind]}</p>
                </div>
              )}

              <Field id="mural-title" label="Título">
                <Input ref={titleInput} id="mural-title" maxLength={TITLE_MAX} value={content.title} aria-invalid={result?.field === 'title' || undefined} onChange={(e) => set({ title: e.target.value })} />
              </Field>

              {content.kind === 'application' && (
                <>
                  <div className="mural-form__group">
                    <span className="mural-form__label" id="mural-project-label">Projeto</span>
                    <p className="mural-form__hint">As vagas e a candidatura são as do projeto do squad.</p>
                    <RadioCards aria-labelledby="mural-project-label" value={content.projectId ?? ''} onValueChange={(projectId) => set({ projectId })}>
                      {openProjects.map((p) => (
                        <RadioCard key={p.id} value={p.id} label={p.name} description={`Squad ${squads.find((s) => s.id === p.squadId)?.name}`} />
                      ))}
                    </RadioCards>
                  </div>
                  <div className="mural-form__row">
                    <Field id="mural-opens" label="Abertura">
                      <Input id="mural-opens" type="datetime-local" value={toLocal(content.opensAt)} onChange={(e) => set({ opensAt: fromLocal(e.target.value) })} />
                    </Field>
                    <Field id="mural-closes" label="Encerramento">
                      <Input id="mural-closes" type="datetime-local" value={toLocal(content.closesAt)} onChange={(e) => set({ closesAt: fromLocal(e.target.value) })} />
                    </Field>
                  </div>
                </>
              )}

              {content.kind === 'event' && (
                <>
                  {!post && (
                    <div className="mural-form__group">
                      <span className="mural-form__label" id="mural-fixed-label">Encontro</span>
                      <p className="mural-form__hint">Os encontros fixos já vêm com a próxima data, o horário, o lugar e o texto.</p>
                      <RadioCards aria-labelledby="mural-fixed-label" value={fixed} onValueChange={chooseFixed}>
                        <RadioCard value="none" label="Evento avulso" description="Uma live, um workshop, a Conf." />
                        {FIXED_EVENTS.map((f) => <RadioCard key={f.id} value={f.id} label={f.title} description={formatFixedEvent(f)} />)}
                      </RadioCards>
                    </div>
                  )}
                  <div className="mural-form__row">
                    <Field id="mural-starts" label="Data e hora" hint="No seu fuso. Cada pessoa vê no próprio.">
                      <Input id="mural-starts" type="datetime-local" value={toLocal(content.startsAt)} onChange={(e) => set({ startsAt: fromLocal(e.target.value) })} />
                    </Field>
                    <Field id="mural-duration" label="Duração, em minutos">
                      <Input id="mural-duration" type="number" min={15} max={720} step={15} value={content.durationMinutes ?? ''} onChange={(e) => set({ durationMinutes: Number(e.target.value) || null })} />
                    </Field>
                  </div>
                  <div className="mural-form__group">
                    <span className="mural-form__label" id="mural-where-label">Onde</span>
                    <ToggleGroup
                      type="single"
                      aria-labelledby="mural-where-label"
                      value={content.place?.mode === 'in-person' ? 'in-person' : (content.place?.platform ?? 'Twitch')}
                      onValueChange={(value) => {
                        if (!value) return
                        set({
                          place: value === 'in-person'
                            ? { mode: 'in-person', venue: '', address: '', city: '', uf: '' }
                            : { mode: 'online', platform: value as 'Twitch' | 'Discord' | 'YouTube', url: content.place?.mode === 'online' ? content.place.url : '' },
                        })
                      }}
                    >
                      <ToggleGroupItem value="Twitch">Twitch</ToggleGroupItem>
                      <ToggleGroupItem value="Discord">Discord</ToggleGroupItem>
                      <ToggleGroupItem value="YouTube">YouTube</ToggleGroupItem>
                      <ToggleGroupItem value="in-person">Presencial</ToggleGroupItem>
                    </ToggleGroup>
                  </div>
                  {content.place?.mode === 'online' ? (
                    <Field id="mural-url" label="Link do evento">
                      <Input id="mural-url" type="url" placeholder="https://" value={content.place.url} onChange={(e) => setPlace({ url: e.target.value })} />
                    </Field>
                  ) : (
                    content.place && (
                      <>
                        <div className="mural-form__row">
                          <Field id="mural-venue" label="Local">
                            <Input id="mural-venue" value={content.place.venue} onChange={(e) => setPlace({ venue: e.target.value })} />
                          </Field>
                          <Field id="mural-address" label="Endereço" hint="Só membros logados veem o endereço.">
                            <Input id="mural-address" value={content.place.address} onChange={(e) => setPlace({ address: e.target.value })} />
                          </Field>
                        </div>
                        <div className="mural-form__row">
                          <Field id="mural-city" label="Cidade">
                            <Input id="mural-city" value={content.place.city} onChange={(e) => setPlace({ city: e.target.value })} />
                          </Field>
                          <Field id="mural-uf" label="UF">
                            <Input id="mural-uf" maxLength={2} value={content.place.uf} onChange={(e) => setPlace({ uf: e.target.value.toUpperCase() })} />
                          </Field>
                        </div>
                      </>
                    )
                  )}
                  <Field id="mural-recording" label="Gravação (opcional)" hint="Aparece como “Ver a gravação” depois que o evento acontece.">
                    <Input id="mural-recording" type="url" placeholder="https://" value={content.recordingUrl ?? ''} onChange={(e) => set({ recordingUrl: e.target.value || null })} />
                  </Field>
                </>
              )}

              <Field id="mural-body" label={content.kind === 'application' ? 'Critérios' : content.kind === 'event' ? 'Descrição' : 'Texto'}>
                <Textarea id="mural-body" rows={4} maxLength={BODY_MAX} value={content.body} onChange={(e) => set({ body: e.target.value })} />
              </Field>

              {content.kind === 'news' && (
                <Field id="mural-link" label="Link “Ver o que mudou” (opcional)">
                  <Input id="mural-link" placeholder="https:// ou /app/..." value={content.linkUrl ?? ''} onChange={(e) => set({ linkUrl: e.target.value || null })} />
                </Field>
              )}

              {moved && (
                <div className="mural-form__group">
                  <span className="mural-form__label" id="mural-notify-label">A data, o horário ou o link mudou. Avisar quem recebeu a notificação ou adicionou à agenda?</span>
                  <RadioCards aria-labelledby="mural-notify-label" value={notify ?? ''} onValueChange={(v) => setNotify(v as 'yes' | 'no')}>
                    <RadioCard value="yes" label="Avisar" description="Simular um aviso da mudança. Nenhuma notificação será enviada nesta POC." />
                    <RadioCard value="no" label="Não avisar" description="Para um ajuste pequeno, como um erro de digitação no link." />
                  </RadioCards>
                </div>
              )}

              {!post && (
                <div className="mural-form__group">
                  <span className="mural-form__label" id="mural-mode-label">Quando</span>
                  <ToggleGroup type="single" aria-labelledby="mural-mode-label" value={mode} onValueChange={(v) => v && setMode(v as Publication['mode'])}>
                    <ToggleGroupItem value="now">Publicar agora</ToggleGroupItem>
                    <ToggleGroupItem value="schedule">Agendar</ToggleGroupItem>
                    <ToggleGroupItem value="draft">Rascunho</ToggleGroupItem>
                  </ToggleGroup>
                  {mode === 'schedule' && (
                    <Field id="mural-publish-at" label="Publicar em">
                      <Input id="mural-publish-at" type="datetime-local" value={publishAt} onChange={(e) => setPublishAt(e.target.value)} />
                    </Field>
                  )}
                </div>
              )}
            </fieldset>

            <div className="mural-form__preview">
              <span className="mural-form__label">Prévia</span>
              {canPreview && canPreviewApplication ? (
                <div inert>
                  <MuralPostCard post={preview} viewerId={null} staff={false} onEdit={() => {}} onHistory={() => {}} onPublish={() => {}} onNotice={() => {}} />
                </div>
              ) : (
                <p className="mural-form__hint">A prévia aparece quando as datas estiverem preenchidas.</p>
              )}
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={confirming} onOpenChange={(open) => !open && !pending && setConfirming(false)}>
        <DialogContent
          title="Publicar como He4rt Developers?"
          description="O post entra no mural agora. Notificações são apenas simuladas nesta POC."
          footer={
            <>
              <Button variant="secondary" disabled={pending} onClick={() => setConfirming(false)}>
                Voltar
              </Button>
              <Button type="submit" form="mural-post-form" loading={pending}>
                Publicar
              </Button>
            </>
          }
        />
      </Dialog>
    </>
  )
}
