import { track } from '@/mocks/analytics'
import { db, newId } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { isSuperAdmin, requireText, ruleDefinition, ruleValue, type SquadRuleKey } from '@/mocks/squads'

/**
 * The super admin changes one of the Regras dos squads, with a reason. The change is recorded with author,
 * reason and date, and reaches only processes that start from now on: each one reads the value in force
 * when it started (`ruleAt`).
 */
export function updateSquadRule(actorId: string, key: string, value: number, reason: string) {
  return mockAction('panel-admin.squads.rules.update', { key, value, reason }, () => {
    const state = db.get()
    if (!isSuperAdmin(state.users.find((u) => u.id === actorId))) throw new MockError('Só o super admin muda as regras dos squads.')
    const rule = ruleDefinition(key)
    if (!rule) throw new MockError('Regra não encontrada.')
    if (!rule.active) throw new MockError('Esta regra ainda não tem efeito no Hub.')
    if (!Number.isInteger(value) || value < rule.min || value > rule.max) {
      throw new MockError(`Use um número inteiro de ${rule.min} a ${rule.max}.`, 'value')
    }
    const from = ruleValue(state, rule.key as SquadRuleKey)
    if (value === from) throw new MockError('A regra já tem este valor.', 'value')
    const text = requireText(reason ?? '', 10, 'Diga o motivo da mudança, com ao menos 10 caracteres.', 'reason')
    const at = new Date().toISOString()
    db.set((s) => ({
      ...s,
      squadRules: [...(s.squadRules ?? []).filter((r) => r.key !== rule.key), { key: rule.key, value, updatedBy: actorId, reason: text, updatedAt: at }],
      squadRuleChanges: [...(s.squadRuleChanges ?? []), { id: newId(), key: rule.key, from, to: value, actorId, reason: text, at }],
    }))
    track('squad_rule_updated', { key: rule.key, from, to: value })
  })
}
