import { useState } from 'react'
import { Field } from '@/components/field'
import { FormMessage } from '@/components/form-message'
import { PageHeader } from '@/components/page-header'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '@/components/ui/card'
import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog'
import { HelpPopover } from '@/components/ui/help-popover'
import { Input } from '@/components/ui/input'
import { TrailLog, TrailLogItem } from '@/components/ui/trail-log'
import { useDebugActions } from '@/debug/use-debug-actions'
import { useActionRunner } from '@/hooks/use-action-runner'
import { db, useDb } from '@/mocks/db'
import { formatDate, isSuperAdmin, ruleDefinition, ruleValue, SQUAD_RULES, userName } from '@/mocks/squads'
import { useAdmin } from '@/modules/panel-admin/hooks/use-admin'
import { updateSquadRule } from '../actions'
import './index.css'

type Rule = (typeof SQUAD_RULES)[number]

/**
 * Regras dos squads: one number for every squad. The staff reads; the super admin changes a value with a
 * reason, and the change reaches only processes that start afterwards.
 */
export default function Index() {
  const admin = useAdmin()
  const state = useDb((s) => s)
  const { run, pending, error, success } = useActionRunner()
  const [editing, setEditing] = useState<Rule | null>(null)
  const [value, setValue] = useState('')
  const [reason, setReason] = useState('')
  const superAdmin = isSuperAdmin(admin)
  const current = (rule: Rule) => (state.squadRules ?? []).find((r) => r.key === rule.key)
  const changes = (state.squadRuleChanges ?? []).toSorted((a, b) => b.at.localeCompare(a.at))
  const open = (rule: Rule) => {
    setEditing(rule)
    setValue(String(ruleValue(state, rule.key)))
    setReason('')
  }

  useDebugActions('Regras dos squads', [
    { label: 'Entrar como Daniel (super admin)', run: () => db.set((s) => ({ ...s, adminSession: { userId: 'u1' } })) },
    { label: 'Entrar como Marina (staff, só lê)', run: () => db.set((s) => ({ ...s, adminSession: { userId: 'u8' } })) },
    {
      label: 'Mudar o prazo da oferta para 5 dias',
      run: () => run(() => updateSquadRule(admin?.id ?? '', 'offer_days', 5, 'Membros pediram mais tempo para confirmar o lugar.'), 'Regra atualizada.'),
    },
    { label: 'Valor fora do limite (erro esperado)', run: () => { const rule = SQUAD_RULES[0]; setEditing(rule); setValue('99'); setReason('Teste de valor fora do limite.') } },
    { label: 'Abrir o prazo da oferta sem motivo (Salvar desabilitado)', run: () => { const rule = SQUAD_RULES[0]; setEditing(rule); setValue('4'); setReason('') } },
    {
      label: 'Gerar 20 mudanças no histórico',
      run: () =>
        db.set((s) => ({
          ...s,
          squadRuleChanges: [
            ...s.squadRuleChanges,
            ...Array.from({ length: 20 }, (_, i) => ({
              id: crypto.randomUUID().slice(-12), key: 'applications_max', from: 15 + i, to: 16 + i, actorId: 'u1',
              reason: 'Ajuste de teste para o histórico.', at: new Date(Date.now() - (20 - i) * 86_400_000).toISOString(),
            })),
          ],
        })),
    },
    { label: 'Esvaziar o histórico', run: () => db.set((s) => ({ ...s, squadRules: [], squadRuleChanges: [] })) },
  ])

  if (!admin) return null

  return (
    <div className="squad-rules-page">
      <PageHeader title="Regras dos squads" description="Um valor para todos os squads." />
      <FormMessage tone={error ? 'error' : 'success'}>{error ?? success}</FormMessage>

      <Card>
        <CardHeader>
          <h2>Números</h2>
          <HelpPopover
            label="Dúvidas sobre as regras dos squads"
            items={[
              { question: 'Quem muda?', answer: 'Só o super admin, sempre com motivo. A staff só lê.' },
              { question: 'Quando vale?', answer: 'Para processos que começam depois da mudança: uma oferta, um convite ou uma janela já abertos seguem o valor de quando começaram.' },
              { question: 'Quem fica sabendo?', answer: 'Os capitães veem a mudança em Decidir agora, em Meu squad.' },
              { question: 'O que é "Sem efeito ainda"?', answer: 'Regras cujo processo ainda não existe no Hub. Elas ficam aqui para leitura.' },
            ]}
          />
        </CardHeader>
        <div className="squad-rules__scroll">
          <table className="squad-rules">
            <thead>
              <tr>
                <th>Regra</th>
                <th>Valor</th>
                <th>Última mudança</th>
                <th aria-label="Ações" />
              </tr>
            </thead>
            <tbody>
              {SQUAD_RULES.map((rule) => {
                const row = current(rule)
                return (
                  <tr key={rule.key} data-inactive={!rule.active || undefined}>
                    <td className="squad-rules__label">{rule.label}</td>
                    <td className="squad-rules__value">
                      {ruleValue(state, rule.key)} {unitFor(rule.unit, ruleValue(state, rule.key))}
                    </td>
                    <td className="squad-rules__muted">
                      {!rule.active ? (
                        <Badge variant="neutral">Sem efeito ainda</Badge>
                      ) : row ? (
                        <span title={row.reason}>
                          {userName(state, row.updatedBy)} em {formatDate(row.updatedAt)}
                        </span>
                      ) : (
                        'Valor inicial'
                      )}
                    </td>
                    <td className="squad-rules__action">
                      {superAdmin && rule.active && (
                        <Button variant="secondary" size="sm" disabled={pending} onClick={() => open(rule)}>
                          Alterar
                        </Button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <h2>Histórico</h2>
        </CardHeader>
        {changes.length === 0 ? (
          <p className="squad-rules__muted">Nenhuma mudança ainda.</p>
        ) : (
          <TrailLog>
            {changes.map((c) => (
              <TrailLogItem
                key={c.id}
                tone="past"
                title={`${ruleDefinition(c.key)?.label ?? c.key}: de ${c.from} para ${c.to}`}
                meta={`Por ${userName(state, c.actorId)} em ${formatDate(c.at)}.`}
              >
                <p className="squad-rules__reason">Motivo: {c.reason}</p>
              </TrailLogItem>
            ))}
          </TrailLog>
        )}
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !pending && !o && setEditing(null)}>
        {editing && (
          <DialogContent
            title={editing.label}
            description="Vale para os processos que começarem depois."
            footer={
              <>
                <DialogClose asChild>
                  <Button variant="secondary" disabled={pending}>
                    Cancelar
                  </Button>
                </DialogClose>
                <Button
                  loading={pending}
                  disabled={reason.trim().length < 10}
                  onClick={() => run(() => updateSquadRule(admin.id, editing.key, Number(value), reason).then(() => setEditing(null)), 'Regra atualizada.')}
                >
                  Salvar
                </Button>
              </>
            }
          >
            <div className="squad-rules__form">
              <Field id="rule-value" label={`Valor (${editing.unit})`} hint={`De ${editing.min} a ${editing.max}.`}>
                <Input id="rule-value" type="number" min={editing.min} max={editing.max} value={value} onChange={(e) => setValue(e.target.value)} className="squad-rules__input" />
              </Field>
              <Field id="rule-reason" label="Motivo (obrigatório)" hint="Ao menos 10 caracteres. Fica no histórico.">
                <Input id="rule-reason" value={reason} onChange={(e) => setReason(e.target.value)} />
              </Field>
              <FormMessage tone="error">{error}</FormMessage>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}

/** "1 dia", "1 reenvio": the unit agrees with the number. */
function unitFor(unit: string, value: number): string {
  if (value !== 1) return unit
  return unit === 'extensões' ? 'extensão' : unit.replace(/s$/, '')
}
