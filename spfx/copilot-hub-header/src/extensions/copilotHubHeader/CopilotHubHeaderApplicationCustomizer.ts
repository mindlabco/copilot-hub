import { Log } from '@microsoft/sp-core-library';
import {
  BaseApplicationCustomizer,
  PlaceholderContent,
  PlaceholderName
} from '@microsoft/sp-application-base';

const LOG_SOURCE: string = 'CopilotHubHeader';

/**
 * Copilot Hub header (ideas 7 to 9 of the Copilot Hub mega menu):
 *  7. Visual agent cards, read from the "Agent Catalog" list
 *  8. An "Ask Copilot" box that hands the question to Microsoft 365 Copilot
 *  9. "Popular this week", counted from the "Agent Clicks" list (last 7 days)
 * Every setting has a default, so the header works with no properties at all.
 */
export interface ICopilotHubHeaderApplicationCustomizerProperties {
  /** Web that holds the lists, e.g. "/sites/copilot-hub". Defaults to the current web. */
  listWebUrl?: string;
  catalogList?: string;
  clickList?: string;
  copilotUrl?: string;
  maxCards?: number;
  showPopular?: boolean;
  showAsk?: boolean;
}

interface IAgent { Title: string; Description?: string; AgentUrl?: string; Icon?: string; Category?: string; Audience?: string; SortOrder?: number; }

const ICONS: { [k: string]: string } = {
  people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5a5 5 0 0 1 5.5 5"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 8h5"/>',
  receipt: '<path d="M5 3h14v18l-2.3-1.5L14.3 21 12 19.5 9.7 21l-2.4-1.5L5 21z"/><path d="M9 8h6M9 12h6"/>',
  pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
  coin: '<circle cx="12" cy="12" r="8"/><path d="M12 6.5v11M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1"/>',
  rocket: '<path d="M5 15c-1 1-1.5 4-1.5 4s3-.5 4-1.5M9 15l-2-2c1-4 4-8 11-9-1 7-5 10-9 11z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'
};
const COLOURS: string[] = ['#ff8a3d', '#3cc47d', '#f6a35c', '#7fe0aa', '#ffb27a', '#5fd39a'];

const CSS: string = `
.chh{font-family:"Segoe UI",system-ui,sans-serif;background:#fff;border-bottom:1px solid #edebe9;padding:10px max(2vw,14px);color:#1b1b1f}
.chh *{box-sizing:border-box}
.chh-row{display:flex;gap:12px;align-items:stretch;max-width:1400px;margin:0 auto;flex-wrap:wrap}
.chh-ask{flex:1 1 320px;display:flex;align-items:center;gap:8px;border:2px solid #e1dfdd;border-radius:12px;padding:2px 2px 2px 12px;background:#fff;min-height:44px}
.chh-ask:focus-within{border-color:#0f6cbd}
.chh-ask svg{width:20px;height:20px;color:#ff8a3d;flex:none}
.chh-ask input{flex:1;border:0;outline:none;font:15px "Segoe UI",system-ui,sans-serif;min-height:38px;background:transparent;color:inherit}
.chh-ask button{border:0;border-radius:9px;background:#0f6cbd;color:#fff;font:600 14px "Segoe UI",system-ui,sans-serif;padding:0 14px;min-height:38px;cursor:pointer}
.chh-cards{display:flex;gap:8px;flex:2 1 520px;overflow-x:auto}
.chh-card{display:flex;align-items:center;gap:10px;min-width:170px;flex:1;border:1px solid #e1dfdd;border-radius:12px;padding:8px 12px;text-decoration:none;color:inherit;background:#fff;transition:transform .15s,box-shadow .15s,border-color .15s}
.chh-card:hover,.chh-card:focus-visible{border-color:#0f6cbd;box-shadow:0 8px 20px -12px rgba(0,0,0,.35);transform:translateY(-1px)}
.chh-ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none;color:#17191f}
.chh-ic svg{width:18px;height:18px}
.chh-card b{display:block;font-size:14px;font-weight:600;line-height:1.2}
.chh-card small{display:block;font-size:12px;color:#605e5c;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}\n.chh-card>span:last-child{min-width:0}\n@media (max-width:900px){.chh-pop{display:none}.chh-card{min-width:150px}}
.chh-pop{flex:1 1 230px;border:1px solid #e1dfdd;border-radius:12px;padding:6px 12px}
.chh-pop h4{margin:0 0 4px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:#605e5c}
.chh-pr{display:grid;grid-template-columns:minmax(0,1fr) 70px 26px;gap:8px;align-items:center;font-size:12px;margin:3px 0}
.chh-pr span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chh-tr{height:6px;border-radius:3px;background:#f3f2f1;overflow:hidden}
.chh-tr i{display:block;height:100%;background:linear-gradient(90deg,#ff8a3d,#3cc47d);border-radius:3px}
.chh-pr em{font-style:normal;text-align:right;color:#605e5c}
.chh-note{font-size:12px;color:#605e5c}
.chh :focus-visible{outline:3px solid #ff8a3d;outline-offset:2px}
@media (prefers-reduced-motion:reduce){.chh-card{transition:none}}
`;

function esc(s: string | undefined): string {
  return String(s || '').replace(/[&<>"']/g, (c: string) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as { [k: string]: string })[c]);
}
function svg(name: string | undefined): string {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name || ''] || ICONS.spark) + '</svg>';
}

export default class CopilotHubHeaderApplicationCustomizer
  extends BaseApplicationCustomizer<ICopilotHubHeaderApplicationCustomizerProperties> {

  private _top: PlaceholderContent | undefined;
  private _digest: string = '';

  public onInit(): Promise<void> {
    Log.info(LOG_SOURCE, 'Initialized');
    this.context.placeholderProvider.changedEvent.add(this, this._render);
    this._render();
    this._refreshDigest();
    return Promise.resolve();
  }

  private _refreshDigest(): void {
    fetch(`${this._web}/_api/contextinfo`, { method: 'POST', credentials: 'same-origin', headers: { Accept: 'application/json;odata=nometadata' } })
      .then((r: Response) => r.json())
      .then((j: { FormDigestValue?: string; FormDigestTimeoutSeconds?: number }) => {
        this._digest = j.FormDigestValue || '';
        window.setTimeout(() => this._refreshDigest(), Math.max(60, (j.FormDigestTimeoutSeconds || 1800) - 120) * 1000);
      })
      .catch(() => { /* clicks just won't be counted */ });
  }

  private get _web(): string {
    return (this.properties.listWebUrl || this.context.pageContext.web.serverRelativeUrl).replace(/\/$/, '');
  }

  private _render(): void {
    if (this._top) { return; }
    this._top = this.context.placeholderProvider.tryCreateContent(PlaceholderName.Top, { onDispose: () => { this._top = undefined; } });
    if (!this._top) { return; }
    if (!document.getElementById('chh-css')) {
      const st: HTMLStyleElement = document.createElement('style');
      st.id = 'chh-css';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
    const p = this.properties;
    const showAsk: boolean = p.showAsk !== false;
    const showPop: boolean = p.showPopular !== false;
    this._top.domElement.innerHTML =
      '<div class="chh" role="region" aria-label="Copilot"><div class="chh-row">' +
      (showAsk ? '<form class="chh-ask" role="search">' + svg('spark') + '<label style="position:absolute;left:-9999px" for="chh-q">Ask Copilot</label><input id="chh-q" placeholder="Ask Copilot anything… e.g. summarize the travel policy" autocomplete="off"><button type="submit">Ask Copilot</button></form>' : '') +
      '<div class="chh-cards" aria-label="Copilot agents"><span class="chh-note">Loading agents…</span></div>' +
      (showPop ? '<div class="chh-pop" aria-label="Popular this week"><h4>Popular this week</h4><div class="chh-pops"><span class="chh-note">Counting…</span></div></div>' : '') +
      '</div></div>';
    const root: HTMLElement = this._top.domElement;

    if (showAsk) {
      const form = root.querySelector('form') as HTMLFormElement;
      form.addEventListener('submit', (e: Event) => {
        e.preventDefault();
        const q: string = (root.querySelector('#chh-q') as HTMLInputElement).value.trim();
        if (!q) { return; }
        const url: string = p.copilotUrl || 'https://m365.cloud.microsoft/chat';
        const go = (): void => { window.open(url, '_blank', 'noopener'); };
        if (navigator.clipboard) {
          navigator.clipboard.writeText(q).then(go, go);
        } else { go(); }
        (root.querySelector('#chh-q') as HTMLInputElement).value = '';
        (root.querySelector('#chh-q') as HTMLInputElement).placeholder = 'Copied. Paste your question into Copilot (Ctrl+V).';
      });
    }

    this._loadAgents(root).catch((e) => Log.error(LOG_SOURCE, e));
    if (showPop) { this._loadPopular(root).catch((e) => Log.error(LOG_SOURCE, e)); }
  }

  private async _get(url: string): Promise<{ value: IAgent[] }> {
    const r: Response = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json;odata=nometadata' } });
    if (!r.ok) { throw new Error(url + ' ' + r.status); }
    return r.json();
  }

  private async _loadAgents(root: HTMLElement): Promise<void> {
    const list: string = encodeURIComponent(this.properties.catalogList || 'Agent Catalog');
    const max: number = this.properties.maxCards || 4;
    const box = root.querySelector('.chh-cards') as HTMLElement;
    try {
      const d = await this._get(`${this._web}/_api/web/lists/getbytitle('${list}')/items?$select=Title,Description,AgentUrl,Icon,Category,Audience,SortOrder&$orderby=SortOrder&$top=${max}`);
      box.innerHTML = d.value.map((a: IAgent, i: number) =>
        `<a class="chh-card" href="${esc(a.AgentUrl)}" data-agent="${esc(a.Title)}"><span class="chh-ic" style="background:${COLOURS[i % COLOURS.length]}">${svg(a.Icon)}</span><span><b>${esc(a.Title)}</b><small>${esc(a.Description)}</small></span></a>`
      ).join('') || '<span class="chh-note">No agents yet. Add rows to the Agent Catalog list.</span>';
      // SharePoint's page router grabs link clicks early, so listen on window in the capture phase.
      window.addEventListener('click', (e: Event) => {
        const t = e.target as HTMLElement;
        const a = t && t.closest ? t.closest('.chh-card[data-agent]') : null;
        if (a && box.contains(a)) { this._logClick(a.getAttribute('data-agent') || ''); }
      }, true);
    } catch (e) {
      box.innerHTML = '<span class="chh-note">Agents could not be loaded.</span>';
      throw e;
    }
  }

  private _logClick(title: string): void {
    const list: string = encodeURIComponent(this.properties.clickList || 'Agent Clicks');
    const digest: string = this._digest;
    if (!digest) { return; }
    fetch(`${this._web}/_api/web/lists/getbytitle('${list}')/items`, {
      method: 'POST', credentials: 'same-origin', keepalive: true,
      headers: { Accept: 'application/json;odata=nometadata', 'Content-Type': 'application/json;odata=nometadata', 'X-RequestDigest': digest },
      body: JSON.stringify({ Title: title, AgentTitle: title, Clicked: new Date().toISOString() })
    }).catch(() => { /* a missed click count is fine */ });
  }

  private async _loadPopular(root: HTMLElement): Promise<void> {
    const list: string = encodeURIComponent(this.properties.clickList || 'Agent Clicks');
    const since: string = new Date(Date.now() - 7 * 864e5).toISOString();
    const box = root.querySelector('.chh-pops') as HTMLElement;
    try {
      const d = await this._get(`${this._web}/_api/web/lists/getbytitle('${list}')/items?$select=AgentTitle&$filter=Created ge datetime'${since}'&$top=5000`);
      const counts: { [k: string]: number } = {};
      (d.value as unknown as { AgentTitle: string }[]).forEach((x) => { if (x.AgentTitle) { counts[x.AgentTitle] = (counts[x.AgentTitle] || 0) + 1; } });
      const top = Object.keys(counts).sort((a, b) => counts[b] - counts[a]).slice(0, 5);
      const max: number = top.length ? counts[top[0]] : 1;
      box.innerHTML = top.map((t: string) => `<div class="chh-pr"><span>${esc(t)}</span><div class="chh-tr"><i style="width:${Math.round(counts[t] / max * 100)}%"></i></div><em>${counts[t]}</em></div>`).join('')
        || '<span class="chh-note">No clicks yet this week. Try an agent!</span>';
    } catch (e) {
      box.innerHTML = '<span class="chh-note">Not available.</span>';
      throw e;
    }
  }

  protected onDispose(): void {
    if (this._top) { this._top.dispose(); }
  }
}
