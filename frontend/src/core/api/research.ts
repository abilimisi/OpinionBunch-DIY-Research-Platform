import { request } from './http'
import type { ResearchRequest } from './types'

export const researchApi = {
 list: (orgId?:string) => request<ResearchRequest[]>(`/research-requests/${orgId?`?organization=${orgId}`:''}`,{},true),
 create: (body:Omit<ResearchRequest,'id'|'organization_name'|'status'|'created_at'|'updated_at'>) => request<ResearchRequest>('/research-requests/',{method:'POST',body:JSON.stringify(body)},true),
 detail: (id:string) => request<ResearchRequest>(`/research-requests/${id}/`,{},true)
}
