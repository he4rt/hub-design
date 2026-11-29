import { track } from '@/mocks/analytics'
import { db } from '@/mocks/db'
import { MockError, mockAction } from '@/mocks/mock-action'
import { isComplete, nextSeniority, validateArea, validatePlan, validateSkills, type MatrixInput, type MatrixPlan } from './lib/skills'

/**
 * Saves a step of the member's Matriz: the area and level, where they are today or the 6-month goal.
 * Changing the area drops the other area's skills; the matrix is complete while every skill has a level
 * and a goal.
 */
export function updateSkillMatrix(userId: string, input: MatrixInput) {
  return mockAction('panel-app.skill-matrix.update', { userId, input }, () => {
    const error = validateArea(input.area, input.seniority) ?? validateSkills(input)
    if (error) throw new MockError(error)
    const before = db.get().skillMatrices.find((m) => m.userId === userId)
    const complete = isComplete(input)
    const now = new Date().toISOString()
    const matrix = {
      userId,
      area: input.area,
      seniority: input.seniority,
      skills: input.skills.map(({ skill, current, target }) => ({ skill, current, target })),
      completedAt: complete ? (before?.completedAt ?? now) : null,
      reassessIn: before?.reassessIn ?? null,
      // A new level asks a new question: how soon to reach the one after it.
      promotionIn: before?.seniority === input.seniority && nextSeniority(input.seniority) ? before.promotionIn : null,
      updatedAt: now,
    }
    db.set((state) => ({
      ...state,
      skillMatrices: [...state.skillMatrices.filter((m) => m.userId !== userId), matrix],
    }))
    track('skill_matrix_updated', { area: matrix.area, seniority: matrix.seniority, rated: matrix.skills.length })
    if (complete && !before?.completedAt) track('skill_matrix_completed', { area: matrix.area })
    return matrix
  })
}

/**
 * Sets when the member rates themselves again or how soon they want to reach the next seniority. Only
 * the field that changed comes in, so two quick picks do not undo each other.
 */
export function updateSkillMatrixPlan(userId: string, change: Partial<MatrixPlan>) {
  return mockAction('panel-app.skill-matrix.plan.update', { userId, change }, () => {
    const matrix = db.get().skillMatrices.find((m) => m.userId === userId)
    const plan = { reassessIn: matrix?.reassessIn ?? null, promotionIn: matrix?.promotionIn ?? null, ...change }
    const error = validatePlan(matrix, plan)
    if (error || !matrix) throw new MockError(error ?? 'Salve a sua matriz antes de planejar os próximos passos.')
    const next = { ...matrix, ...plan, updatedAt: new Date().toISOString() }
    db.set((state) => ({ ...state, skillMatrices: state.skillMatrices.map((m) => (m.userId === userId ? next : m)) }))
    track('skill_matrix_plan_updated', { reassessIn: next.reassessIn, promotionIn: next.promotionIn })
    return next
  })
}
