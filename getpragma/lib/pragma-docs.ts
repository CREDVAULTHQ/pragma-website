import fs from 'node:fs'
import path from 'node:path'

export type Doc = { slug: string; title: string; description: string; group: string; source: string }
const entries = [
  ['overview','Pragma IDE','A tour of Pragma and its main work areas.','Start here','pragma-ide.md'],
  ['install','Download and install','Install Pragma on macOS, Windows, or Linux.','Start here','pragma-download-install.md'],
  ['account','Sign in and account','Sign-in, account access, and workspace identity.','Start here','pragma-auth.md'],
  ['platform','Platform and account','Where account, billing, teams, and the other CredVault products live.','Start here','pragma-platform.md'],
  ['ai-agent','AI agent','Use the built-in agent and configure agent behavior.','Build with Pragma','pragma-ai-agent.md'],
  ['terminal','Terminal','Shells, panes, command history, and remote sessions.','Build with Pragma','pragma-terminal.md'],
  ['input','Pragma Input','The command bar and contextual command suggestions.','Build with Pragma','pragma-input.md'],
  ['editor','Editor','Navigate, edit, search, and review project files.','Build with Pragma','pragma-editor.md'],
  ['project-context','Project context','How Pragma gives agents relevant project context.','Build with Pragma','pragma-codebase-context.md'],
  ['code-review','Code review','Review changes and discuss diffs in context.','Build with Pragma','pragma-code-review.md'],
  ['drive','Pragma Drive','Manage and share files through Pragma Drive.','Build with Pragma','pragma-drive.md'],
  ['remote-ssh','Remote and SSH','Connect to remote development environments.','Build with Pragma','pragma-remote-ssh.md'],
  ['browser-pane','In-app browser','Open and navigate a web page beside your project.','Build with Pragma','pragma-browser-pane.md'],
  ['voice-replies','Voice replies','Listen to Pragma agent responses using local speech.','Build with Pragma','pragma-voice-replies.md'],
  ['mcp','MCP connections','Connect agent tools through Model Context Protocol.','Configure Pragma','pragma-mcp.md'],
  ['secrets','Secrets','Manage project environment variables and credentials.','Configure Pragma','pragma-secrets.md'],
  ['workflows','Workflows','Set up repeatable development tasks.','Configure Pragma','pragma-workflows.md'],
  ['settings','Settings','Configure appearance, teams, privacy, and AI controls.','Configure Pragma','pragma-settings.md'],
  ['privacy','Privacy','Understand local project access and privacy controls.','Configure Pragma','pragma-privacy.md'],
  ['notifications','Notifications','Review agent and workspace notifications.','Configure Pragma','pragma-notifications.md'],
  ['session-restoration','Restore a session','Continue a previous workspace session.','Configure Pragma','pragma-session-restoration.md'],
  ['agent-rules','Agent rules','Guide agent behavior with project rules.','Configure Pragma','pragma-rules.md'],
  ['referrals','Referrals','Understand Pragma referral credits and eligibility.','Account and billing','pragma-referrals.md'],
  ['updates','Updates','Update Pragma and choose release channels.','Account and billing','pragma-updates.md'],
] as const
export const docs: Doc[] = entries.map(([slug,title,description,group,source]) => ({slug,title,description,group,source}))
const root = path.join(process.cwd(), 'content/docs')
export function getDoc(slug: string) {
  const doc = docs.find((item) => item.slug === slug)
  return doc ? { ...doc, content: fs.readFileSync(path.join(root, doc.source), 'utf8').replace(/^---\n[\s\S]*?\n---\s*/, '') } : null
}
export function getDocsSearchIndex() {
  return docs.map((doc) => ({ ...doc, searchText: fs.readFileSync(path.join(root, doc.source), 'utf8').replace(/<[^>]*>/g, ' ').replace(/[`*_#|]/g, ' ').replace(/\s+/g, ' ').toLowerCase() }))
}
export function headingsFor(content: string) { return content.split('\n').flatMap(line => { const m=line.match(/^(#{2,3})\s+(.+)$/); if (!m) return []; const title=m[2].replace(/[`*_]/g,''); return [{title,id:title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),level:m[1].length}] }) }
export function markdownToHtml(markdown: string) {
  const aliases: Record<string,string> = {'ide':'','download-install':'install','auth':'account','codebase-context':'project-context','rules':'agent-rules'}
  const rewrite=(url:string)=>{if(url.startsWith('/docs/features')&&!url.startsWith('/docs/features/pragma-'))return '/features';if(url.startsWith('https://credvault.net/download'))return url.replace('https://credvault.net','');if(url.startsWith('https://getpragma.net/download'))return url.replace('https://getpragma.net','');const m=url.match(/\/docs\/features\/pragma-([^/#?]+)/); if(!m)return url; const slug=aliases[m[1]]??m[1]; return `/docs${slug?`/${slug}`:''}${url.includes('#')?`#${url.split('#').pop()}`:''}`}
  const inline=(s:string)=>s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g,(_m,a,u)=>`<img src="${rewrite(u)}" alt="${a}" loading="lazy" />`).replace(/\[([^\]]+)\]\(([^)]+)\)/g,(_m,a,u)=>`<a href="${rewrite(u)}">${a}</a>`).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>')
  const out:string[]=[]; let para:string[]=[], list:string[]=[], listType='ul', code:string[]=[], inCode=false, inTable=false, tableHasBody=false
  const flush=()=>{if(para.length)out.push(`<p>${inline(para.join(' '))}</p>`);para=[]}
  const flushList=()=>{if(list.length)out.push(`<${listType}>${list.map(x=>`<li>${inline(x)}</li>`).join('')}</${listType}>`);list=[]}
  const flushTable=()=>{if(inTable){out.push('</tbody></table>');inTable=false;tableHasBody=false}}
  for(const raw of markdown.split('\n')){const line=raw.trimEnd(); if(line.startsWith('```')){flush();flushList();flushTable();if(inCode){out.push(`<pre><code>${code.join('\n').replace(/&/g,'&amp;').replace(/</g,'&lt;')}</code></pre>`);code=[];inCode=false}else inCode=true;continue} if(inCode){code.push(line);continue}
    if(line.startsWith('|')){flush();flushList();const cells=line.split('|').slice(1,-1).map(x=>x.trim());if(cells.every(x=>/^:?-{2,}:?$/.test(x)))continue;if(!inTable){out.push(`<table><thead><tr>${cells.map(x=>`<th>${inline(x)}</th>`).join('')}</tr></thead><tbody>`);inTable=true}else{out.push(`<tr>${cells.map(x=>`<td>${inline(x)}</td>`).join('')}</tr>`);tableHasBody=true}continue}
    flushTable()
    const h=line.match(/^(#{1,3})\s+(.+)$/); if(h){flush();flushList();const n=h[1].length,id=h[2].toLowerCase().replace(/[`*_]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');out.push(`<h${n} id="${id}">${inline(h[2])}</h${n}>`);continue}
    const item=line.match(/^\s*((?:[-*+])|(?:\d+\.))\s+(.+)$/); if(item){flush();const nextType=/^\d/.test(item[1])?'ol':'ul';if(list.length&&nextType!==listType)flushList();listType=nextType;list.push(item[2]);continue} flushList()
    if(!line.trim()){flush();continue} if(/^\s*<\w+/.test(line)){flush();out.push(line);continue} if(/^\s*---+\s*$/.test(line)){flush();out.push('<hr />');continue} para.push(line.trim()) }
  flush();flushList();flushTable();if(inCode)out.push(`<pre><code>${code.join('\n')}</code></pre>`);return out.join('\n')
}
