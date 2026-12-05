import { db, newId, type ObjectiveCheckInProgress } from '@/mocks/db'
import { errorMessage } from '@/mocks/mock-action'
import { monthOf, monthsBefore } from '@/mocks/objective-check-ins'
import { answerObjectiveCheckIn } from '@/modules/panel-app/features/matriz/matriz/check-ins/actions'

const PROGRESS: ObjectiveCheckInProgress[] = ['starting', 'starting', 'advancing', 'advancing', 'close', 'arrived']
const NOTES = ['', 'Fechei a primeira entrega do squad.', '', 'Ainda falta praticar testes.', '', 'Consegui a vaga que eu buscava.']

/** Debug shortcuts of the monthly poll, shared by the Início card and the Matriz section. */
export function objectiveCheckInDebugActions(userId: string, onError: (message: string | null) => void) {
  return [
    {
      label: 'Abrir o card do mês',
      description: 'Apaga a resposta e a dispensa deste mês e define um objetivo, se não houver.',
      run: () => {
        const month = monthOf(Date.now())
        onError(null)
        db.set((s) => ({
          ...s,
          users: s.users.map((u) => (u.id === userId && !u.objective ? { ...u, objective: 'grow' as const } : u)),
          objectiveCheckIns: s.objectiveCheckIns.filter((c) => !(c.userId === userId && monthOf(c.answeredAt) === month)),
          objectiveCheckInDismissals: s.objectiveCheckInDismissals.filter((d) => !(d.userId === userId && d.month === month)),
        }))
      },
    },
    {
      label: 'Responder os últimos 6 meses',
      description: 'Cria uma resposta por mês, dos seis meses anteriores a este.',
      run: () => {
        const month = monthOf(Date.now())
        onError(null)
        db.set((s) => {
          const objective = s.users.find((u) => u.id === userId)?.objective ?? 'grow'
          const answered = new Set(s.objectiveCheckIns.filter((c) => c.userId === userId).map((c) => monthOf(c.answeredAt)))
          const rows = Array.from({ length: 6 }, (_, i) => 6 - i)
            .filter((back) => !answered.has(monthsBefore(month, back)))
            .map((back) => ({
              id: newId(), userId, objective, progress: PROGRESS[6 - back], note: NOTES[6 - back] || null,
              answeredAt: `${monthsBefore(month, back)}-15T12:00:00.000Z`,
            }))
          return { ...s, objectiveCheckIns: [...s.objectiveCheckIns, ...rows] }
        })
      },
    },
    {
      label: 'Sem objetivo definido (erro esperado)',
      run: () => {
        db.set((s) => ({ ...s, users: s.users.map((u) => (u.id === userId ? { ...u, objective: null } : u)) }))
        answerObjectiveCheckIn(userId, { progress: 'advancing' }).catch((e) => onError(errorMessage(e)))
      },
    },
  ]
}
