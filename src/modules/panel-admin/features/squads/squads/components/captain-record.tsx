import { useDb } from '@/mocks/db'
import { captainRecord, formatDate, userName } from '@/mocks/squads'
import './captain-record.css'

const OUTCOMES = { concluded: 'Concluiu', handover: 'Saiu passando o bastão', unannounced: 'Saiu sem aviso', current: 'Conduz agora' } as const

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/**
 * What the staff reads before allocating a captain (04/12): the projects they led, how many they concluded and from how many they left
 * before concluding, telling who passed the baton from who left without notice. The Hub blocks nobody; two exits in a row only show
 * "converse com a staff antes de assumir". It describes, it does not punish, and the reasons of the exits are not here.
 */
export function CaptainRecord({ userId }: { userId: string }) {
  const record = useDb((s) => captainRecord(s, userId))
  const name = useDb((s) => userName(s, userId))
  return (
    <section className="captain-record" aria-label={`Histórico de ${name} como capitão`}>
      <h3>Histórico de {name} como capitão</h3>
      {record.conducted === 0 ? (
        <p className="captain-record__text">Ainda não conduziu um projeto no Hub.</p>
      ) : (
        <>
          <p className="captain-record__text">
            Conduziu {count(record.conducted, 'projeto', 'projetos')}, concluiu {record.concluded} e saiu antes de concluir de {record.left}.
            {record.left > 0 && ` Passou o bastão em ${record.handover} e saiu sem aviso em ${record.unannounced}.`}
          </p>
          <ul className="captain-record__list">
            {record.items.map((i) => (
              <li key={i.projectId}>
                <span className="captain-record__name" title={i.name}>{i.name}</span>
                <span className="captain-record__outcome">{OUTCOMES[i.outcome]}, desde {formatDate(i.at)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {record.talkToStaff && <p className="captain-record__note">Converse com a staff antes de assumir: saiu antes de concluir duas vezes seguidas. O Hub não bloqueia ninguém.</p>}
    </section>
  )
}
