"""Builds index.html from _nav.html, _body.html and _foot.html. Run: python3 _build.py"""
FAV="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23111318'/%3E%3Cpath d='M9 22l5-5 4 4 6-8' stroke='%233DDC84' stroke-width='3' fill='none' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='24' cy='13' r='3' fill='%23FF7A1A'/%3E%3C/svg%3E"
nav=open('_nav.html').read(); foot=open('_foot.html').read(); body=open('_body.html').read()
foot=foot.replace('<a href="https://priceitkit.com/about/">About</a>','<a href="https://priceitkit.com/">Price It Kit</a> · <a href="https://priceitkit.com/about/">About</a>').replace('https://github.com/mindlabco/priceitkit','https://github.com/mindlabco/copilot-hub')
t="Agent Concierge: stop asking which Copilot agent to use"
d="Agent Concierge is a free Copilot Studio agent that points people to the right Copilot agent. Instructions, break-it tests, price and a no-code SharePoint menu."
CSP=("default-src 'self'; script-src 'self' https://www.clarity.ms https://*.clarity.ms; "
     "style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; "
     "connect-src 'self' https://blog.dodhia.co https://priceitkit.com https://*.clarity.ms; "
     "frame-src https://www.youtube-nocookie.com; object-src 'none'; base-uri 'self'; form-action 'self' https://blog.dodhia.co; upgrade-insecure-requests")
page=f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta http-equiv="Permissions-Policy" content="camera=(), microphone=(), geolocation=()">
<title>{t}</title>
<meta name="description" content="{d}">
<meta property="og:title" content="Agent Concierge: one Copilot agent that finds the others">
<meta property="og:description" content="A free Copilot Studio build that points people to the right agent. Built, broken and priced in public, with a no-code SharePoint menu as a bonus.">
<meta property="og:image" content="https://hub.priceitkit.com/og.png">
<meta property="og:url" content="https://hub.priceitkit.com/">
<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="https://hub.priceitkit.com/">
<link rel="icon" href="{FAV}">
<meta name="theme-color" content="#111318">
<link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/fonts/inter.css">
<link rel="stylesheet" href="/tool.css">
<link rel="stylesheet" href="/nav.css">
<link rel="stylesheet" href="/hub.css">
<script src="/share.js"></script>
<script src="/site.js" defer></script>
<script type="application/ld+json">{{"@context":"https://schema.org","@type":"WebApplication","name":"Copilot Hub","url":"https://hub.priceitkit.com/","applicationCategory":"BusinessApplication","offers":{{"@type":"Offer","price":"0"}},"author":{{"@type":"Person","name":"Paras Dodhia"}}}}</script>
</head>
<body>
{nav}
<main>
{body}
</main>
{foot}
<script src="/hub.js" defer></script>
</body>
</html>
'''
open('index.html','w').write(page); print('built',len(page))
