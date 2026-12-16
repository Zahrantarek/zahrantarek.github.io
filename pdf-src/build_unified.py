#!/usr/bin/env python3
"""Rebuild portfolio PDF matching the redesigned website identity/wording.

Source of truth: ../src/content.json (corrected local site wording).
Output: unified.html next to this script; render with WeasyPrint.
Local preview only — does not publish anything.
"""
import html, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'pdf-src'
c = json.loads((ROOT / 'src/content.json').read_text())
P = {p['slug']: p for p in c['projects']}
D = {d['id']: d for d in c['drawings']}
prof = c['profile']

def esc(s): return html.escape(str(s), quote=False)

CSS = """
@font-face{font-family:'Sora';src:url('fonts/sora-latin-600-normal.woff2');font-weight:600}
@font-face{font-family:'Sora';src:url('fonts/sora-latin-700-normal.woff2');font-weight:700}
@font-face{font-family:'Inter';src:url('fonts/inter-latin-400-normal.woff2');font-weight:400}
@font-face{font-family:'Inter';src:url('fonts/inter-latin-500-normal.woff2');font-weight:500}
@font-face{font-family:'Inter';src:url('fonts/inter-latin-600-normal.woff2');font-weight:600}
@font-face{font-family:'IBM Plex Mono';src:url('fonts/ibm-plex-mono-latin-400-normal.woff2');font-weight:400}
@font-face{font-family:'IBM Plex Mono';src:url('fonts/ibm-plex-mono-latin-500-normal.woff2');font-weight:500}
@font-face{font-family:'IBM Plex Mono';src:url('fonts/ibm-plex-mono-latin-600-normal.woff2');font-weight:600}
@page{size:A4 landscape;margin:0}
*{box-sizing:border-box}
body{margin:0;font-family:'Inter',sans-serif;color:#0B1B2F;background:#F3F7FA;font-size:10.5pt;line-height:1.55}
.page{position:relative;width:297mm;height:210mm;overflow:hidden;padding:13mm 15mm 17mm;page-break-after:always;background:#F3F7FA}
.page:last-child{page-break-after:auto}
.navy{background:#F3F7FA;color:#0B1B2F}
h1,h2,h3{font-family:'Sora',sans-serif;font-weight:700;letter-spacing:-.02em;margin:0}
h2{font-size:30pt;line-height:1.12}
h3{font-size:13pt;line-height:1.3}
.eyebrow{font-family:'IBM Plex Mono',monospace;font-size:8pt;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:#006CB4;margin:0 0 4mm}
.lead{color:#324152;font-size:11.5pt;line-height:1.65}
.footer{position:absolute;left:15mm;right:15mm;bottom:7.5mm;display:flex;justify-content:space-between;border-top:1px solid #CBD6E0;padding-top:2.6mm;font-family:'IBM Plex Mono',monospace;font-size:7.5pt;letter-spacing:.12em;text-transform:uppercase;color:#5A6B7C}
a{color:inherit;text-decoration:none}
.chips{display:flex;flex-wrap:wrap;gap:2mm}
.chip{font-family:'IBM Plex Mono',monospace;font-size:7.5pt;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#324152;background:#E6EEF5;border:1px solid #CBD6E0;border-radius:2mm;padding:1.6mm 3mm}
.card{background:#FCFEFF;border:1px solid #CBD6E0;border-radius:4mm;padding:6mm}
.card h3.label,.label{font-family:'IBM Plex Mono',monospace;font-size:8pt;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#006CB4;margin:0 0 3.5mm}
ul.tick{list-style:none;margin:0;padding:0}
ul.tick li{font-size:9.5pt;line-height:1.5;color:#324152;padding-left:5.5mm;position:relative;margin-bottom:2.4mm}
ul.tick li:before{content:'—';position:absolute;left:0;color:#0059A7;font-weight:700}
.fig{background:#FCFCF9;border:1px solid #CBD6E0;border-radius:4mm;padding:3mm;margin:0}
.fig img{width:100%;object-fit:contain;display:block;background:#fff;border-radius:2.5mm}
.fig figcaption{font-size:8pt;line-height:1.5;color:#324152;padding:2.8mm 1mm 0}
.fig figcaption b{font-family:'Sora',sans-serif;font-weight:600;color:#0B1B2F}
.grid{display:grid;gap:5mm}
.note{background:#FCFEFF;border:1px solid #CBD6E0;border-radius:4mm;padding:5mm}
.note h3{font-family:'IBM Plex Mono',monospace;font-size:7.5pt;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#006CB4;margin:0 0 2.5mm}
.note p{font-size:9.5pt;line-height:1.55;color:#324152;margin:0}
.data-table{width:100%;border-collapse:separate;border-spacing:0;background:#FCFEFF;border:1px solid #CBD6E0;border-radius:4mm;overflow:hidden;font-size:9.5pt}
.data-table th{background:#09182F;color:#fff;font-family:'IBM Plex Mono',monospace;font-size:7.5pt;letter-spacing:.14em;text-transform:uppercase;text-align:left;padding:3mm 4mm}
.data-table td{padding:2.7mm 4mm;border-top:1px solid #E1E9F1;color:#324152}
.data-table tr:nth-child(even) td{background:#E6EEF5}
.proj-sub{font-family:'IBM Plex Mono',monospace;font-size:9pt;font-weight:500;letter-spacing:.14em;text-transform:uppercase;color:#5A6B7C;margin:3mm 0 0}
.cat-tag{display:inline-block;font-family:'IBM Plex Mono',monospace;font-size:7.5pt;font-weight:600;letter-spacing:.14em;text-transform:uppercase;background:#E6EEF5;border:1px solid #CBD6E0;border-radius:99mm;padding:1.4mm 3.4mm;color:#0B1B2F}
.metric-num{font-family:'IBM Plex Mono',monospace;font-size:30pt;font-weight:600;color:#0059A7;line-height:1}
.metric-lab{font-size:9.5pt;color:#324152;margin-top:2mm}
"""

pages = []  # (label, body, navy?)
starts = {}

def add(label, body, navy=False):
    pages.append((label, body, navy))
    return len(pages)  # 1-based page number

def fig(img, title, desc, h):
    return (f'<figure class="fig"><img src="assets/{img}.jpg" style="height:{h}mm">'
            f'<figcaption><b>{esc(title)}.</b> {esc(desc)}</figcaption></figure>')

def dfig(did, h):
    d = D[did]
    return fig(did, d['title'], d['description'], h)

def notes(items, cols=None):
    cols = cols or len(items)
    inner = ''.join(f'<div class="note"><h3>{esc(t)}</h3><p>{esc(x)}</p></div>' for t, x in items)
    return f'<div class="grid" style="grid-template-columns:repeat({cols},1fr);margin-top:5mm">{inner}</div>'

def tick(items):
    return '<ul class="tick">' + ''.join(f'<li>{esc(x)}</li>' for x in items) + '</ul>'

def chips(items):
    return '<div class="chips">' + ''.join(f'<span class="chip">{esc(x)}</span>' for x in items) + '</div>'

def proj_header(slug, num):
    p = P[slug]
    return (f'<p class="eyebrow">Project {num:02d} &nbsp;·&nbsp; {esc(p["category"])}</p>'
            f'<h2 style="font-family:\'Sora\';font-weight:600;font-size:27pt">{esc(p["title"])}</h2>'
            f'<p class="proj-sub">{esc(p["buildingType"])}</p>')

def opener(slug, num, cover_h=78):
    p = P[slug]
    starts[slug] = len(pages) + 1
    body = proj_header(slug, num) + f'<p class="lead" style="margin:4mm 0 0;max-width:235mm">{esc(p["summary"])}</p>'
    body += '<div class="grid" style="grid-template-columns:1fr 1.25fr 1.35fr;margin-top:6mm">'
    body += f'<div class="card"><h3 class="label">{esc(c["projectPage"]["scopeOfWorkLabel"])}</h3>{tick(p["scopeItems"])}</div>'
    body += f'<div class="card"><h3 class="label">{esc(c["projectPage"]["responsibilitiesLabel"])}</h3>{tick(p["responsibilities"])}</div>'
    body += '<div>' + dfig(p['cover'], cover_h)
    body += f'<h3 class="label" style="margin-top:5mm">{esc(c["projectPage"]["softwareLabel"])}</h3>{chips(p["software"])}</div></div>'
    add(p['title'], body)

# ---------- 1 Cover ----------
hero_chips = chips(c['home']['marquee'][:6])
add('Portfolio', f'''
<div class="grid" style="grid-template-columns:1.12fr 0.95fr;gap:10mm;align-items:center;height:158mm">
 <div>
  <p class="eyebrow">{esc(c['home']['eyebrow'])} · {esc(prof['location'])}</p>
  <div style="display:flex;gap:7mm;align-items:center">
   <img src="assets/zahran-tarek.jpg" style="width:34mm;height:42.5mm;object-fit:cover;object-position:top;border-radius:4mm;border:1px solid #CBD6E0">
   <div>
    <h1 style="font-size:37pt;line-height:1.02;white-space:nowrap">{esc(prof['name'])}</h1>
    <p style="font-family:'Sora';font-weight:700;font-size:17pt;color:#006CB4;white-space:nowrap;margin:4mm 0 0">{esc(prof['title'])}</p>
    <p style="font-family:'IBM Plex Mono';font-size:9pt;letter-spacing:.18em;text-transform:uppercase;color:#5A6B7C;margin:3mm 0 0">{esc(prof['subtitle'])}</p>
   </div>
  </div>
  <p class="lead" style="margin:8mm 0 0;max-width:128mm">{esc(prof['intro'])}</p>
  <div style="margin-top:8mm">{hero_chips}</div>
 </div>
 <div>
  <figure class="fig" style="background:#FCFCF9"><img src="assets/hero-mep-model.jpg" style="height:104mm">
  <figcaption><b>{esc(c['home']['heroCaption'])}</b></figcaption></figure>
 </div>
</div>
<div style="display:flex;gap:10mm;border-top:1px solid #CBD6E0;padding-top:4mm;font-size:9.5pt;color:#324152">
 <span><a href="{esc(prof['emailHref'])}">{esc(prof['email'])}</a></span>
 <span>{esc(prof['phone'])}</span>
 <span><a href="{esc(prof['linkedin'])}">linkedin.com/in/zahrantarek</a></span>
 <span><a href="https://zahrantarek.github.io/">zahrantarek.github.io</a></span>
</div>''', navy=True)

# ---------- 2 About ----------
a = c['about']
metrics = ''.join(
    f'<div><div class="metric-num">{v}</div><div class="metric-lab">{esc(l)}</div></div>'
    for v, l in [(c['home']['experienceValue'], c['home']['experienceLabel']),
                 ('8', c['home']['metrics'][0]['label']),
                 ('4', c['home']['metrics'][1]['label'])])
add('About', f'''
<p class="eyebrow">{esc(a['eyebrow'])}</p>
<h2 style="max-width:200mm">{esc(a['heading'])}</h2>
<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:7mm">
 <div>
  {''.join(f'<p class="lead" style="margin:0 0 4mm">{esc(x)}</p>' for x in a['paragraphs'])}
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6mm;border-top:1px solid #CBD6E0;border-bottom:1px solid #CBD6E0;padding:6mm 0;margin-top:4mm">{metrics}</div>
  <h3 class="label" style="margin-top:7mm">{esc(a['educationHeading'])}</h3>
  <p style="font-size:11pt;margin:0">{esc(prof['education'])}</p>
 </div>
 <div>
  <img src="assets/zahran-tarek.jpg" style="width:62mm;height:77.5mm;object-fit:cover;object-position:top;border-radius:4mm;border:1px solid #CBD6E0">
  <div class="note" style="margin-top:5mm"><h3>{esc(a['noteHeading'])}</h3><p>{esc(a['noteText'])}</p></div>
 </div>
</div>''')

# ---------- 3 Contents (body filled later) ----------
contents_idx = len(pages)
add('Projects', 'CONTENTS_PLACEHOLDER')

# ---------- 4 VDC ----------
v = c['vdc']
vdc_cards = ''.join(
    f'<div style="background:#FCFEFF;border:1px solid #CBD6E0;border-radius:4mm;padding:6mm"><div style="font-family:\'IBM Plex Mono\';font-size:10pt;font-weight:600;color:#0059A7">{i+1:02d}</div>'
    f'<h3 style="margin:3.5mm 0 2.5mm">{esc(x["title"])}</h3>'
    f'<p style="color:#324152;font-size:9.5pt;line-height:1.6;margin:0">{esc(x["text"])}</p></div>'
    for i, x in enumerate(v['items']))
add('Virtual Design & Construction', f'''
<p class="eyebrow">{esc(v['eyebrow'])}</p>
<h2 style="max-width:190mm">{esc(v['heading'])}</h2>
<p class="lead" style="margin:5mm 0 0;max-width:190mm">{esc(v['text'])}</p>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5mm;margin-top:9mm">{vdc_cards}</div>''', navy=True)

# ---------- 5 Experience + BIM Development ----------
e = c['experience']; b = c['bimDevelopment']
exp_rows = ''.join(
    f'<div style="display:grid;grid-template-columns:42mm 1fr;gap:8mm;padding:4.5mm 0;border-bottom:1px solid #CBD6E0">'
    f'<p style="font-family:\'IBM Plex Mono\';font-size:8.5pt;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#006CB4;margin:1mm 0 0">{esc(x["period"])}</p>'
    f'<div><h3>{esc(x["role"])} <span style="color:#5A6B7C">· {esc(x["company"])}</span></h3>'
    f'<p style="color:#324152;font-size:10pt;line-height:1.6;margin:1.5mm 0 0">{esc(x["text"])}</p></div></div>'
    for x in e['items'])
bim_cards = ''.join(
    f'<div class="card"><h3>{esc(x["title"])}</h3><p style="color:#324152;font-size:9.5pt;line-height:1.6;margin:2.5mm 0 0">{esc(x["text"])}</p></div>'
    for x in b['items'])
add('Experience', f'''
<p class="eyebrow">{esc(e['eyebrow'])}</p>
<h2 style="font-size:26pt">{esc(e['heading'])}</h2>
<div style="border-top:1px solid #CBD6E0;margin-top:6mm">{exp_rows}</div>
<p class="eyebrow" style="margin-top:9mm">{esc(b['eyebrow'])}</p>
<div style="display:flex;gap:10mm;align-items:baseline">
 <h2 style="font-size:22pt;flex:none">{esc(b['heading'])}</h2>
 <p class="lead" style="margin:0">{esc(b['text'])}</p>
</div>
<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:6mm">{bim_cards}</div>''')

# ---------- 6 Core capabilities + How I work ----------
h = c['home']
cap_groups = ''
for heading, items in [(h['bimColumnHeading'], c['skillsPage']['bim'][:4]),
                       (h['designColumnHeading'], c['skillsPage']['design'][:4])]:
    cap_groups += f'<div class="card"><h3 class="label">{esc(heading)}</h3>{tick(items)}</div>'
focus = ''.join(
    f'<div class="card"><div style="font-family:\'IBM Plex Mono\';font-size:10pt;font-weight:600;color:#0059A7">0{i+1}</div>'
    f'<h3 style="margin:3mm 0 2.5mm">{esc(x["title"])}</h3>'
    f'<p style="color:#324152;font-size:9.5pt;line-height:1.6;margin:0">{esc(x["description"])}</p></div>'
    for i, x in enumerate(a['focusAreas']))
add('Core capabilities', f'''
<p class="eyebrow">{esc(h['capabilitiesEyebrow'])}</p>
<h2 style="font-size:26pt">{esc(h['capabilitiesHeading'])}</h2>
<p class="lead" style="margin:4mm 0 0;max-width:230mm">{esc(h['capabilitiesText'])}</p>
<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:7mm">{cap_groups}</div>
<p class="eyebrow" style="margin-top:10mm">{esc(h['workflowEyebrow'])}</p>
<div style="display:flex;gap:10mm;align-items:baseline">
 <h2 style="font-size:22pt;flex:none">{esc(h['workflowHeading'])}</h2>
 <p class="lead" style="margin:0">{esc(h['workflowText'])}</p>
</div>
<div class="grid" style="grid-template-columns:repeat(3,1fr);margin-top:6mm">{focus}</div>''')

# ---------- Projects ----------
# Rovan Pharma opener + evidence
opener('pharmaceutical-facility', 1, cover_h=72)
add('Rovan Pharma', proj_header('pharmaceutical-facility', 1) +
    '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:6mm">' +
    dfig('pharma-rooftop-ahu-section', 96) +
    fig('old-ahu-roof-plan', 'Roof plan', 'Duct sizes, airflows and base setting-out.', 96) + '</div>' +
    notes([('Insulation', 'Fiberglass insulation with aluminum cladding and internal lining at plenum boxes.'),
           ('Supports', 'Steel duct supports; concrete and steel AHU bases.'),
           ('Installation data', 'Plenum box sizes, damper sizes and access door positions.')]))
valve_rows = ''.join(f'<tr><td>{x}</td></tr>' for x in
    ['Gate valve', 'Balancing valve', 'Two-way valve', 'Flexible connection',
     'Strainer', 'Drain valve', 'Thermometer', 'Pressure gauge'])
add('Rovan Pharma', proj_header('pharmaceutical-facility', 1) +
    '<div class="grid" style="grid-template-columns:1.25fr 1.25fr 0.8fr;margin-top:6mm">' +
    fig('old-ahu-threaded', 'Threaded connection detail', 'Two-way, balancing, gate and bypass valves.', 54) +
    fig('old-ahu-welded', 'Welded connection detail', 'Valve train, pipe sizes and accessories at the AHU connection.', 54) +
    f'<div><table class="data-table"><tr><th>Valve set per AHU</th></tr>{valve_rows}</table></div></div>' +
    '<div class="grid" style="grid-template-columns:1.4fr 1fr;margin-top:5mm">' +
    dfig('pharma-chw-duct-combined-support', 34) +
    notes([('What the details resolve', 'Valve order, support positions and service connections that a plan view cannot show, with a repeatable arrangement per unit.')], 1) + '</div>')
add('Rovan Pharma', proj_header('pharmaceutical-facility', 1) +
    '<div class="grid" style="grid-template-columns:1.65fr 1fr;margin-top:6mm">' +
    dfig('pharma-vertical-duct-risers', 118) +
    dfig('pharma-lab-exhaust-fan-isometric', 118) + '</div>')
add('Rovan Pharma', proj_header('pharmaceutical-facility', 1) +
    '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:6mm">' +
    dfig('pharma-room-pressure-cascade', 94) +
    fig('old-airflow-diagram', 'Airflow diagram, AHU-F.F-01', 'Fresh-air unit, dehumidifier, AHU, rooms and exhaust.', 94) + '</div>' +
    notes([('Supply from air changes', 'Room supply air derived from the required air-change rate and room volume.'),
           ('Leakage from pressure difference', 'Door leakage derived from the leakage area and the room pressure difference.'),
           ('Airflow closure', 'Supply, return, outdoor, exhaust and transfer airflows balanced for the air handling unit.')]))
add('Rovan Pharma', proj_header('pharmaceutical-facility', 1) +
    '<div class="grid" style="grid-template-columns:0.85fr 1.15fr 1.3fr;margin-top:6mm">' +
    dfig('pharma-stair-core-model', 88) +
    dfig('pharma-stair-fan-duct-isometric', 88) +
    dfig('pharma-stair-pressurization-esp', 88) + '</div>' +
    notes([('Method', 'Pressurization airflow calculated for closed-door leakage and open-door conditions.'),
           ('External static pressure', 'Duct-system pressure losses calculated to select the pressurization fans.')], 2))

# Kitchen
opener('commercial-kitchen', 2, cover_h=72)
add('Commercial Kitchen', proj_header('commercial-kitchen', 2) +
    '<div class="grid" style="grid-template-columns:0.85fr 0.85fr 1.5fr;margin-top:6mm">' +
    fig('old-kitchen-main', 'Main level kitchen ventilation layout', D['kitchen-main-level-ventilation']['description'], 100) +
    fig('old-kitchen-mezzanine', 'Mezzanine duct layout', 'Transfers and risers at mezzanine level.', 100) +
    fig('old-kitchen-enlarged', 'Enlarged supply and exhaust arrangement', 'Paired supply manifolds with drop outlets, exhaust risers, sizes and levels.', 100) + '</div>')

# Fire pump
opener('fire-pump-room', 3, cover_h=72)
add('Fire Pump Room', proj_header('fire-pump-room', 3) +
    '<div class="grid" style="grid-template-columns:1fr 1.25fr 1fr;margin-top:6mm">' +
    dfig('fire-pump-room-layout', 66) +
    fig('old-pump-connection', 'Electric pump connection', 'Suction to discharge connection detail.', 66) +
    dfig('fire-pump-room-elevation', 66) + '</div>' +
    notes([('Equipment', 'Electric pump, diesel pump with fuel tank, jockey pump.'),
           ('Pipework', 'Suction and discharge headers, relief and test line, and sensing lines.'),
           ('Valves', 'OS&Y gate valves, check valves, flexible connections and zone control valve.')]))

# FM-200 (opener + evidence one page)
starts['fm200-room'] = len(pages) + 1
p = P['fm200-room']
add(p['title'], proj_header('fm200-room', 4) +
    f'<p class="lead" style="margin:4mm 0 0;max-width:235mm">{esc(p["summary"])}</p>' +
    '<div class="grid" style="grid-template-columns:1.55fr 1fr;margin-top:6mm">' +
    dfig('fm200-room-overview', 78) +
    '<div>' +
    f'<div class="card"><h3 class="label">{esc(c["projectPage"]["scopeOfWorkLabel"])}</h3>{tick(p["scopeItems"])}</div>' +
    f'<div class="card" style="margin-top:5mm"><h3 class="label">{esc(c["projectPage"]["responsibilitiesLabel"])}</h3>{tick(p["responsibilities"])}'
    f'<h3 class="label" style="margin-top:5mm">{esc(c["projectPage"]["softwareLabel"])}</h3>{chips(p["software"])}</div>' +
    '</div></div>')

# Quantity Take-Off (one page)
starts['quantity-take-off'] = len(pages) + 1
p = P['quantity-take-off']
qto_rows = ''.join(f'<tr><td>{x}</td></tr>' for x in
    ['Pipework, including waste allowance', 'Catch basins', 'Slot drains', 'Sump pumps', 'Cistern tank'])
add(p['title'], proj_header('quantity-take-off', 5) +
    f'<p class="lead" style="margin:4mm 0 0;max-width:235mm">{esc(p["summary"])}</p>' +
    '<div class="grid" style="grid-template-columns:1.5fr 1fr;margin-top:6mm">' +
    ('<div style="border:1px dashed #006CB4;border-radius:4mm;background:#E6EEF5;min-height:82mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5mm;text-align:center;padding:8mm">'
     '<div style="width:17mm;height:17mm;border:1px solid #006CB4;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:\'IBM Plex Mono\';font-size:11pt;font-weight:600;color:#0059A7">NDA</div>'
     f'<p class="eyebrow" style="margin:0">{esc(c["projectPage"]["ndaLabel"])}</p>'
     f'<p style="font-family:\'Sora\';font-weight:600;font-size:15pt;margin:0;max-width:110mm">{esc(c["projectPage"]["drawingsOnlyNdaNote"])}</p></div>') +
    '<div>' +
    f'<div class="card"><h3 class="label">{esc(c["projectPage"]["scopeOfWorkLabel"])}</h3>{tick(p["scopeItems"])}</div>' +
    f'<div class="card" style="margin-top:5mm"><h3 class="label">{esc(c["projectPage"]["responsibilitiesLabel"])}</h3>{tick(p["responsibilities"])}'
    f'<h3 class="label" style="margin-top:5mm">{esc(c["projectPage"]["softwareLabel"])}</h3>{chips(p["software"])}</div>' +
    '</div></div>')

# Azizi opener + sheets
starts['azizi-project'] = len(pages) + 1
p = P['azizi-project']
azizi_rows = ''.join(f'<tr><td>{x}</td></tr>' for x in
    ['Straight duct', 'Reducers', 'Elbows', 'Take-offs', 'End caps'])
add(p['title'], proj_header('azizi-project', 6) +
    f'<p class="lead" style="margin:4mm 0 0;max-width:235mm">{esc(p["summary"])}</p>' +
    '<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:6mm">' +
    fig('office-composite-duct-plan', D['office-composite-duct-plan']['title'],
        D['office-composite-duct-plan']['description'] + ' Take-off basis: composite duct plan (drawing by others). Method: itemized by fresh air / exhaust duct; sheet area and thickness converted to weight, including corners and clamps on straight duct and fittings.', 70) +
    '<div>' +
    f'<div class="card"><h3 class="label">{esc(c["projectPage"]["scopeOfWorkLabel"])}</h3>{tick(p["scopeItems"])}</div>' +
    f'<div class="card" style="margin-top:5mm"><h3 class="label">{esc(c["projectPage"]["responsibilitiesLabel"])}</h3>{tick(p["responsibilities"])}'
    f'<h3 class="label" style="margin-top:5mm">{esc(c["projectPage"]["softwareLabel"])}</h3>{chips(p["software"])}</div>' +
    '</div></div>')
add('Azizi Project', proj_header('azizi-project', 6) +
    '<div class="grid" style="grid-template-columns:1fr;margin-top:6mm">' +
    dfig('duct-weight-summary', 44) +
    dfig('duct-weight-straight-duct-1', 66) + '</div>')
add('Azizi Project', proj_header('azizi-project', 6) +
    '<div class="grid" style="grid-template-columns:1fr 1fr;margin-top:6mm">' +
    dfig('duct-weight-reducer', 56) + dfig('duct-weight-take-off', 56) +
    dfig('duct-weight-elbow-90', 56) + dfig('duct-weight-end-cap', 56) + '</div>')

# NDA text pages
def nda(slug, num):
    starts[slug] = len(pages) + 1
    p = P[slug]
    add(p['title'], proj_header(slug, num) +
        f'<p class="lead" style="margin:4mm 0 0;max-width:220mm">{esc(p["summary"])}</p>' +
        f'''<div style="border:1px dashed #006CB4;border-radius:4mm;background:#E6EEF5;padding:7mm 8mm;margin-top:7mm;display:flex;gap:7mm;align-items:center">
         <div style="flex:none;width:17mm;height:17mm;border:1px solid #006CB4;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'IBM Plex Mono';font-size:11pt;font-weight:600;color:#0059A7">NDA</div>
         <div><p class="eyebrow" style="margin:0 0 2mm">{esc(c['projectPage']['ndaLabel'])}</p>
         <p style="font-family:'Sora';font-weight:600;font-size:15pt;margin:0">{esc(c['projectPage']['ndaNote'])}</p></div></div>''' +
        '<div class="grid" style="grid-template-columns:1fr 1.35fr 0.8fr;margin-top:7mm">' +
        f'<div class="card" style="min-height:72mm"><h3 class="label">{esc(c["projectPage"]["scopeOfWorkLabel"])}</h3>{tick(p["scopeItems"])}</div>' +
        f'<div class="card" style="min-height:72mm"><h3 class="label">{esc(c["projectPage"]["responsibilitiesLabel"])}</h3>{tick(p["responsibilities"])}</div>' +
        f'<div class="card" style="min-height:72mm"><h3 class="label">{esc(c["projectPage"]["softwareLabel"])}</h3>{chips(p["software"])}</div>' +
        '</div>')
nda('residential-plumbing', 7)
nda('apartment-hvac-duct-set', 8)

# ---------- Closing: Skills + Contact ----------
ct = c['contactPage']; sk = c['skillsPage']
add('Skills & Contact', f'''
<p class="eyebrow">{esc(sk['eyebrow'])} &amp; {esc(ct['eyebrow'])}</p>
<h2 style="font-size:34pt">{esc(ct['ctaHeading'])}</h2>
<p class="lead" style="margin:4mm 0 0">{esc(ct['ctaText'])}</p>
<p style="color:#324152;font-size:10.5pt;margin:3mm 0 0">{esc(sk['intro'])}</p>
<div class="grid" style="grid-template-columns:1fr 1.2fr;margin-top:9mm">
 <div><h3 class="label">{esc(sk['bimHeading'])}</h3>{chips(sk['bim'])}</div>
 <div><h3 class="label">{esc(sk['designHeading'])}</h3>
 <ul class="tick">{''.join(f'<li>{esc(x)}</li>' for x in sk['design'])}</ul></div>
</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6mm;border-top:1px solid #CBD6E0;padding-top:6mm;margin-top:10mm">
 <div><p class="eyebrow" style="margin:0 0 2mm">{esc(ct['emailLabel'])}</p><a href="{esc(prof['emailHref'])}">{esc(prof['email'])}</a></div>
 <div><p class="eyebrow" style="margin:0 0 2mm">{esc(ct['phoneLabel'])}</p>{esc(prof['phone'])}</div>
 <div><p class="eyebrow" style="margin:0 0 2mm">{esc(ct['linkedinLabel'])}</p><a href="{esc(prof['linkedin'])}">linkedin.com/in/zahrantarek</a></div>
 <div><p class="eyebrow" style="margin:0 0 2mm">{esc(ct['locationLabel'])}</p>{esc(prof['location'])} · <a href="https://zahrantarek.github.io/">zahrantarek.github.io</a></div>
</div>
<p style="color:#5A6B7C;font-size:9.5pt;margin-top:8mm">{esc(c['footer']['note'])}</p>''', navy=True)

# ---------- Contents body now that starts are known ----------
order = [p['slug'] for p in c['projects']]
ranges = {}
for i, slug in enumerate(order):
    end = (starts[order[i + 1]] - 1) if i + 1 < len(order) else len(pages) - 1
    ranges[slug] = (starts[slug], end)
rows = ''
for i, slug in enumerate(order):
    p = P[slug]; s, en = ranges[slug]
    pg = f'{s:02d}' if s == en else f'{s:02d}–{en:02d}'
    nda_note = f'<div style="font-size:8.5pt;color:#5A6B7C;margin-top:1mm">{esc(c["projectPage"]["ndaNote"])}</div>' if p['drawingsWithheld'] else ''
    rows += f'''<div style="display:grid;grid-template-columns:14mm 1fr auto auto;gap:6mm;align-items:center;padding:2.3mm 0;border-bottom:1px solid #CBD6E0">
     <span style="font-family:'IBM Plex Mono';font-size:10pt;font-weight:600;color:#0059A7">{i+1:02d}</span>
     <div><div style="font-family:'Sora';font-weight:600;font-size:12.5pt">{esc(p['title'])}</div>
     <div style="font-size:9pt;color:#5A6B7C">{esc(p['buildingType'])}</div>{nda_note}</div>
     <span class="cat-tag">{esc(p['category'])}</span>
     <span style="font-family:'IBM Plex Mono';font-size:9.5pt;color:#324152">{pg}</span></div>'''
pp = c['projectsPage']
contents_body = f'''
<p class="eyebrow">{esc(pp['eyebrow'])}</p>
<h2>{esc(pp['heading'])}</h2>
<p class="lead" style="margin:4mm 0 0;max-width:220mm">{esc(pp['intro'])}</p>
<div style="border-top:1px solid #CBD6E0;margin-top:7mm">{rows}</div>'''
pages[contents_idx] = (pages[contents_idx][0], contents_body, False)

total = len(pages)
html_pages = []
for i, (label, body, navy) in enumerate(pages, 1):
    cls = 'page navy' if navy else 'page'
    footer = (f'<div class="footer"><span>{esc(c["footer"]["line1"])}</span>'
              f'<span>{esc(label)}</span><span>{i:02d} / {total:02d}</span></div>')
    html_pages.append(f'<section class="{cls}">{body}{footer}</section>')

out = f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<title>{esc(c['pages']['home']['title'])}</title>
<meta name="description" content="{esc(c['pages']['home']['description'])}">
<style>{CSS}</style></head><body>{''.join(html_pages)}</body></html>'''
(SRC / 'unified.html').write_text(out)
print('pages', total, 'starts', starts, 'ranges', ranges)
