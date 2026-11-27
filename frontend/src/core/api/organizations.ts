import { request } from './http'
import type { Membership, Organization } from './types'

export const organizationsApi = {
  organizations: () => request<Membership[]>('/organizations/mine/', {}, true),
  createOrganization: (body:{name:string;org_type:'client'|'vendor'}) => request<Organization>('/organizations/', {method:'POST',body:JSON.stringify(body)}, true),
}
