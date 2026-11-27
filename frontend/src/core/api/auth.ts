import { request } from './http'
import type { User, Membership } from './types'

export const authApi = {
  signup: (body: {email:string;username:string;first_name:string;last_name:string;password:string}) => request<User>('/auth/signup/', {method:'POST', body:JSON.stringify(body)}),
  login: (body:{email:string;password:string}) => request<{access:string;refresh:string}>('/auth/token/', {method:'POST',body:JSON.stringify(body)}),
  me: () => request<User>('/auth/me/', {}, true),
  refresh: (refresh:string) => request<{access:string}>('/auth/token/refresh/', {method:'POST',body:JSON.stringify({refresh})}),
  acceptInvitation: (token:string) => request<{detail:string;membership:Membership}>('/organizations/invitations/accept/', {method:'POST',body:JSON.stringify({token})}, true),
}
