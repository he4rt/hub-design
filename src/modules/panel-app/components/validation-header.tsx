import type { ReactNode } from 'react'
import { NavLink, useLocation } from 'react-router'
import { PageHeader } from '@/components/page-header'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useDb } from '@/mocks/db'
import { isActiveValidator } from '@/mocks/validation'
import './validation-header.css'

/** Header of "Validações": the validations the member received and the way to validate others. */
export function ValidationHeader({ actions }: { actions?: ReactNode }) {
  const { pathname } = useLocation()
  const memberId = useDb((s) => s.session?.userId)
  const validations = useDb((s) => s.validations)
  const validator = useDb((s) => isActiveValidator(s, s.session?.userId))
  const received = validations.filter((v) => v.memberId === memberId && v.status === 'recorded').length
  const tab = pathname.startsWith('/app/validation/validator-application') ? 'validator' : 'mine'

  return (
    <div className="validation-header">
      <PageHeader
        title="Validações"
        description={tab === 'mine' ? 'Chegam privadas. Você escolhe quais mostrar no perfil, e cada uma aparece inteira.' : undefined}
        actions={actions}
      />
      <Tabs value={tab} activationMode="manual">
        <TabsList variant="segmented" aria-label="Seções de validações">
          <TabsTrigger value="mine" asChild>
            <NavLink to="/app/validation" end viewTransition>
              Minhas validações ({received})
            </NavLink>
          </TabsTrigger>
          <TabsTrigger value="validator" asChild>
            <NavLink to="/app/validation/validator-application" viewTransition>
              {validator ? 'Perfil de validador' : 'Quero validar'}
            </NavLink>
          </TabsTrigger>
        </TabsList>
      </Tabs>
    </div>
  )
}
