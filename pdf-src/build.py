#!/usr/bin/env python3
"""Build the unified 26-page portfolio PDF HTML from the approved sample design."""
import json, html, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'pdf-src'
content = json.loads((ROOT / 'src/content.json').read_text())
projects = {p['slug']: p for p in content['projects']}
sample = (SRC / 'sample.html').read_text()
head, rest = sample.split('<body>', 1)
sections = rest.split('<section class="page ')
# sections[1]=cover, [2]=profile, [3]=contents, [4]=rovan
def sec(i): return ('<section class="page ' + sections[i].split('</section>')[0] + '</section>').replace('/ 22','/ 26').replace('18–21','18–25').replace('<span>zahrantarek.github.io</span>','<span><a href="https://zahrantarek.github.io/">zahrantarek.github.io</a></span>').replace('<span>Zahrantarek91@gmail.com</span>','<span><a href="mailto:Zahrantarek91@gmail.com">Zahrantarek91@gmail.com</a></span>')
extra_css = """a{color:inherit;text-decoration:none}

.evidence-grid{display:grid;gap:5mm;margin-top:6mm}
.fig{background:#FBFAF7;border:1px solid #B3C7D6;border-radius:5mm;padding:3mm;margin:0}
.fig img{width:100%;object-fit:contain;display:block;background:#fff;border-radius:3.5mm}
.fig figcaption{font-family:'IBM Plex Mono',monospace;font-size:7.5pt;line-height:1.5;color:#3D4F5F;padding:3mm 1mm 0}
.fig figcaption b{color:#051522}
.note-row{display:grid;gap:4mm;margin-top:5mm}
.note{background:#fff;border:1px solid #B3C7D6;border-radius:5mm;padding:4.5mm}
.note h3{font-family:'IBM Plex Mono',monospace;font-size:7.5pt;letter-spacing:.2em;text-transform:uppercase;color:#D75A21;margin:0 0 2.5mm}
.note p{font-size:9.5pt;line-height:1.5;color:#3D4F5F;margin:0}
.metric-row{display:grid;gap:4mm;margin-top:5mm}
.metric-card{border-top:2px solid #F3813F;padding-top:2.5mm}
.metric-card strong{display:block;font-family:'IBM Plex Mono',monospace;font-size:19pt;white-space:nowrap}
.metric-card span{font-size:8pt;color:#3D4F5F;line-height:1.4;display:block}
.data-table{width:100%;border-collapse:separate;border-spacing:0;background:#fff;border:1px solid #B3C7D6;border-radius:4mm;overflow:hidden;font-size:9pt}
.data-table th{background:#051522;color:#fff;font-family:'IBM Plex Mono',monospace;font-size:7pt;letter-spacing:.14em;text-transform:uppercase;text-align:left;padding:2.8mm 3.5mm}
.data-table td{padding:2.6mm 3.5mm;border-top:1px solid #d7e4ee}
.data-table tr:nth-child(even) td{background:#ECF5FB}
.data-table .num{text-align:right;font-family:'IBM Plex Mono',monospace}
.scope-wide{background:#051522;color:#EFF4F8;border-radius:5mm;padding:4.5mm 5mm;margin-top:5mm}
.scope-wide h3{font-family:'IBM Plex Mono',monospace;font-size:8pt;letter-spacing:.22em;text-transform:uppercase;color:#1AD1D1;margin:0 0 3mm}
.scope-wide ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,1fr);gap:2mm 6mm}
.scope-wide li{font-size:9pt;line-height:1.4;padding-left:5mm;position:relative;color:#dbe7ef}
.scope-wide li:before{content:'—';position:absolute;left:0;color:#F3813F;font-weight:700}

.fig{background:#0A1620;border-color:#233544}
.fig figcaption{color:#9DADB9}.fig figcaption b{color:#EFF4F8}
.note{background:#0A1620;border-color:#233544}
.note h3{color:#F3813F}.note p{color:#9DADB9}
.metric-card strong{color:#EFF4F8}.metric-card span{color:#9DADB9}
.data-table{background:#0A1620;border-color:#233544;color:#EFF4F8}
.data-table th{background:#07141E}
.data-table td{border-top-color:#233544}
.data-table tr:nth-child(even) td{background:#07141E}
.scope-wide{background:#0A1620;border:1px solid #233544}
.closing{background:#030B14;color:#EFF4F8;background-image:linear-gradient(rgba(26,209,209,.10) 1px,transparent 1px),linear-gradient(90deg,rgba(26,209,209,.10) 1px,transparent 1px),linear-gradient(rgba(26,209,209,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(26,209,209,.045) 1px,transparent 1px);background-size:42mm 42mm,42mm 42mm,8.4mm 8.4mm,8.4mm 8.4mm}
.closing h2{color:#EFF4F8}
"""
head = head.replace('</style>', extra_css + '</style>').replace('Stage 3 Samples', 'Unified Portfolio')

def esc(s): return html.escape(s, quote=False)
def footer(label, page):
    return f'<div class="footer"><span>Zahran Tarek · Mechanical BIM Engineer</span><span>{esc(label)}</span><span>{page:02d} / 26</span></div>'
def header(slug, num, label=None):
    p = projects[slug]
    return (f'<div class="eyebrow">Project {num:02d} · {esc(p["category"])}</div>'
            f'<h2 style="font-size:28pt">{esc(p["title"])}</h2>'
            f'<p class="project-sub">{esc(p["buildingType"])}</p>')
def scope_wide(slug):
    items = ''.join(f'<li>{esc(x)}</li>' for x in projects[slug]['scopeItems'])
    return f'<aside class="scope-wide"><h3>Scope of Work</h3><ul>{items}</ul></aside>'
def fig(img, title, desc, h):
    return (f'<figure class="fig"><img src="assets/{img}.jpg" style="height:{h}mm">'
            f'<figcaption><b>{esc(title)}.</b> {esc(desc)}</figcaption></figure>')
def notes(items, cols=None):
    cols = cols or len(items)
    inner = ''.join(f'<div class="note"><h3>{esc(t)}</h3><p>{esc(d)}</p></div>' for t, d in items)
    return f'<div class="note-row" style="grid-template-columns:repeat({cols},1fr)">{inner}</div>'
def metrics(items):
    inner = ''.join(f'<div class="metric-card"><strong>{esc(v)}</strong><span>{esc(d)}</span></div>' for v, d in items)
    return f'<div class="metric-row" style="grid-template-columns:repeat({len(items)},1fr)">{inner}</div>'
def page(body, label, num):
    return f'<section class="page interior">{body}{footer(label, num)}</section>'

pages = [sec(1), sec(2), sec(3)]

# 4-5 Residential plumbing
pages.append(page(
    header('residential-plumbing', 1) + scope_wide('residential-plumbing') +
    '<div class="evidence-grid" style="grid-template-columns:1.65fr 1fr">' +
    fig('residential-plumbing-sleeve-plan', 'Drainage sleeve plan', 'Tagged sleeve locations for sanitary and storm stacks, water supply risers, and plumbing fixture connections for structural slab coordination.', 92) +
    fig('old-sleeve-enlarged', 'Enlarged sleeve setting-out', 'Sleeve tags and setting-out around a back-to-back bathroom group.', 92) + '</div>',
    'Residential Plumbing', 4))
pages.append(page(
    header('residential-plumbing', 1) +
    '<div class="evidence-grid" style="grid-template-columns:1.7fr 1fr">' +
    fig('residential-underground-sanitary-footings', 'Underground sanitary routing around footings', 'Underground sanitary routing with invert-level annotations and branch adjustments to maintain clearance above foundation footings.', 82) +
    fig('old-dimensioning', 'Companion dimensioning sheet', 'Enlarged dimensioning for penetration setting-out from structural grids.', 82) + '</div>' +
    metrics([('17', 'Sheets in the Level 2 plumbing penetration submittal'), ('9', 'Underground sheets for one building, issued for approval'), ('19', 'Footing-avoidance routing notes across 3 sanitary plan areas')]) +
    notes([('Identify', 'Sanitary branch route conflicts with a building footing.'), ('Reroute', '4 in. or 2 in. branch is raised above the footing.'), ('Connect', 'Branch drops to the main; slope and invert elevations are noted.')]),
    'Residential Plumbing', 5))

# 6-7 Apartment HVAC
pages.append(page(
    header('apartment-hvac-duct-set', 2) + scope_wide('apartment-hvac-duct-set') +
    '<div class="evidence-grid" style="grid-template-columns:1.55fr 1fr">' +
    fig('apartment-cluster-duct-layout', 'Typical apartment cluster duct layout', 'Typical apartment duct layouts, including fan coil units, flexible supply branches, exhaust and fresh-air ductwork.', 74) +
    fig('apartment-corridor-fcu-enlarged', 'Corridor fan coil and fire/smoke damper detail', 'Enlarged corridor layout showing coordinated fan coil connections, fire/smoke dampers, outdoor-air ducts, and exhaust ductwork.', 74) + '</div>' +
    metrics([('100', 'Sheets in the six-level duct shop drawing set, issued for approval'), ('20', 'Sheets in the Level 1 duct shop drawing submittal')]),
    'Apartment HVAC', 6))
pages.append(page(
    header('apartment-hvac-duct-set', 2) +
    '<div class="evidence-grid" style="grid-template-columns:1.45fr 1fr">' +
    fig('apartment-amenity-duct-layout', 'Amenity area duct layout', 'Amenity level duct layout with supply, return, outdoor air and exhaust systems.', 96) +
    fig('apartment-refrigerant-piping-amenity', 'Refrigerant piping at fan coil units', 'Refrigerant piping routed from fan coil units to outdoor units.', 96) + '</div>' +
    notes([('Structure', 'At one apartment type, the proposed duct plenum route depends on approval to box out joist beams, following a coordination meeting.'),
           ('Fire-rated ceilings', 'Ceiling radiation dampers noted for exhaust fans, supply diffusers and outdoor air ducts to mechanical closets.')]),
    'Apartment HVAC', 7))

# 8 Rovan opener (approved sample)
pages.append(sec(4))
# 9 AHU arrangement
pages.append(page(
    header('pharmaceutical-facility', 3) +
    '<div class="evidence-grid" style="grid-template-columns:1.5fr 1fr">' +
    fig('pharma-rooftop-ahu-section', 'Rooftop AHU section and duct routing', 'Section detail showing rooftop AHU arrangements, duct connections, dampers, access provisions and support bases.', 70) +
    fig('old-ahu-roof-plan', 'Roof plan', 'Duct sizes, airflows and base setting-out.', 70) + '</div>' +
    '<div style="margin-top:5mm"><table class="data-table"><tr><th>Unit</th><th class="num">CFM</th><th class="num">GPM</th><th>Concrete base (mm)</th><th>Plenum box W×H×L (mm)</th></tr>'
    '<tr><td>AHU-TH-01</td><td class="num">2,422</td><td class="num">17.3</td><td>5692 × 1411 × 200</td><td>991 × 864 × 800</td></tr>'
    '<tr><td>AHU-TH-02</td><td class="num">4,353</td><td class="num">33.25</td><td>5898 × 1716 × 200</td><td>1321 × 1067 × 800</td></tr></table></div>' +
    notes([('Insulation', '50 mm fiberglass with 0.6 mm aluminum cladding; 6 mm internal lining at plenum boxes.'),
           ('Supports', 'Steel duct supports; concrete and steel AHU bases.'),
           ('Installation data', 'Plenum box sizes, damper sizes and access door positions.')]),
    'Rovan Pharma', 9))
# 10 connections
valve_rows = ''.join(f'<tr><td>{a}</td><td class="num">{b}</td></tr>' for a, b in
    [('Gate valve',3),('Balancing valve',1),('Two-way valve',1),('Flexible connection',2),('Strainer',1),('Drain valve',1),('Thermometer',2),('Pressure gauge',2)])
pages.append(page(
    header('pharmaceutical-facility', 3) +
    '<div class="evidence-grid" style="grid-template-columns:1.25fr 1.25fr 0.8fr">' +
    fig('old-ahu-threaded', 'Threaded connection detail, 2 in.', 'Two-way, balancing, gate and bypass valves.', 60) +
    fig('old-ahu-welded', 'Welded connection detail, 2.5 in.', 'Valve train, pipe sizes and accessories at the AHU connection.', 60) +
    f'<div><table class="data-table"><tr><th>Valve set per AHU</th><th class="num">Qty</th></tr>{valve_rows}</table></div></div>' +
    '<div class="evidence-grid" style="grid-template-columns:1.4fr 1fr">' +
    fig('pharma-chw-duct-combined-support', 'Combined chilled-water and duct support detail', '3D detail of the 8 in. chilled-water mains and insulated ductwork running on a shared steel support frame with wooden pipe supports and steel columns.', 40) +
    notes([('What the details resolve', 'Valve order, support positions and service connections that a plan view cannot show, with one repeatable quantity set per unit.')], 1) + '</div>',
    'Rovan Pharma', 10))
# 11 risers
pages.append(page(
    header('pharmaceutical-facility', 3) +
    '<div class="evidence-grid" style="grid-template-columns:1.65fr 1fr">' +
    fig('pharma-vertical-duct-risers', 'Vertical duct riser sections', 'Duct riser sections showing vertical routes, duct dimensions and the air handling unit each riser serves.', 86) +
    fig('pharma-lab-exhaust-fan-isometric', 'Laboratory exhaust fan isometric', 'Roof-level isometric of the laboratory exhaust fan sets with their inlet and discharge ductwork and supports.', 86) + '</div>' +
    '<div style="margin-top:5mm"><table class="data-table"><tr><th>Tag</th><th>Service</th><th class="num">CFM</th></tr>'
    '<tr><td>F.A.F-01</td><td>Fresh air fan</td><td class="num">1,300</td></tr>'
    '<tr><td>SM.A.F-07</td><td>Smoke air fan</td><td class="num">1,350</td></tr>'
    '<tr><td>EX-TH-02</td><td>Exhaust fan</td><td class="num">773</td></tr></table></div>',
    'Rovan Pharma', 11))
# 12 air balance
pages.append(page(
    header('pharmaceutical-facility', 3) +
    '<div class="evidence-grid" style="grid-template-columns:1.6fr 1fr">' +
    fig('pharma-room-pressure-cascade', 'Room pressure cascade and air balance schedule', 'Room-by-room schedule for one air handling unit: room dimensions and volume, leakage area, air changes per hour, supply air, room pressure and door leakage airflow.', 92) +
    fig('old-airflow-diagram', 'Airflow diagram, AHU-F.F-01', 'Fresh-air unit, dehumidifier, AHU, rooms and exhaust.', 92) + '</div>' +
    notes([('Supply from air changes', 'PST-35: 40.8 m³ × 50 ACH = 2,040 m³/h. Scheduled supply: 1,200 CFM.'),
           ('Leakage from pressure difference', 'Q = 0.827 × A × √ΔP. A = 0.0285 m² (double door), ΔP = 15 Pa. Scheduled leakage: 194 CFM.'),
           ('Airflow closure, AHU-F.F-01', 'Supply 11,642 CFM = 10,245 return + 1,397 outdoor. Outdoor 1,397 = 1,197 exhaust + 200 transfer out.')]),
    'Rovan Pharma', 12))
# 13 pressurisation
pages.append(page(
    header('pharmaceutical-facility', 3) +
    '<div class="evidence-grid" style="grid-template-columns:0.85fr 1.15fr 1.3fr">' +
    fig('pharma-stair-core-model', 'Stair core model with level datums', '3D stair core model with the floor levels and elevations used for the stair pressurization calculation.', 92) +
    fig('pharma-stair-fan-duct-isometric', 'Stair pressurization fan duct isometric', 'Isometric detail of the stair-pressurization fan duct, including the transition, elbows, motorized volume damper and terminal connection.', 92) +
    fig('pharma-stair-pressurization-esp', 'Stair pressurization and ESP calculation', 'Stair pressurization airflow at 25 Pa for two fans, and the duct-system pressure loss build-up with the calculated external static pressure including a 30% safety factor.', 92) + '</div>' +
    notes([('Method', 'Q = 0.827 × AE × P^(1/n) for closed doors, plus airflow through open doors. Fan airflow: P.F-01 5.7 m³/s (12,078 CFM); P.F-02 5.9 m³/s (12,502 CFM).'),
           ('External static pressure', 'P.F-02 duct-system pressure loss subtotal 58.2 Pa; calculated ESP including 30% safety factor: 75.7 Pa (0.30 in. w.g.).')], 2),
    'Rovan Pharma', 13))

# 14 kitchen
pages.append(page(
    header('commercial-kitchen', 4) + scope_wide('commercial-kitchen') +
    '<div class="evidence-grid" style="grid-template-columns:0.85fr 0.85fr 1.5fr">' +
    fig('old-kitchen-main', 'Main level kitchen ventilation layout', 'Main-level supply, exhaust and outdoor-air duct distribution with duct dimensions and airflow annotations.', 74) +
    fig('old-kitchen-mezzanine', 'Mezzanine duct layout', 'Transfers and risers at mezzanine level.', 74) +
    fig('old-kitchen-enlarged', 'Enlarged supply and exhaust arrangement', 'Paired supply manifolds with drop outlets, exhaust risers, sizes and levels.', 74) + '</div>' +
    metrics([('12 × 600', 'CFM supply drops, 16×28 in.'), ('4 × 2,250', 'CFM exhaust, 34 × 14 in.'), ('4,250', 'CFM outdoor air duct')]),
    'Commercial Kitchen', 14))
# 15 pump
pages.append(page(
    header('fire-pump-room', 5) + scope_wide('fire-pump-room') +
    '<div class="evidence-grid" style="grid-template-columns:1fr 1.25fr 1fr">' +
    fig('fire-pump-room-layout', 'Fire pump room and water tank layout', 'Pump-room plan showing the water tank, electric, diesel and jockey pumps, headers, valves and associated pipework.', 68) +
    fig('old-pump-connection', 'Electric pump connection', 'Suction to discharge connection detail.', 68) +
    fig('fire-pump-room-elevation', 'Fire pump room elevation', 'Elevation showing the pump set, headers, suction and discharge connections and pressure-relief pipework.', 68) + '</div>' +
    notes([('Equipment', 'Electric pump, diesel pump with fuel tank, jockey pump.'),
           ('Pipework', 'Suction and discharge headers, relief and test line, sensing lines; 4 in. and 5 in. sizes.'),
           ('Valves', 'OS&Y gate valves, check valves, flexible connections and zone control valve.')]),
    'Fire Pump Room', 15))
# 16 FM200
pages.append(page(
    header('fm200-room', 6) + scope_wide('fm200-room') +
    '<div class="evidence-grid" style="grid-template-columns:1.8fr 1fr">' +
    fig('fm200-room-overview', 'FM-200 protected room overview', '3D equipment arrangement identifying the agent cylinder, solenoid valve, discharge pipework, nozzle and detection and alarm devices.', 94) +
    notes([('Mechanical layout', 'Agent cylinder, solenoid valve, discharge pipework and nozzle arrangement.'),
           ('Detection and alarm', 'Heat and smoke detectors, fire bell, strobe and flasher, abort switch and control panel connections.')], 1) + '</div>',
    'FM-200 Room', 16))
# 17 QTO
qto_rows = ''.join(f'<tr><td>{a}</td><td class="num">{b}</td></tr>' for a, b in
    [('4 in. pipe, incl. 5% waste','1,193 ft'),('3 in. pipe, incl. 5% waste','115 ft'),('9 × 9 in. catch basins','14'),('3 in. slot drains','3'),('Sump pumps','2'),('700 gal cistern tank','1')])
pages.append(page(
    header('quantity-take-off', 7) + scope_wide('quantity-take-off') +
    '<div class="evidence-grid" style="grid-template-columns:1.55fr 1fr">' +
    fig('plumbing-quantity-takeoff', 'Plumbing and drainage quantity take-off', 'Residential floor plan annotated with drainage items, pipe lengths and a supporting quantity schedule.', 88) +
    f'<div><table class="data-table"><tr><th>Residential plumbing quantities</th><th class="num">Quantity</th></tr>{qto_rows}</table>'
    + notes([('Rovan Pharma', 'Ductwork weight calculated for each zone; see the Rovan Pharma project scope.')], 1) + '</div></div>',
    'Quantity Take-Off', 17))
# 18 Azizi opener
azizi_rows = ''.join(f'<tr><td>{a}</td><td class="num">{b}</td></tr>' for a, b in
    [('Straight duct','3,324.82'),('Reducers','537.28'),('Elbows','251.03'),('Take-offs','120.51'),('End caps','42.59'),('Net total','4,276.24'),('With 8% scrap','4,618.34')])
pages.append(page(
    header('azizi-project', 8) + scope_wide('azizi-project') +
    '<div class="evidence-grid" style="grid-template-columns:1.65fr 1fr">' +
    fig('office-composite-duct-plan', 'Azizi Project composite duct plan', 'Office Phase 2 Wing D composite duct layout used for duct-weight measurement, with duct sizes and airflow annotations. Take-off basis: composite duct plan (drawing by others).', 82) +
    f'<div><table class="data-table"><tr><th>Duct element</th><th class="num">kg</th></tr>{azizi_rows}</table>'
    + notes([('Method', 'Itemized by fan coil unit and fresh air / exhaust duct; sheet area and thickness converted to weight, including corners and clamps on straight duct and fittings.')], 1) + '</div></div>',
    'Azizi Project', 18))
# 19-21 Azizi sheets
def azizi_page(item, num):
    i, t, d = item
    return page(header('azizi-project', 8) + '<div class="evidence-grid" style="grid-template-columns:1fr">' + fig(i, t, d, 128) + '</div>', 'Azizi Project', num)
for _num, _item in enumerate([
    ('duct-weight-summary', 'Duct weight summary', 'Measured duct weight by straight duct, elbows, reducers, take-offs and end caps: 4,276.24 kg total, or 4,618.34 kg including 8% scrap.'),
    ('duct-weight-straight-duct-1', 'Straight duct calculation — sheet 1', 'Detailed straight-duct weight calculation for FCU-01 to FCU-06, including duct dimensions, sheet area, sheet weight, clamps and corners.'),
    ('duct-weight-straight-duct-2', 'Straight duct calculation — sheet 2', 'Detailed straight-duct weight calculation for FCU-07 to FCU-10, fresh-air and exhaust ductwork, totaling 3,324.82 kg.'),
    ('duct-weight-reducer', 'Reducer calculation', 'Detailed reducer weight calculation by fan coil unit and fresh-air ductwork, totaling 537.28 kg.'),
    ('duct-weight-take-off', 'Take-off calculation', 'Detailed take-off weight calculation by fan coil unit and fresh-air ductwork, totaling 120.51 kg.'),
    ('duct-weight-elbow-90', '90° elbow calculation', 'Detailed 90° elbow weight calculation for fan coil, fresh-air and exhaust ductwork, totaling 251.03 kg.'),
    ('duct-weight-end-cap', 'End cap calculation', 'Detailed end cap weight calculation by fan coil unit, totaling 42.59 kg.')], start=19):
    pages.append(azizi_page(_item, _num))

# 22 closing
skills_bim = ''.join(f'<span class="chip">{esc(x)}</span>' for x in content['skillsPage']['bim'])
skills_eng = ''.join(f'<li>{esc(x)}</li>' for x in content['skillsPage']['design'])
pages.append(f'''<section class="page closing">
<div class="eyebrow" style="color:#1AD1D1">Skills &amp; Contact</div>
<h2 style="font-size:36pt">Coordinated models.<br>Clear documentation.</h2>
<p style="color:#9DADB9;font-size:12pt;line-height:1.6;max-width:150mm">HVAC, plumbing, and fire-protection BIM delivery from Cairo, Egypt.</p>
<div style="display:grid;grid-template-columns:1fr 1fr;gap:8mm;margin-top:10mm">
<div><div class="eyebrow" style="color:#F3813F">BIM and Software</div><div class="chips">{skills_bim}</div></div>
<div><div class="eyebrow" style="color:#F3813F">Engineering and Technical Office</div>
<ul style="color:#dbe7ef;font-size:10.5pt;line-height:1.65;padding-left:6mm">{skills_eng}</ul></div>
</div>
<div class="contact-strip" style="left:14mm;right:14mm;bottom:20mm">
<div><b>Email</b><span><a href="mailto:Zahrantarek91@gmail.com">Zahrantarek91@gmail.com</a></span></div>
<div><b>Phone</b><span>+20 115 516 9314</span></div>
<div><b>LinkedIn</b><span><a href="https://www.linkedin.com/in/zahrantarek/">linkedin.com/in/zahrantarek</a></span></div>
<div><b>Website</b><span><a href="https://zahrantarek.github.io/">zahrantarek.github.io</a></span></div>
</div>
<div class="footer" style="border-top-color:#233544;color:#9DADB9"><span>Zahran Tarek · Mechanical BIM Engineer</span><span>Skills &amp; Contact</span><span>25 / 26</span></div>
</section>''')

out = head + '<body>' + '\n'.join(pages) + '</body></html>'
(SRC / 'full.html').write_text(out)
print('pages', len(pages), 'bytes', len(out))
