import { track } from '@/mocks/analytics'
import { db, type ValidationArea } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { isStaff, projectAreaCatalog } from '@/mocks/squads'
import { VALIDATION_AREAS } from '@/mocks/validation'

/**
 * The staff adds an area to the catalog of project functions or deactivates it (04/12). A function joins only an area
 * the validation has open, so the validation can follow it; deactivating one only stops new projects from picking it:
 * projects that already have the function keep it. The catalog never ends up empty.
 */
export function updateProjectArea(actorId: string, area: ValidationArea, active: boolean) {
  return mockAction('panel-admin.squads.areas.update', { area, active }, () => {
    const state = db.get()
    if (!isStaff(state.users.find((u) => u.id === actorId))) throw new MockError('Só a staff muda o catálogo de funções.')
    if (!VALIDATION_AREAS.includes(area)) throw new MockError('Uma função nova entra abrindo antes a área na validação.')
    if (typeof active !== 'boolean') throw new MockError('Diga se a função fica no catálogo.')
    const catalog = projectAreaCatalog(state)
    const current = catalog.find((a) => a.area === area)
    if (current?.active === active) throw new MockError(active ? 'Esta função já está no catálogo.' : 'Esta função já está fora do catálogo.')
    if (!active && catalog.filter((a) => a.active).length <= 1) throw new MockError('O catálogo precisa de ao menos uma função.')
    const at = new Date().toISOString()
    db.set((s) => ({
      ...s,
      projectAreas: current
        ? catalog.map((a) => (a.area === area ? { ...a, active, updatedBy: actorId, updatedAt: at } : a))
        : [...catalog, { area, active, position: catalog.length, updatedBy: actorId, updatedAt: at }],
    }))
    track('squad_project_area_updated', { area, active })
  })
}
