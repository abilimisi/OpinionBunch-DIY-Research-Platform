import { useEffect, useState } from 'react';
import { ArrowRight, Building2, ClipboardList, LogOut, ShieldCheck, Users, Bot, Plus, RefreshCw } from 'lucide-react';
import { api, researchApi, type User, type Membership, type OrgMember, type Invitation, type ResearchRequest } from '../services/api';
import { ResearchAssistant } from '../features/research/components/ResearchAssistant';
import { WorkspaceHub } from '../features/workspaces/WorkspaceHub';
import { WorkspaceShell } from '../features/workspaces/WorkspaceShell';

type Mode = 'login' | 'signup';

export function WorkspaceController() {
    const [user, setUser] = useState<User | null>(null);
    const [memberships, setMemberships] = useState<Membership[]>([]);
    const [activeWorkspace, setActiveWorkspace] = useState<Membership | null>(null);
    const [dashboardLoaded, setDashboardLoaded] = useState(false);
    const [currentPath, setCurrentPath] = useState(window.location.pathname);
    const [mode, setMode] = useState<Mode>('login');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [orgName, setOrgName] = useState('');
    const [orgType, setOrgType] = useState<'client' | 'vendor'>('client');
    const [showOrg, setShowOrg] = useState(false);
    const [selectedOrgId, setSelectedOrgId] = useState('');
    const [teamMembers, setTeamMembers] = useState<OrgMember[]>([]);
    const [teamInvitations, setTeamInvitations] = useState<Invitation[]>([]);
    const [teamBusy, setTeamBusy] = useState(false);
    const [inviteEmail, setInviteEmail] = useState('');
    const [inviteRole, setInviteRole] = useState('member');
    const [teamError, setTeamError] = useState('');
    const [teamNotice, setTeamNotice] = useState('');
    const [form, setForm] = useState({ email: '', username: '', first_name: '', last_name: '', password: '' });
    const [confirmPassword, setConfirmPassword] = useState('');
    const [researchOrg, setResearchOrg] = useState('');
    const [researchList, setResearchList] = useState<ResearchRequest[]>([]);
    const [researchBusy, setResearchBusy] = useState(false);
    const [researchMsg, setResearchMsg] = useState('');
    const [researchError, setResearchError] = useState('');
    const [researchForm, setResearchForm] = useState({ title: '', objective: '', methodology: 'Online survey', target_audience: '', geography: '', sample_size: 500, incidence_rate: 50, loi_minutes: 10, timeline: '', budget_range: '', additional_requirements: '' });
    const invitationToken = new URLSearchParams(window.location.search).get('token') || '';
    const isInvitationPage = window.location.pathname.replace(/\/$/, '') === '/accept-invitation' && Boolean(invitationToken);

    const loadDashboard = async () => {
        const u = await api.me();
        const orgs = await api.organizations();

        setUser(u);
        setMemberships(orgs);
        setDashboardLoaded(true);
    };

    const navigateToWorkspace = (membership: Membership) => {
        const organization = membership.organization;

        const workspaceType = organization.org_type === 'client'
            ? 'client'
            : 'vendor';

        const path = `/workspace/${workspaceType}/${organization.id}`;

        window.history.pushState({}, '', path);
        setCurrentPath(path);
    };

    const navigateToHub = () => {
        const path = '/hub';

        window.history.pushState({}, '', path);
        setCurrentPath(path);
        setActiveWorkspace(null);
    };

    useEffect(() => {
          if (!user || !dashboardLoaded) {
              return;
          }

          const match = currentPath.match(
              /^\/workspace\/(client|vendor)\/([^/]+)$/
          );

          if (!match) {
              setActiveWorkspace(null);
              return;
          }

          const [, routeType, organizationId] = match;

          const membership = memberships.find(
              (item) => item.organization.id === organizationId
          );

          // The organization must belong to the logged-in user's memberships.
          if (!membership) {
              setActiveWorkspace(null);

              if (user) {
                  navigateToHub();
              }

              return;
          }

          // The route type must match the organization type.
          if (membership.organization.org_type !== routeType) {
              setActiveWorkspace(null);
              navigateToHub();
              return;
          }

          setActiveWorkspace(membership);
      }, [currentPath, memberships, user]);


    useEffect(() => { if (sessionStorage.getItem('ob_access'))
        loadDashboard().catch(() => logout()); }, []);
    
    useEffect(() => {
        const handlePopState = () => {
            setCurrentPath(window.location.pathname);
        };

        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, []);

    const logout = () => {
        sessionStorage.removeItem('ob_access');
        sessionStorage.removeItem('ob_refresh');

        setUser(null);
        setMemberships([]);
        setActiveWorkspace(null);
        setDashboardLoaded(false);
        setError('');
    };   

    const submitAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        setNotice('');
        if (mode === 'signup' && form.password !== confirmPassword) {
            setError('Passwords do not match.');
            setBusy(false);
            return;
        }
        try {
            if (mode === 'signup')
                await api.signup(form);
            const tokens = await api.login({ email: form.email, password: form.password });
            sessionStorage.setItem('ob_access', tokens.access);
            sessionStorage.setItem('ob_refresh', tokens.refresh);
            if (invitationToken) {
                await api.acceptInvitation(invitationToken);
            }
            await loadDashboard();
            setNotice(invitationToken ? 'Invitation accepted. You have joined the organization!' : mode === 'signup' ? 'Account created successfully. Welcome to Opinion Bunch!' : 'Welcome back.');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Something went wrong');
        }
        finally {
            setBusy(false);
        }
    };
    const createOrg = async (e: React.FormEvent) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        setNotice('');
        try {
            await api.createOrganization({ name: orgName, org_type: orgType });
            await loadDashboard();
            setOrgName('');
            setShowOrg(false);
            setNotice('Organization created. You are its owner.');
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Could not create organization');
        }
        finally {
            setBusy(false);
        }
    };
    const refreshOrgs = async () => { setBusy(true); try {
        setMemberships(await api.organizations());
    }
    catch (err) {
        setError(err instanceof Error ? err.message : 'Refresh failed');
    }
    finally {
        setBusy(false);
    } };
    const selectedMembership = memberships.find(m => m.organization.id === selectedOrgId);

    const handleOpenWorkspace = (membership: Membership) => {
        navigateToWorkspace(membership);
    };
    const canManageTeam = ['owner', 'admin'].includes(selectedMembership?.role || '');
    const loadTeam = async (orgId: string) => { if (!orgId) {
        setTeamMembers([]);
        setTeamInvitations([]);
        return;
    } setTeamBusy(true); setTeamError(''); try {
        const [members, invites] = await Promise.all([api.members(orgId), api.invitations(orgId)]);
        setTeamMembers(members);
        setTeamInvitations(invites);
    }
    catch (err) {
        setTeamError(err instanceof Error ? err.message : 'Could not load team');
    }
    finally {
        setTeamBusy(false);
    } };
    const sendInvite = async (e: React.FormEvent) => { e.preventDefault(); if (!selectedOrgId)
        return; setTeamBusy(true); setTeamError(''); setTeamNotice(''); try {
        await api.invite(selectedOrgId, { email: inviteEmail, role: inviteRole });
        setInviteEmail('');
        setTeamNotice('Invitation sent successfully.');
        await loadTeam(selectedOrgId);
    }
    catch (err) {
        setTeamError(err instanceof Error ? err.message : 'Invitation failed');
    }
    finally {
        setTeamBusy(false);
    } };
    const changeRole = async (member: OrgMember, role: string) => { if (!selectedOrgId)
        return; setTeamError(''); try {
        await api.updateMemberRole(selectedOrgId, member.id, role);
        setTeamNotice('Member role updated.');
        await loadTeam(selectedOrgId);
    }
    catch (err) {
        setTeamError(err instanceof Error ? err.message : 'Role update failed');
    } };
    const removeMember = async (member: OrgMember) => { if (!selectedOrgId || !confirm(`Remove ${member.email} from this organization?`))
        return; setTeamError(''); try {
        await api.removeMember(selectedOrgId, member.id);
        setTeamNotice('Member access removed.');
        await loadTeam(selectedOrgId);
    }
    catch (err) {
        setTeamError(err instanceof Error ? err.message : 'Could not remove member');
    } };
    const resendInvite = async (inv: Invitation) => { if (!selectedOrgId)
        return; setTeamError(''); try {
        await api.resendInvitation(selectedOrgId, inv.id);
        setTeamNotice(`Invitation resent to ${inv.email}.`);
        await loadTeam(selectedOrgId);
    }
    catch (err) {
        setTeamError(err instanceof Error ? err.message : 'Could not resend invitation');
    } };
    const cancelInvite = async (inv: Invitation) => { if (!selectedOrgId || !confirm(`Cancel invitation for ${inv.email}?`))
        return; setTeamError(''); try {
        await api.cancelInvitation(selectedOrgId, inv.id);
        setTeamNotice('Invitation canceled.');
        await loadTeam(selectedOrgId);
    }
    catch (err) {
        setTeamError(err instanceof Error ? err.message : 'Could not cancel invitation');
    } };
    if (!user)
        return <main className="auth-shell"><div className="auth-brand"><div className="brand-mark">OB</div><div><strong>Opinion Bunch</strong><small>Research Marketplace</small></div></div><div className="auth-layout"><section className="auth-story"><div className="eyebrow">AI-NATIVE RESEARCH MARKETPLACE</div><h1>Research operations,<br /><span>intelligently connected.</span></h1><p>Connect research demand, vendor supply, fieldwork, quality and automation in one secure workspace.</p><div className="story-points"><span><ShieldCheck /> Secure organization workspaces</span><span><Users /> Client and vendor collaboration</span><span><Bot /> AI-assisted research workflows</span></div></section><section className="auth-card"><div className="auth-tabs"><button className={mode === 'login' ? 'selected' : ''} onClick={() => { setMode('login'); setError(''); }}>Sign in</button><button className={mode === 'signup' ? 'selected' : ''} onClick={() => { setMode('signup'); setError(''); }}>Create account</button></div><h2>{isInvitationPage ? (mode === 'login' ? 'Sign in to accept invitation' : 'Create account to join') : mode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p className="muted">{isInvitationPage ? 'Your invitation link is ready. Use the invited email address to continue.' : mode === 'login' ? 'Sign in to your workspace.' : 'Start your Opinion Bunch account.'}</p><form onSubmit={submitAuth} className="form-stack">{mode === 'signup' && <><div className="form-row"><label>First name<input required value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} placeholder="First name"/></label><label>Last name<input required value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} placeholder="Last name"/></label></div><label>Username<input required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="Choose username"/></label></>}<label>Email address<input type="email" required autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@company.com"/></label><label>Password<input type="password" required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Password"/></label>{mode === 'signup' && <label>Confirm password<input type="password" required autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Re-enter password"/></label>}{error && <div className="error-box">{error}</div>}{notice && <div className="success-box">{notice}</div>}<button className="primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}<ArrowRight size={16}/></button></form><div className="auth-foot">{isInvitationPage ? 'Invitation onboarding · Phase 0G' : 'Development foundation · Phase 0B'}</div></section></div></main>;
        if (activeWorkspace) {
            return (
                <WorkspaceShell
                    membership={activeWorkspace}
                    onBackToHub={navigateToHub}
                />
            );
        }
    return <main className="dashboard-shell"><header className="dashboard-topbar"><div className="brand"><span className="brand-mark">OB</span><span>Opinion Bunch<small>Research Marketplace</small></span></div><nav className="phase0h-nav">
  <button className="nav-current" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
    <ClipboardList size={16}/> Dashboard
  </button>
  <button onClick={() => document.querySelector('.workspace-hub')?.scrollIntoView({ behavior: 'smooth' })}>
    <Building2 size={16}/> Organizations
  </button>
  <button onClick={() => document.querySelector('.team-section')?.scrollIntoView({ behavior: 'smooth' })}>
    <Users size={16}/> Team
  </button>
  <button onClick={() => document.querySelector('.research-section')?.scrollIntoView({ behavior: 'smooth' })}>
    <Bot size={16}/> Research
  </button>
  <button disabled title="Coming in a future phase"><ClipboardList size={16}/> Projects</button>
  <button disabled title="Coming in a future phase"><Users size={16}/> Marketplace</button>
    </nav><div className="user-menu"><div className="user-avatar">{(user.first_name || user.email)[0].toUpperCase()}</div><div><strong>{user.first_name || user.username}</strong><small>{user.email}</small></div><button className="icon-button" title="Sign out" onClick={logout}><LogOut size={18}/></button></div></header><div className="dashboard-content"><WorkspaceHub memberships={memberships} onOpenWorkspace={handleOpenWorkspace} onCreateOrganization={() => setShowOrg(true)}/>

  <section className="team-section"><div className="section-title"><div><h2>Organization team</h2><p>Manage members, roles, and pending invitations.</p></div><select className="team-org-select" value={selectedOrgId} onChange={e => { setSelectedOrgId(e.target.value); setTeamNotice(''); loadTeam(e.target.value); }}><option value="">Select organization</option>{memberships.map(m => <option key={m.organization.id} value={m.organization.id}>{m.organization.name} · {m.role}</option>)}</select></div>{selectedOrgId && <>{teamError && <div className="error-box">{teamError}</div>}{teamNotice && <div className="success-box">{teamNotice}</div>}{canManageTeam && <form className="invite-form" onSubmit={sendInvite}><label>Email address<input type="email" required placeholder="colleague@company.com" value={inviteEmail} onChange={e => setInviteEmail(e.target.value)}/></label><label>Role<select value={inviteRole} onChange={e => setInviteRole(e.target.value)}><option value="admin">Admin</option><option value="manager">Manager</option><option value="member">Member</option><option value="viewer">Viewer</option></select></label><button className="primary" disabled={teamBusy}>Invite member</button></form>}<div className="team-columns"><div className="team-panel"><h3>Members <span>{teamMembers.length}</span></h3>{teamBusy ? <p className="muted">Loading team…</p> : teamMembers.length === 0 ? <p className="muted">No members found.</p> : <div className="team-list">{teamMembers.map(member => <div className="team-row" key={member.id}><div className="team-avatar">{(member.first_name || member.email)[0].toUpperCase()}</div><div className="team-person"><strong>{member.first_name || member.last_name ? `${member.first_name} ${member.last_name}`.trim() : member.email}</strong><small>{member.email}</small></div><span className="role-label">{member.role}</span>{canManageTeam && member.role !== 'owner' && <><select aria-label={`Role for ${member.email}`} value={member.role} onChange={e => changeRole(member, e.target.value)}><option value="admin">Admin</option><option value="manager">Manager</option><option value="member">Member</option><option value="viewer">Viewer</option></select><button className="danger-link" onClick={() => removeMember(member)}>Remove</button></>}</div>)}</div>}</div><div className="team-panel"><h3>Invitations <span>{teamInvitations.filter(i => i.status === 'pending').length} pending</span></h3>{teamInvitations.length === 0 ? <p className="muted">No invitations yet.</p> : <div className="team-list">{teamInvitations.map(inv => <div className="invite-row" key={inv.id}><div className="team-person"><strong>{inv.email}</strong><small>{inv.role} · expires {new Date(inv.expires_at).toLocaleDateString()}</small></div><span className={`invite-status ${inv.status}`}>{inv.status}</span>{canManageTeam && inv.status === 'pending' && <><button className="secondary" onClick={() => resendInvite(inv)}>Resend</button><button className="danger-link" onClick={() => cancelInvite(inv)}>Cancel</button></>}</div>)}</div>}</div></div></>}</section><section className="research-section"><div className="section-title"><div><h2>Research Request Builder</h2><p>Capture a structured brief for feasibility and quotation.</p></div><select className="team-org-select" value={researchOrg} onChange={async (e) => { const id = e.target.value; setResearchOrg(id); setResearchError(''); setResearchMsg(''); if (id) {
        setResearchBusy(true);
        try {
            setResearchList(await researchApi.list(id));
        }
        catch (err) {
            setResearchError(err instanceof Error ? err.message : 'Unable to load requests');
        }
        finally {
            setResearchBusy(false);
        }
    }
    else
        setResearchList([]); }}><option value="">Select client organization</option>{memberships.filter(m => m.organization.org_type === 'client' || m.organization.org_type === 'internal').map(m => <option key={m.organization.id} value={m.organization.id}>{m.organization.name} · {m.role}</option>)}</select></div>{researchError && <div className="error-box">{researchError}</div>}{researchMsg && <div className="success-box">{researchMsg}</div>}{researchOrg && <> <ResearchAssistant organizationId={researchOrg}/> <form className="research-form" onSubmit={async (e) => {
                e.preventDefault();
                setResearchBusy(true);
                setResearchError('');
                setResearchMsg('');
                try {
                    await researchApi.create({
                        ...researchForm,
                        organization: researchOrg
                    });
                    setResearchMsg('Research request saved as Draft.');
                    setResearchForm({ title: '', objective: '', methodology: 'Online survey', target_audience: '', geography: '', sample_size: 500, incidence_rate: 50, loi_minutes: 10, timeline: '', budget_range: '', additional_requirements: '' });
                    setResearchList(await researchApi.list(researchOrg));
                }
                catch (err) {
                    setResearchError(err instanceof Error ? err.message : 'Could not save request');
                }
                finally {
                    setResearchBusy(false);
                }
            }}><label>Research title<input required value={researchForm.title} onChange={e => setResearchForm({ ...researchForm, title: e.target.value })} placeholder="e.g. Consumer attitudes towards electric vehicles"/></label><label>Research objective<textarea required rows={3} value={researchForm.objective} onChange={e => setResearchForm({ ...researchForm, objective: e.target.value })} placeholder="What business decision will this research support?"/></label><div className="form-row"><label>Methodology<select value={researchForm.methodology} onChange={e => setResearchForm({ ...researchForm, methodology: e.target.value })}><option>Online survey</option><option>CATI</option><option>IDI</option><option>FGD</option><option>CLT</option><option>Mixed methodology</option><option>Other</option></select></label><label>Geography<input required value={researchForm.geography} onChange={e => setResearchForm({ ...researchForm, geography: e.target.value })} placeholder="India / cities / regions"/></label></div><label>Target audience<textarea required rows={2} value={researchForm.target_audience} onChange={e => setResearchForm({ ...researchForm, target_audience: e.target.value })} placeholder="Who should be interviewed? Include demographics or screening criteria."/></label><div className="form-row"><label>Sample size (N)<input type="number" min="1" max="1000000" required value={researchForm.sample_size} onChange={e => setResearchForm({ ...researchForm, sample_size: Number(e.target.value) })}/></label><label>Incidence rate (%)<input type="number" min="1" max="100" required value={researchForm.incidence_rate} onChange={e => setResearchForm({ ...researchForm, incidence_rate: Number(e.target.value) })}/></label><label>LOI (minutes)<input type="number" min="1" max="240" required value={researchForm.loi_minutes} onChange={e => setResearchForm({ ...researchForm, loi_minutes: Number(e.target.value) })}/></label></div><div className="form-row"><label>Timeline<input value={researchForm.timeline} onChange={e => setResearchForm({ ...researchForm, timeline: e.target.value })} placeholder="e.g. 3 weeks from launch"/></label><label>Budget range<input value={researchForm.budget_range} onChange={e => setResearchForm({ ...researchForm, budget_range: e.target.value })} placeholder="Optional"/></label></div><label>Additional requirements<textarea rows={2} value={researchForm.additional_requirements} onChange={e => setResearchForm({ ...researchForm, additional_requirements: e.target.value })} placeholder="Quota, language, deliverables, quality requirements…"/></label><button className="primary" disabled={researchBusy}>{researchBusy ? 'Saving…' : 'Save research request as draft'}</button></form><div className="research-list"><h3>Your research requests <span>{researchList.length}</span></h3>{researchBusy && !researchList.length ? <p className="muted">Loading…</p> : researchList.length === 0 ? <p className="muted">No research requests yet for this organization.</p> : researchList.map(r => <article className="research-item" key={r.id}><div><strong>{r.title}</strong><p>{r.methodology} · N={r.sample_size} · {r.geography}</p><small>{new Date(r.created_at).toLocaleString()}</small></div><span className="invite-status">{r.status}</span></article>)}</div></>}</section><section className="next-section"><div className="next-icon"><ShieldCheck /></div><div><strong>Foundation status</strong><p>Authentication and organization creation are connected to the backend. Role permissions and tenant isolation are the next engineering milestone.</p></div></section></div>{showOrg && <div className="modal-backdrop" onClick={() => setShowOrg(false)}><section className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><h2>Create organization</h2><button className="icon-button" onClick={() => setShowOrg(false)}>×</button></div><p className="muted">You will automatically become the owner.</p><form className="form-stack" onSubmit={createOrg}><label>Organization name<input required value={orgName} onChange={e => setOrgName(e.target.value)} placeholder="Company or vendor name"/></label><label>Organization type<select value={orgType} onChange={e => setOrgType(e.target.value as 'client' | 'vendor')}><option value="client">Client</option><option value="vendor">Vendor</option></select></label>{error && <div className="error-box">{error}</div>}<button className="primary full" disabled={busy}>{busy ? 'Creating…' : 'Create organization'}</button></form></section></div>}</main>;
}
