import { MockError } from '@/mocks/mock-action'

export const PASSWORD_MIN_LENGTH = 8

/** The checks every new password goes through: sign-up aside, the reset link and the settings. */
export function assertNewPassword(password: string, confirmation: string) {
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new MockError(`A senha precisa ter ao menos ${PASSWORD_MIN_LENGTH} caracteres.`, 'password')
  }
  if (password !== confirmation) throw new MockError('As senhas não conferem.', 'confirmation')
}
