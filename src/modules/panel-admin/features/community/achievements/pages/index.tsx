import { useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Combobox } from '@/components/ui/combobox'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { achievementDefinitions } from '@/mocks/achievements'
import { useDb } from '@/mocks/db'
import { formatDate } from '@/mocks/squads'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { canReceiveAchievement, createStaffAchievement, grantableAchievements, grantAchievement, grantBlocker, MIN_REASON, revokeAchievement } from '../actions'
import './index.css'

/**
 * Conquistas manuais: the staff creates the achievements only it controls and grants them to members, with a reason.
 * The platform never unlocks these, and a member cannot ask for one (docs/achievements/spec.md).
 */
export default function Achievements() {
  const admin = useAdmin()
  const state = useDb((s) => s)
  const { run, pending, error, success } = useActionRunner()
  const [form, setForm] = useState({ name: '', description: '', glyph: '' })
  const [grant, setGrant] = useState<{ userId: string | null; key: string | null; reason: string }>({ userId: null, key: null, reason: '' })
  const [revoking, setRevoking] = useState<{ id: string; reason: string } | null>(null)

  const grantable = grantableAchievements(state)
  const nameOf = (id: string) => state.users.find((u) => u.id === id)?.name ?? 'Conta removida'
  const definitions = achievementDefinitions(state)
  const grants = state.achievementGrants.filter((g) => g.revokedAt === null).toSorted((a, b) => b.grantedAt.localeCompare(a.grantedAt))
  const members = state.users.filter(canReceiveAchievement).map((u) => ({ value: u.id, label: `${u.name} (${u.email})` }))
  const blocker = grant.userId && grant.key ? grantBlocker(state, grant.userId, grant.key) : null
  const canGrant = !!grant.userId && !!grant.key && !blocker && grant.reason.trim().length >= MIN_REASON

  useDebugActions('Conquistas manuais', [
    { label: 'Preencher uma conquista nova', run: () => setForm({ name: 'Palestrante do meetup', description: 'Deu uma palestra num meetup aberto da comunidade.', glyph: 'mic' }) },
    { label: 'Nome já usado (erro esperado)', run: () => setForm({ name: grantable[0]?.name ?? 'Mantenedor', description: 'Descrição longa o bastante para passar.', glyph: 'x' }) },
    {
      label: 'Preencher a concessão do primeiro membro',
      run: () => setGrant({ userId: state.users.find((u) => u.role === 'member' && !u.deletedAt)?.id ?? null, key: grantable[0]?.key ?? null, reason: 'Confirmado pela staff com a pessoa e com o repositório da organização.' }),
    },
    {
      label: 'Conceder sem motivo (erro esperado)',
      run: () => admin && run(() => grantAchievement(admin.id, state.users.find((u) => u.role === 'member')?.id ?? 'nenhum', grantable[0]?.key ?? 'nenhuma', '')),
    },
    { label: 'Revogar a concessão mais recente', run: () => admin && grants[0] && run(() => revokeAchievement(admin.id, grants[0].id, 'Concedida por engano, a pessoa ainda não cumpriu.')) },
  ])

  if (!admin) return null

  return (
    <div className="achievements-admin">
      <PageHeader title="Conquistas" description="A staff cria e concede as conquistas manuais. Só a staff controla estas: o Hub nunca as desbloqueia sozinho e o membro não pede." />
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>
      <Card>
        <CardHeader>
          <h2>Conceder a um membro</h2>
        </CardHeader>
        <form
          className="achievements-admin__form"
          onSubmit={(e) => {
            e.preventDefault()
            if (!canGrant) return
            run(async () => {
              await grantAchievement(admin.id, grant.userId!, grant.key!, grant.reason)
              setGrant({ userId: null, key: null, reason: '' })
            }, 'Conquista concedida. Ela aparece no perfil como concedida pela staff.')
          }}
        >
          <Field id="grant-member" label="Membro">
            <Combobox id="grant-member" options={members} value={grant.userId} onValueChange={(userId) => setGrant((g) => ({ ...g, userId }))} placeholder="Busque por nome ou e-mail" disabled={pending} />
          </Field>
          <Field id="grant-key" label="Conquista">
            <Combobox id="grant-key" options={grantable.map((a) => ({ value: a.key, label: a.name }))} value={grant.key} onValueChange={(key) => setGrant((g) => ({ ...g, key }))} placeholder="Escolha a conquista" disabled={pending} />
          </Field>
          <Field id="grant-reason" label="Motivo" required hint={`Ao menos ${MIN_REASON} caracteres. Fica no registro da staff e aparece no perfil com a conquista.`}>
            <Textarea id="grant-reason" rows={3} value={grant.reason} disabled={pending} onChange={(e) => setGrant((g) => ({ ...g, reason: e.target.value }))} />
          </Field>
          {blocker && <p className="achievements-admin__muted">{blocker}</p>}
          <div className="achievements-admin__actions">
            <Button type="submit" loading={pending} disabled={!canGrant}>
              Conceder conquista
            </Button>
          </div>
        </form>
      </Card>
      <Card>
        <CardHeader>
          <h2>Concedidas ({grants.length})</h2>
        </CardHeader>
        {grants.length === 0 ? (
          <p className="achievements-admin__muted">Nenhuma conquista concedida pela staff ainda.</p>
        ) : (
          <ul className="achievements-admin__list">
            {grants.map((g) => (
              <li key={g.id} className="achievements-admin__row">
                <div className="achievements-admin__text">
                  <p className="achievements-admin__title" title={`${definitions.find((a) => a.key === g.key)?.name ?? g.key} para ${nameOf(g.userId)}`}>
                    {definitions.find((a) => a.key === g.key)?.name ?? g.key} para {nameOf(g.userId)}
                  </p>
                  <p className="achievements-admin__muted">
                    Concedida por {nameOf(g.grantedBy)} em {formatDate(g.grantedAt)}. {g.reason}
                  </p>
                  {revoking?.id === g.id && (
                    <div className="achievements-admin__revoke">
                      <Input aria-label="Motivo da revogação" placeholder="Motivo da revogação" value={revoking.reason} disabled={pending} onChange={(e) => setRevoking({ id: g.id, reason: e.target.value })} />
                      <Button variant="secondary" size="sm" disabled={pending} onClick={() => setRevoking(null)}>
                        Cancelar
                      </Button>
                      <Button
                        variant="danger"
                        size="sm"
                        loading={pending}
                        disabled={revoking.reason.trim().length < MIN_REASON}
                        onClick={() => run(async () => { await revokeAchievement(admin.id, g.id, revoking.reason); setRevoking(null) }, 'Conquista revogada.')}
                      >
                        Revogar
                      </Button>
                    </div>
                  )}
                </div>
                {revoking?.id !== g.id && (
                  <Button variant="secondary" size="sm" disabled={pending} onClick={() => setRevoking({ id: g.id, reason: '' })}>
                    Revogar
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card>
        <CardHeader>
          <h2>Conquistas manuais ({grantable.length})</h2>
        </CardHeader>
        <ul className="achievements-admin__list">
          {grantable.map((a) => (
            <li key={a.key} className="achievements-admin__row">
              <div className="achievements-admin__text">
                <p className="achievements-admin__title">
                  <span className="achievements-admin__glyph" aria-hidden>
                    {a.glyph}
                  </span>
                  {a.name}
                </p>
                <p className="achievements-admin__muted">{a.description}</p>
              </div>
            </li>
          ))}
        </ul>
        <form
          className="achievements-admin__form achievements-admin__create"
          onSubmit={(e) => {
            e.preventDefault()
            run(async () => {
              await createStaffAchievement(admin.id, form)
              setForm({ name: '', description: '', glyph: '' })
            }, 'Conquista criada. Já dá para conceder.')
          }}
        >
          <h3>Nova conquista manual</h3>
          <Field id="new-name" label="Nome" hint="Até 40 caracteres.">
            <Input id="new-name" value={form.name} disabled={pending} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
          </Field>
          <Field id="new-description" label="O que a pessoa fez" hint="Até 140 caracteres. Aparece no perfil, na medalha.">
            <Input id="new-description" value={form.description} disabled={pending} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
          </Field>
          <Field id="new-glyph" label="Marca da medalha" hint="De 1 a 4 caracteres, como evt ou ♥.">
            <Input id="new-glyph" value={form.glyph} maxLength={6} disabled={pending} onChange={(e) => setForm((f) => ({ ...f, glyph: e.target.value }))} />
          </Field>
          <div className="achievements-admin__actions">
            <Button type="submit" variant="secondary" loading={pending} disabled={!form.name.trim() || !form.description.trim() || !form.glyph.trim()}>
              Criar conquista
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
