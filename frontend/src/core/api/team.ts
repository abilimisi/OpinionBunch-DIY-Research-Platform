import { request } from './http'
import type { OrgMember, Invitation } from './types'

export const teamApi = {
  members: (orgId:string) => request<OrgMember[]>(`/organizations/${orgId}/members/`, {}, true),
  updateMemberRole: (orgId:string, memberId:string|number, role:string) => request<OrgMember>(`/organizations/${orgId}/members/${memberId}/`, {method:'PATCH',body:JSON.stringify({role})}, true),
  removeMember: (orgId:string, memberId:string|number) => request<void>(`/organizations/${orgId}/members/${memberId}/`, {method:'DELETE'}, true),
  invitations: (orgId:string) => request<Invitation[]>(`/organizations/${orgId}/invitations/`, {}, true),
  invite: (orgId:string, body:{email:string;role:string}) => request<Invitation>(`/organizations/${orgId}/invitations/`, {method:'POST',body:JSON.stringify(body)}, true),
  resendInvitation: (orgId:string, invitationId:string) => request<{detail:string;invitation:Invitation}>(`/organizations/${orgId}/invitations/${invitationId}/`, {method:'POST'}, true),
  cancelInvitation: (orgId:string, invitationId:string) => request<void>(`/organizations/${orgId}/invitations/${invitationId}/`, {method:'DELETE'}, true),
}
