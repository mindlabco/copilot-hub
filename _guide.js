const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, ShadingType, LevelFormat, AlignmentType, BorderStyle, ExternalHyperlink, Footer, PageNumber } = require('docx');

const F = 'Arial';
const p = (t, o = {}) => new Paragraph({ spacing: { after: 120 }, ...o, children: (Array.isArray(t) ? t : [t]).map(x => typeof x === 'string' ? new TextRun({ text: x, font: F, size: 22 }) : x) });
const b = (t) => new TextRun({ text: t, bold: true, font: F, size: 22 });
const code = (t) => new Paragraph({ spacing: { before: 60, after: 160 }, shading: { type: ShadingType.CLEAR, fill: 'F3F2F1', color: 'auto' }, border: { left: { style: BorderStyle.SINGLE, size: 12, color: 'FF8A3D', space: 6 } }, children: [new TextRun({ text: t, font: 'Consolas', size: 18 })] });
const h1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const h2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const step = (parts) => new Paragraph({ numbering: { reference: 'steps', level: 0 }, spacing: { after: 100 }, children: parts.map(x => typeof x === 'string' ? new TextRun({ text: x, font: F, size: 22 }) : x) });
const bul = (parts) => new Paragraph({ numbering: { reference: 'bul', level: 0 }, spacing: { after: 80 }, children: parts.map(x => typeof x === 'string' ? new TextRun({ text: x, font: F, size: 22 }) : x) });
let stepRef = 0;
const steps = () => { stepRef++; return 'steps' + stepRef; };
const nstep = (ref, parts) => new Paragraph({ numbering: { reference: ref, level: 0 }, spacing: { after: 100 }, children: parts.map(x => typeof x === 'string' ? new TextRun({ text: x, font: F, size: 22 }) : x) });

const W = 9360, cw = [2600, 3380, 3380];
const cell = (t, w, head, fill) => new TableCell({ width: { size: w, type: WidthType.DXA }, margins: { top: 80, bottom: 80, left: 120, right: 120 }, shading: fill ? { type: ShadingType.CLEAR, fill, color: 'auto' } : undefined, children: [new Paragraph({ children: [new TextRun({ text: t, font: F, size: 20, bold: !!head })] })] });
const table = (rows) => new Table({ width: { size: W, type: WidthType.DXA }, columnWidths: cw, rows: rows.map((r, i) => new TableRow({ tableHeader: i === 0, children: r.map((t, k) => cell(t, cw[k], i === 0, i === 0 ? 'FFE7D6' : undefined)) })) });

const refs = []; for (let i = 1; i <= 6; i++) refs.push({ reference: 'steps' + i, levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 360 } } } }] });
refs.push({ reference: 'bul', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 300 } } } }] });

const sA = steps(), sB = steps(), sC = steps(), sD = steps();
const kids = [
  new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('Copilot Hub: set-up guide')] }),
  p([new TextRun({ text: 'You built the agent. Now get it used. A SharePoint mega menu that puts every Copilot agent one click away, and shows which ones people use.', font: F, size: 24, color: '5D6372' })], { spacing: { after: 240 } }),
  p(['Live demo: ', new ExternalHyperlink({ link: 'https://hub.priceitkit.com', children: [new TextRun({ text: 'hub.priceitkit.com', style: 'Hyperlink', font: F, size: 22 })] }), '   Source code: ', new ExternalHyperlink({ link: 'https://github.com/mindlabco/copilot-hub', children: [new TextRun({ text: 'github.com/mindlabco/copilot-hub', style: 'Hyperlink', font: F, size: 22 })] })]),

  h1('What you get'),
  p('Nine ideas. Ideas 1 to 6 use the standard SharePoint mega menu, so a site owner can do them with no code. Ideas 7 to 9 come from a small header package (SPFx) that a SharePoint admin installs once.'),
  table([
    ['Idea', 'What people see', 'Who can set it up'],
    ['1. Agents column', 'Every agent, grouped by team', 'Site owner'],
    ['2. "I want to…" menu', 'Links named after jobs, like "Write a proposal"', 'Site owner'],
    ['3. A menu for each team', 'Finance sees finance agents, and so on', 'Site owner (needs Microsoft 365 groups)'],
    ['4. Prompt of the week', 'One tried-and-tested prompt, new each week', 'Site owner'],
    ['5. Ask this site', 'The agent every SharePoint site already has', 'Site owner'],
    ['6. Copilot help column', 'Do I have Copilot, free vs paid, report a bad answer, request an agent', 'Site owner'],
    ['7. Agent cards', 'Icons and "Try it" cards under the top bar', 'SharePoint admin, then site owner'],
    ['8. Ask Copilot box', 'A search-style box that hands the question to Copilot', 'SharePoint admin, then site owner'],
    ['9. Popular this week', 'The 5 agents people clicked most in 7 days', 'SharePoint admin, then site owner'],
  ]),

  h1('Before you start: permissions'),
  p([b('The header package (ideas 7 to 9) needs special permissions. '), 'You can\'t install it yourself unless you\'re an admin.']),
  bul([b('SharePoint admin '), '(or app catalog owner): uploads the .sppkg file to your organization\'s app catalog and approves it.']),
  bul([b('Site owner: '), 'adds the header to the site, builds the menu and creates the lists.']),
  bul([b('Everyone who clicks an agent card '), 'needs permission to add items to the Agent Clicks list, or their clicks won\'t count. Site members can already do this. Read-only visitors can\'t until you give them "Add items" on that one list.']),
  bul([b('No extra API permissions. '), 'The header asks for no Microsoft Graph or other API permissions. It only reads the Agent Catalog list and adds rows to the Agent Clicks list on the same site.']),
  bul(['Audience targeting only tidies the menu. It does not hide or protect anything. Use SharePoint permissions if something must stay private.']),

  h1('Part A: the lists (site owner, 10 minutes)'),
  p('Make your agent list on the demo site first: add your agents in "Build your own", then download "Agent Catalog.csv".'),
  nstep(sA, ['Open your site. Use a communication site, ideally your hub site, so the menu shows on every site joined to it.']),
  nstep(sA, ['Select ', b('New'), ', then ', b('List'), ', then ', b('From CSV'), '. Upload "Agent Catalog.csv". Name the list exactly ', b('Agent Catalog'), '.']),
  nstep(sA, ['Select ', b('New'), ', then ', b('List'), ', then ', b('Blank list'), '. Name it exactly ', b('Agent Clicks'), '. Add a single line of text column named ', b('AgentTitle'), '.']),
  nstep(sA, ['Optional: make a ', b('Prompts'), ' list (Title, prompt text, a "This week" yes/no column) and two lists for forms: ', b('Agent Requests'), ' and ', b('Bad Answer Reports'), '.']),

  h1('Part B: the mega menu (site owner, 15 minutes)'),
  nstep(sB, ['Select the ', b('gear icon'), ' (top right), then ', b('Change the look'), ', then ', b('Navigation'), '. Choose ', b('Mega menu'), ' and select ', b('Save'), '.']),
  nstep(sB, ['On the site, select ', b('Edit'), ' next to the menu (it says "Edit navigation" on hub sites).']),
  nstep(sB, ['Add four top items: ', b('Agents'), ', ', b('I want to…'), ', ', b('Prompts'), ', ', b('Copilot help'), '.']),
  nstep(sB, ['Under each, add headings (for example "For everyone", "For HR") and then the links under each heading. Use the live demo as your layout guide.']),
  nstep(sB, ['For "Report a bad answer" and "Request a new agent", link to the list\'s new-item form, for example .../Lists/Agent%20Requests/NewForm.aspx.']),
  nstep(sB, ['To show each team its own agents: in the navigation settings, turn on ', b('Enable site navigation audience targeting'), '. Then edit each team link and pick a Microsoft 365 group.']),

  h1('Part C: the header package (SharePoint admin)'),
  p([b('Needs special permissions: SharePoint admin or app catalog owner.')]),
  nstep(sC, ['Download ', b('copilot-hub-header.sppkg'), ' from the GitHub repo (folder "spfx").']),
  nstep(sC, ['Open the app catalog (SharePoint admin center, then More features, then Apps). Upload the file.']),
  nstep(sC, ['When asked, choose ', b('Enable this app'), ' and leave "Add to all sites" switched ', b('off'), '. That way it only shows on the sites you choose.']),
  nstep(sC, ['Add it to your Copilot Hub site with this PnP PowerShell line (run while connected to that site):']),
  code("Add-PnPCustomAction -Name CopilotHubHeader -Title CopilotHubHeader -Location ClientSideExtension.ApplicationCustomizer -ClientSideComponentId 17035349-5fb3-4cae-84f7-bddf2673f6c8 -ClientSideComponentProperties '{\"maxCards\":4}' -Scope Web"),
  p('Settings you can change in ClientSideComponentProperties: maxCards (default 4), showAsk (true or false), showPopular (true or false), catalogList and clickList (if your lists have other names), copilotUrl (where the Ask Copilot box sends people), and listWebUrl (if the lists live on another site).'),

  h1('Part D: check it worked'),
  nstep(sD, ['Open the site. You should see the Ask Copilot box, up to 4 agent cards and "Popular this week" under the top bar.']),
  nstep(sD, ['Open each menu item and click every link once.']),
  nstep(sD, ['Click an agent card, then open the Agent Clicks list. You should see a new row with that agent\'s name.']),
  nstep(sD, ['After a week, put the top agents next to their monthly cost at priceitkit.com/worth to see which ones pay for themselves.']),

  h1('If something doesn\'t work'),
  bul([b('No header at all: '), 'the app isn\'t enabled in the app catalog, or the PnP line ran against a different site.']),
  bul([b('"Agents could not be loaded": '), 'the list isn\'t named exactly "Agent Catalog", or set catalogList to its real name.']),
  bul([b('Clicks don\'t count: '), 'the person can\'t add items to Agent Clicks, or the list doesn\'t have the AgentTitle column.']),
  bul([b('Menu changes don\'t show: '), 'SharePoint caches navigation for a few minutes. Refresh after 5 minutes.']),

  p([new TextRun({ text: 'An independent community project, not affiliated with or endorsed by Microsoft. Microsoft, Copilot, SharePoint and Copilot Studio are trademarks of the Microsoft group of companies.', font: F, size: 16, color: '7A7F8C' })], { spacing: { before: 360 } }),
];

const doc = new Document({
  creator: 'Paras Dodhia', title: 'Copilot Hub set-up guide',
  styles: {
    default: { document: { run: { font: F, size: 22 } } },
    paragraphStyles: [
      { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: F, size: 48, bold: true, color: '17191F' }, paragraph: { spacing: { before: 0, after: 120 }, keepNext: true } },
      { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: F, size: 30, bold: true, color: 'C85A12' }, paragraph: { spacing: { before: 320, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: F, size: 26, bold: true }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } },
    ],
  },
  numbering: { config: refs },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: 'Copilot Hub set-up guide · page ', font: F, size: 16, color: '7A7F8C' }), new TextRun({ children: [PageNumber.CURRENT], font: F, size: 16, color: '7A7F8C' })] })] }) },
    children: kids,
  }],
});
Packer.toBuffer(doc).then(buf => { fs.writeFileSync('/home/claude/copilot-hub/Copilot Hub Setup Guide.docx', buf); console.log('ok', buf.length); });
