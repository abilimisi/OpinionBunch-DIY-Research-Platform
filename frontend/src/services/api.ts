import { authApi } from '../core/api/auth'
import { organizationsApi } from '../core/api/organizations'
import { teamApi } from '../core/api/team'

export { researchApi } from '../core/api/research'
export { vendorsApi } from '../core/api/vendors'

export type * from '../core/api/types'

export const api = {
  ...authApi,
  ...organizationsApi,
  ...teamApi,
}