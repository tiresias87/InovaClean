# Genereaza ecranele aplicatiei Innova Clean (date simulate) ca fisiere HTML separate.
import pathlib

OUT = pathlib.Path(__file__).parent / "html"
OUT.mkdir(exist_ok=True)

ICONS = {
    "dash": '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    "users": '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    "opp": '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/><path d="M6 15h4"/>',
    "calc": '<rect width="16" height="20" x="4" y="2" rx="2"/><path d="M8 6h8"/><path d="M16 14v4"/><path d="M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M8 18h.01M12 18h.01"/>',
    "file": '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><path d="M14 2v6h6"/><path d="M16 13H8M16 17H8"/>',
    "pkg": '<path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    "cal": '<rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    "car": '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    "id": '<rect width="20" height="14" x="2" y="5" rx="2"/><circle cx="8" cy="12" r="2"/><path d="M14 10h4M14 14h4"/>',
    "ucog": '<circle cx="10" cy="7" r="4"/><path d="M4 21v-2a4 4 0 0 1 4-4h4"/><circle cx="18" cy="18" r="2.5"/><path d="M18 14v1.5M18 20.5V22M21.5 18H20M16 18h-1.5"/>',
    "set": '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    "out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    "search": '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "bell": '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    "alert": '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    "check": '<path d="M20 6 9 17l-5-5"/>',
    "dl": '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
    "print": '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
    "edit": '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    "send": '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    "save": '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
    "map": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    "phone": '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2Z"/>',
    "trend": '<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>',
    "clock": '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    "shield": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    "lock": '<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    "wrench": '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9l-3.8 3.8Z"/>',
}


def ic(name, size=18, cls=""):
    return f'<svg class="ic {cls}" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">{ICONS[name]}</svg>'


CSS = """
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans','Inter',sans-serif;background:#F4F7F5;color:#10201A;font-size:14px;-webkit-font-smoothing:antialiased}
.app{display:flex;min-height:100vh}
.side{width:248px;background:#fff;border-right:1px solid #E3EAE6;padding:22px 16px;display:flex;flex-direction:column;gap:4px;flex-shrink:0}
.side .logo{height:46px;margin:0 8px 22px}
.nav{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:12px;color:#3d4d46;font-weight:500;font-size:14px}
.nav.on{background:#E5F4EC;color:#0F3D2E;font-weight:700}
.nav .ic{color:#5B6B64}.nav.on .ic{color:#0B7A55}
.side .sep{margin-top:auto;border-top:1px solid #E3EAE6;padding-top:14px;display:flex;align-items:center;gap:10px}
.avatar{width:36px;height:36px;border-radius:50%;background:#0F3D2E;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex-shrink:0}
.main{flex:1;padding:26px 32px;min-width:0}
.top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:20px}
.eyebrow{font-size:11px;letter-spacing:.12em;font-weight:700;color:#0B7A55;text-transform:uppercase}
h1{font-size:28px;font-weight:800;letter-spacing:-.02em;margin-top:2px}
h2{font-size:16px;font-weight:800}
h3{font-size:14px;font-weight:700}
.muted{color:#5B6B64}.small{font-size:12px}.xs{font-size:11px}
.user{display:flex;align-items:center;gap:12px;text-align:right}
.iconbtn{width:40px;height:40px;border-radius:12px;border:1px solid #E3EAE6;background:#fff;display:flex;align-items:center;justify-content:center;color:#10201A;position:relative}
.dot{position:absolute;top:8px;right:9px;width:8px;height:8px;border-radius:50%;background:#D92D20;border:2px solid #fff}
.card{background:#fff;border:1px solid #E3EAE6;border-radius:18px;padding:18px}
.grid{display:grid;gap:16px}
.g4{grid-template-columns:repeat(4,1fr)}.g3{grid-template-columns:repeat(3,1fr)}.g2{grid-template-columns:1fr 1fr}
.kpi .lbl{font-size:12px;color:#5B6B64;font-weight:600;display:flex;align-items:center;gap:8px}
.kpi .val{font-size:28px;font-weight:800;letter-spacing:-.02em;margin:8px 0 4px}
.kpi .sub{font-size:12px;color:#5B6B64}
.kicon{width:30px;height:30px;border-radius:9px;background:#E5F4EC;color:#0B7A55;display:flex;align-items:center;justify-content:center}
.up{color:#067647;font-weight:700}.down{color:#B42318;font-weight:700}
.dark{background:#0F3D2E;color:#fff;border-color:#0F3D2E}.dark .lbl,.dark .sub{color:#B7D7C9}
.btn{display:inline-flex;align-items:center;gap:8px;padding:10px 16px;border-radius:12px;font-weight:700;font-size:13px;border:1px solid #E3EAE6;background:#fff;color:#10201A;white-space:nowrap}
.btn.pri{background:#0F3D2E;color:#fff;border-color:#0F3D2E}
.btn.ghost{background:#fff}
.btn.sm{padding:7px 11px;font-size:12px;border-radius:10px}
.badge{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap}
.b-green{background:#DCFAE6;color:#067647}.b-yellow{background:#FEF0C7;color:#B54708}.b-red{background:#FEE4E2;color:#B42318}.b-gray{background:#EEF2F0;color:#3d4d46}.b-blue{background:#E0EAFF;color:#3538CD}.b-mint{background:#E5F4EC;color:#0F3D2E}
table{width:100%;border-collapse:collapse}
th{font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#5B6B64;text-align:left;font-weight:700;padding:10px 12px;border-bottom:1px solid #E3EAE6}
td{padding:12px;border-bottom:1px solid #EEF2F0;font-size:13px;vertical-align:middle}
tr:last-child td{border-bottom:0}
.r{text-align:right}
.input{border:1px solid #E3EAE6;border-radius:11px;padding:9px 12px;background:#FAFCFB;font-size:13px;color:#10201A;min-height:38px;display:flex;align-items:center;justify-content:space-between}
.field label{display:block;font-size:12px;font-weight:600;color:#3d4d46;margin-bottom:5px}
.search{display:flex;align-items:center;gap:10px;color:#5B6B64}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{padding:7px 13px;border-radius:999px;border:1px solid #E3EAE6;font-size:12px;font-weight:600;background:#fff}
.chip.on{background:#10201A;color:#fff;border-color:#10201A}
.row{display:flex;align-items:center;gap:12px}
.between{display:flex;align-items:center;justify-content:space-between;gap:12px}
.bar{height:8px;border-radius:99px;background:#EEF2F0;overflow:hidden}.bar i{display:block;height:100%;border-radius:99px;background:#0B7A55}
.list-item{display:flex;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid #EEF2F0}.list-item:last-child{border-bottom:0}
.sq{width:38px;height:38px;border-radius:11px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.sq.red{background:#FEE4E2;color:#B42318}.sq.yellow{background:#FEF0C7;color:#B54708}.sq.green{background:#DCFAE6;color:#067647}.sq.mint{background:#E5F4EC;color:#0B7A55}
.carimg{width:100%;height:118px;object-fit:cover;border-radius:12px;background:#EEF2F0}
.modal-back{position:absolute;inset:0;background:rgba(16,32,26,.45);display:flex;align-items:center;justify-content:center}
.modal{background:#fff;border-radius:20px;width:560px;padding:24px;box-shadow:0 30px 80px rgba(0,0,0,.25)}
.watermark{display:none}
"""

NAV = [("dash", "Panou principal", "dashboard"), ("users", "Clienți", "clienti"), ("opp", "Oportunități", "oportunitati"),
       ("calc", "Calculator ofertare", "calculator"), ("file", "Oferte", "oferte"), ("pkg", "Comenzi", "comenzi"),
       ("cal", "Calendar lucrări", "calendar"), ("car", "Flotă", "flota"), ("id", "Angajați", "angajati"),
       ("ucog", "Utilizatori", "utilizatori"), ("set", "Setări", "setari")]


def page(name, active, eyebrow, title, body, actions="", extra="", height=900):
    nav = "".join(f'<div class="nav{" on" if key == active else ""}">{ic(i)}{label}</div>' for i, label, key in NAV)
    html = f"""<!doctype html><html lang="ro"><head><meta charset="utf-8"><style>{CSS}</style></head><body>
<div class="app"><aside class="side"><img class="logo" src="../img/innova-clean-logo.png" alt="Innova Clean">{nav}
<div class="sep"><div class="avatar">DP</div><div><div style="font-weight:700;font-size:13px">Daniel P.</div><div class="xs muted">Administrator</div></div></div></aside>
<main class="main"><div class="top"><div><div class="eyebrow">{eyebrow}</div><h1>{title}</h1></div>
<div class="row">{actions}<div class="iconbtn">{ic('bell')}<span class="dot"></span></div><div class="iconbtn">{ic('out')}</div></div></div>
{body}</main></div>{extra}<div class="watermark">DATE SIMULATE</div></body></html>"""
    (OUT / f"{name}.html").write_text(html)
    return name, height


SCREENS = []

# ---------------- PANOU PRINCIPAL ----------------
months = ["Ian", "Feb", "Mar", "Apr", "Mai", "Iun", "Iul", "Aug", "Sep", "Oct", "Noi", "Dec"]
rev = [52, 58, 61, 64, 70, 73, 69, 75, 79, 81, 77, 86]
cost = [41, 45, 46, 48, 52, 53, 52, 55, 57, 59, 56, 62]


def revenue_chart(w=660, h=230):
    pad_l, pad_b, pad_t = 34, 26, 10
    cw = (w - pad_l) / 12
    mx = 100
    y = lambda v: pad_t + (h - pad_b - pad_t) * (1 - v / mx)
    g = ""
    for t in (0, 25, 50, 75, 100):
        g += f'<line x1="{pad_l}" x2="{w}" y1="{y(t):.1f}" y2="{y(t):.1f}" stroke="#EEF2F0"/><text x="{pad_l-8}" y="{y(t)+4:.1f}" font-size="10" fill="#8a9a93" text-anchor="end">{t}k</text>'
    for i, (r, c) in enumerate(zip(rev, cost)):
        x = pad_l + i * cw + cw * .2
        bw = cw * .6
        col = "#0B7A55" if i == 11 else "#9ED5BD"
        g += f'<rect x="{x:.1f}" y="{y(r):.1f}" width="{bw:.1f}" height="{y(0)-y(r):.1f}" rx="5" fill="{col}"/>'
        g += f'<text x="{x+bw/2:.1f}" y="{h-8}" font-size="10" fill="#5B6B64" text-anchor="middle">{months[i]}</text>'
    pts = " ".join(f"{pad_l + i*cw + cw/2:.1f},{y(c):.1f}" for i, c in enumerate(cost))
    g += f'<polyline points="{pts}" fill="none" stroke="#F79009" stroke-width="2.5" stroke-linejoin="round"/>'
    for i, c in enumerate(cost):
        g += f'<circle cx="{pad_l + i*cw + cw/2:.1f}" cy="{y(c):.1f}" r="3" fill="#fff" stroke="#F79009" stroke-width="2"/>'
    return f'<svg width="100%" viewBox="0 0 {w} {h}">{g}</svg>'


def donut(parts, size=150, stroke=22):
    import math
    r = (size - stroke) / 2
    c = 2 * math.pi * r
    total = sum(p[1] for p in parts)
    off = 0
    segs = ""
    for label, v, col in parts:
        ln = c * v / total
        segs += f'<circle cx="{size/2}" cy="{size/2}" r="{r}" fill="none" stroke="{col}" stroke-width="{stroke}" stroke-dasharray="{ln-2:.1f} {c-ln+2:.1f}" stroke-dashoffset="{-off:.1f}" transform="rotate(-90 {size/2} {size/2})"/>'
        off += ln
    return f'<svg width="{size}" height="{size}">{segs}<text x="{size/2}" y="{size/2-2}" text-anchor="middle" font-size="26" font-weight="800" fill="#10201A">{total}</text><text x="{size/2}" y="{size/2+16}" text-anchor="middle" font-size="11" fill="#5B6B64">oferte</text></svg>'


offer_parts = [("Ciornă", 4, "#C9D4CF"), ("Trimisă", 6, "#53B1FD"), ("Acceptată", 3, "#32D583"), ("Programată", 5, "#0B7A55"), ("Respinsă", 2, "#F97066")]
legend = "".join(f'<div class="between small" style="padding:4px 0"><span class="row" style="gap:8px"><i style="width:10px;height:10px;border-radius:3px;background:{c};display:inline-block"></i>{l}</span><b>{v}</b></div>' for l, v, c in offer_parts)

fleet_cards = ""
for img, nm, plate, km, tone, msg, pct in [
    ("ford-tourneo-custom.webp", "Ford Tourneo Custom", "SV 12 INV", "165.240 km", "yellow", "ITP expiră în 12 zile", 62),
    ("vw-caddy.webp", "VW Caddy", "SV 34 CLN", "98.410 km", "red", "RCA expiră în 3 zile", 90),
    ("vw-crosspolo.webp", "VW CrossPolo", "SV 56 ICL", "131.870 km", "green", "Toate documentele la zi", 20)]:
    badge = {"red": "b-red", "yellow": "b-yellow", "green": "b-green"}[tone]
    fleet_cards += f'''<div style="border:1px solid #E3EAE6;border-radius:14px;padding:10px"><img class="carimg" style="height:92px" src="../img/{img}">
<div class="between" style="margin-top:8px"><div><div style="font-weight:700;font-size:13px">{nm}</div><div class="xs muted">{plate} · {km}</div></div></div>
<div style="margin-top:7px"><span class="badge {badge}">{msg}</span></div></div>'''

alerts = ""
for tone, icn, t, s, d in [("red", "alert", "RCA – VW Caddy SV 34 CLN", "Asigurare obligatorie · 1.840 lei", "22.12"),
                            ("yellow", "car", "ITP – Ford Tourneo SV 12 INV", "Programat la service Auto Nord", "31.12"),
                            ("yellow", "clock", "Rată leasing – Ford Tourneo", "Repetare lunară · 2.150 lei", "25.12"),
                            ("yellow", "id", "Medicina muncii – Ioana Rusu", "Control anual", "05.01"),
                            ("green", "shield", "Instructaj SSM trimestrial", "4 angajați", "10.01")]:
    alerts += f'<div class="list-item"><div class="sq {tone}">{ic(icn,17)}</div><div style="flex:1"><div style="font-weight:700;font-size:13px">{t}</div><div class="xs muted">{s}</div></div><span class="badge b-{tone}">{d}</span></div>'

jobs = ""
for hr, cl, loc, team, st in [("07:00", "Alfa Market SRL", "Magazin Burdujeni", "Echipa 1 · 3 oameni", "b-green|În curs"),
                              ("09:30", "Clinica Medisan SRL", "Str. Universității 14", "Echipa 2 · 2 oameni", "b-blue|Planificată"),
                              ("14:00", "Nord Office Center", "Birouri et. 3–4", "Echipa 1 · 4 oameni", "b-blue|Planificată"),
                              ("22:00", "Restaurant La Pod SRL", "Curățenie bucătărie", "Echipa 3 · 2 oameni", "b-blue|Noapte")]:
    b, t = st.split("|")
    jobs += f'<div class="list-item"><div style="width:52px;font-weight:800;font-size:13px">{hr}</div><div style="flex:1"><div style="font-weight:700;font-size:13px">{cl}</div><div class="xs muted">{loc} · {team}</div></div><span class="badge {b}">{t}</span></div>'

svc = ""
for nm, m, v in [("Contract lunar spațiu comercial", 31, 38), ("Curățenie după constructor", 27, 21), ("Spălare geamuri / vitrine", 34, 12), ("Curățare pardoseli", 24, 16), ("Retail / magazin", 22, 9)]:
    svc += f'<div style="padding:7px 0"><div class="between small"><span>{nm}</span><span><b>{m}%</b> <span class="muted">marjă · {v}k lei</span></span></div><div class="bar" style="margin-top:6px"><i style="width:{m*2.6}%"></i></div></div>'

body = f'''
<div class="grid g4">
<div class="card kpi"><div class="lbl"><span class="kicon">{ic('trend',16)}</span>Venituri decembrie</div><div class="val">86.400 lei</div><div class="sub"><span class="up">▲ 11,7%</span> față de noiembrie</div></div>
<div class="card kpi"><div class="lbl"><span class="kicon">{ic('file',16)}</span>Oferte în lucru</div><div class="val">13</div><div class="sub">ciorne, trimise și acceptate · 41.300 lei</div></div>
<div class="card kpi dark"><div class="lbl"><span class="kicon" style="background:#1d5a44;color:#9ED5BD">{ic('dash',16)}</span>Marjă netă medie</div><div class="val">27,4%</div><div class="sub">peste ținta de 25%</div><div class="bar" style="margin-top:10px;background:#1d5a44"><i style="width:68%;background:#32D583"></i></div></div>
<div class="card kpi"><div class="lbl"><span class="kicon">{ic('cal',16)}</span>Lucrări săptămâna aceasta</div><div class="val">18</div><div class="sub">grad de ocupare echipe <b>82%</b></div></div>
</div>
<div class="grid" style="grid-template-columns:2fr 1fr;margin-top:16px">
<div class="card"><div class="between"><div><h2>Venituri și costuri 2026</h2><div class="xs muted">mii lei, fără TVA</div></div><div class="row small"><span class="row" style="gap:6px"><i style="width:10px;height:10px;border-radius:3px;background:#9ED5BD;display:inline-block"></i>Venituri</span><span class="row" style="gap:6px"><i style="width:14px;height:3px;background:#F79009;display:inline-block"></i>Costuri</span></div></div>
<div style="margin-top:10px">{revenue_chart()}</div></div>
<div class="card"><h2>Ofertele ultimelor 60 de zile</h2><div class="row" style="gap:18px;margin-top:12px">{donut(offer_parts)}<div style="flex:1">{legend}</div></div></div>
</div>
<div class="grid" style="grid-template-columns:1.25fr 1fr 1fr;margin-top:16px">
<div class="card"><div class="between"><h2>Diagnoza flotei</h2><span class="badge b-red">1 urgent</span></div><div class="grid g3" style="gap:10px;margin-top:12px">{fleet_cards}</div></div>
<div class="card"><div class="between"><h2>Alerte și termene</h2><span class="xs muted">următoarele 30 zile</span></div><div style="margin-top:4px">{alerts}</div></div>
<div class="card"><div class="between"><h2>Lucrări azi</h2><span class="xs muted">vineri, 19 dec.</span></div><div style="margin-top:4px">{jobs}</div></div>
</div>
<div class="grid g2" style="margin-top:16px">
<div class="card"><div class="between"><h2>Marjă pe tip de serviciu</h2><span class="xs muted">ultimele 90 de zile</span></div><div style="margin-top:6px">{svc}</div></div>
<div class="card"><div class="between"><h2>Activitate recentă</h2></div>
<div class="list-item"><div class="avatar" style="background:#0B7A55">DP</div><div style="flex:1"><b>Oferta OF-2026-0047</b> a fost acceptată · Clinica Medisan SRL<div class="xs muted">acum 12 minute</div></div></div>
<div class="list-item"><div class="avatar" style="background:#53B1FD">AP</div><div style="flex:1">Lucrare programată: <b>Nord Office Center</b>, 20 dec.<div class="xs muted">acum 1 oră</div></div></div>
<div class="list-item"><div class="avatar" style="background:#F79009">MI</div><div style="flex:1">Termen rezolvat: <b>Revizie VW CrossPolo</b>, următoarea la 146.000 km<div class="xs muted">ieri</div></div></div>
<div class="list-item"><div class="avatar" style="background:#0F3D2E">DP</div><div style="flex:1">Client nou: <b>Rezidențial Parc Nou</b><div class="xs muted">ieri</div></div></div>
</div></div>'''
SCREENS.append(page("01-dashboard", "dashboard", "Innova Clean", "Panou principal", body,
                    actions=f'<div class="btn">{ic("cal",16)}Decembrie 2026</div><div class="btn pri">{ic("plus",16)}Ofertă nouă</div>', height=1290))

# ---------------- CLIENTI ----------------
clients = [("AM", "Alfa Market SRL", "RO 31245678", "Andrei Pop · 0744 120 300", "3 locații", "12", "148.600", "b-green|Activ"),
           ("CM", "Clinica Medisan SRL", "RO 28451230", "Dr. Elena Vasiliu · 0752 330 118", "1 locație", "6", "54.200", "b-green|Activ"),
           ("NO", "Nord Office Center SRL", "RO 40122876", "Radu Ilie · 0740 551 902", "2 locații", "9", "96.750", "b-green|Activ"),
           ("LP", "Restaurant La Pod SRL", "RO 37788120", "Cristina Mihai · 0767 220 431", "1 locație", "4", "18.900", "b-green|Activ"),
           ("RP", "Rezidențial Parc Nou", "RO 45001239", "Asociația de proprietari · 0230 520 110", "4 blocuri", "1", "—", "b-blue|Nou"),
           ("FT", "Fabrica Textila Bucovina SA", "RO 10293847", "Ion Moraru · 0745 009 887", "1 locație", "3", "41.300", "b-green|Activ"),
           ("HB", "Hotel Bradul Verde SRL", "RO 22334455", "Simona Ene · 0733 445 120", "1 locație", "2", "12.400", "b-gray|Inactiv")]
rows = "".join(f'<tr><td><div class="row"><div class="avatar" style="background:#E5F4EC;color:#0F3D2E">{a}</div><div><b>{n}</b><div class="xs muted">{c}</div></div></div></td><td class="small">{p}</td><td class="small">{l}</td><td class="r"><b>{o}</b></td><td class="r"><b>{v}</b> <span class="muted xs">lei</span></td><td><span class="badge {s.split("|")[0]}">{s.split("|")[1]}</span></td></tr>' for a, n, c, p, l, o, v, s in clients)
body = f'''<div class="grid g4"><div class="card kpi"><div class="lbl">Clienți activi</div><div class="val">24</div><div class="sub">+3 în ultima lună</div></div>
<div class="card kpi"><div class="lbl">Valoare câștigată 2026</div><div class="val">612.300 lei</div><div class="sub">fără TVA</div></div>
<div class="card kpi"><div class="lbl">Contracte lunare</div><div class="val">9</div><div class="sub">venit recurent 41.200 lei/lună</div></div>
<div class="card kpi"><div class="lbl">Locații deservite</div><div class="val">37</div><div class="sub">Suceava, Botoșani, Rădăuți</div></div></div>
<div class="card" style="margin-top:16px"><div class="between"><div class="input search" style="width:420px;justify-content:flex-start">{ic('search',16)}Caută după nume, CUI, telefon sau e-mail</div>
<div class="chips"><span class="chip on">Activi · 22</span><span class="chip">Inactivi · 2</span><span class="chip">Toți · 24</span></div></div>
<table style="margin-top:12px"><tr><th>Client</th><th>Persoană de contact</th><th>Locații</th><th class="r">Oferte</th><th class="r">Valoare câștigată</th><th>Stare</th></tr>{rows}</table></div>'''
SCREENS.append(page("02-clienti", "clienti", "Mini CRM", "Clienți", body, actions=f'<div class="btn pri">{ic("plus",16)}Client nou</div>', height=900))

# ---------------- FISA CLIENT ----------------
qrows = "".join(f'<tr><td><b>{n}</b><div class="xs muted">{t}</div></td><td class="small">{d}</td><td class="r"><b>{v}</b> lei</td><td><span class="badge {b}">{s}</span></td></tr>' for n, t, d, v, b, s in [
    ("OF-2026-0049", "Contract lunar ian.–dec. 2027", "18.12.2026", "9.800", "b-blue", "Trimisă"),
    ("OF-2026-0038", "Curățenie generală depozit", "21.11.2026", "6.450", "b-mint", "Programată"),
    ("OF-2026-0031", "Spălare vitrine 3 magazine", "02.11.2026", "2.900", "b-green", "Acceptată"),
    ("OF-2026-0022", "Curățare pardoseli hală", "14.10.2026", "7.200", "b-red", "Respinsă")])
body = f'''<div class="card"><div class="between"><div class="row" style="gap:16px"><div class="avatar" style="width:56px;height:56px;font-size:18px;background:#0F3D2E">AM</div><div><h2 style="font-size:22px">Alfa Market SRL</h2><div class="row small muted" style="margin-top:4px"><span class="badge b-green">Activ</span>CUI RO 31245678 · client din martie 2024 · agent: Andrei Pop</div></div></div>
<div class="row"><div class="btn">{ic('edit',15)}Editează</div><div class="btn pri">{ic('file',15)}Ofertă nouă</div></div></div>
<div class="grid g4" style="margin-top:16px"><div class="card kpi" style="background:#FAFCFB"><div class="lbl">Oferte</div><div class="val">12</div><div class="sub">9.800 lei în așteptare</div></div>
<div class="card kpi" style="background:#FAFCFB"><div class="lbl">Valoare câștigată</div><div class="val">148.600 lei</div><div class="sub">fără TVA</div></div>
<div class="card kpi" style="background:#FAFCFB"><div class="lbl">Marjă medie</div><div class="val">28,9%</div><div class="sub">la ofertele câștigate</div></div>
<div class="card kpi" style="background:#FAFCFB"><div class="lbl">Următoarea lucrare</div><div class="val" style="font-size:20px">22.12 · 07:00</div><div class="sub">41 lucrări finalizate</div></div></div></div>
<div class="grid" style="grid-template-columns:1.6fr 1fr;margin-top:16px"><div class="card"><div class="between"><h2>Oferte</h2><span class="small muted">toate ofertele →</span></div><table style="margin-top:8px"><tr><th>Ofertă</th><th>Data</th><th class="r">Valoare</th><th>Stare</th></tr>{qrows}</table></div>
<div class="grid" style="gap:16px"><div class="card"><h2>Contact</h2>
<div class="list-item">{ic('users',16,'muted')}<div class="small">Andrei Pop – administrator</div></div><div class="list-item">{ic('phone',16,'muted')}<div class="small">0744 120 300</div></div><div class="list-item">{ic('send',16,'muted')}<div class="small">contact@alfamarket-demo.ro</div></div></div>
<div class="card"><div class="between"><h2>Locații</h2><span class="btn sm">{ic('plus',13)}Adaugă</span></div>
<div class="list-item"><div class="sq mint">{ic('map',16)}</div><div><b class="small">Magazin Burdujeni</b> <span class="badge b-mint">Principală</span><div class="xs muted">Str. Cernăuți 42, Suceava</div></div></div>
<div class="list-item"><div class="sq mint">{ic('map',16)}</div><div><b class="small">Magazin Centru</b><div class="xs muted">Bd. Ana Ipătescu 8, Suceava</div></div></div>
<div class="list-item"><div class="sq mint">{ic('map',16)}</div><div><b class="small">Depozit Scheia</b><div class="xs muted">Calea Unirii 120, Suceava</div></div></div></div></div></div>'''
SCREENS.append(page("03-fisa-client", "clienti", "Clienți", "Fișa clientului", body, height=900))

# ---------------- OPORTUNITATI ----------------
cols = [("Nouă", "b-gray", [("Rezidențial Parc Nou", "Curățenie scări 4 blocuri", "6.400"), ("Liceul Tehnologic Demo", "Curățenie vară", "11.000")]),
        ("În discuție", "b-blue", [("Fabrica Textila Bucovina", "Pardoseli hală 2.400 mp", "14.500"), ("Sala Sport Arena Demo", "Contract lunar", "7.800")]),
        ("Ofertată", "b-yellow", [("Alfa Market SRL", "Contract lunar 2027", "9.800"), ("Nord Office Center", "Geamuri fațadă", "5.200"), ("Showroom Auto Demo", "Vitrine + pardoseli", "3.900")]),
        ("Câștigată", "b-green", [("Clinica Medisan SRL", "Contract lunar", "4.900"), ("Restaurant La Pod", "Curățenie bucătărie", "2.300")]),
        ("Pierdută", "b-red", [("Hotel Bradul Verde", "Curățenie după renovare", "8.100")])]
kan = ""
for t, b, items in cols:
    cards = "".join(f'<div class="card" style="padding:13px;margin-top:10px"><b class="small">{c}</b><div class="xs muted" style="margin:3px 0 9px">{d}</div><div class="between"><b>{v} lei</b><span class="xs muted">{ic("clock",12)} 23.12</span></div></div>' for c, d, v in items)
    kan += f'<div style="background:#EBF0ED;border-radius:16px;padding:12px"><div class="between"><span class="badge {b}">{t}</span><span class="xs muted">{len(items)}</span></div>{cards}</div>'
body = f'''<div class="grid g4"><div class="card kpi"><div class="lbl">Valoare pipeline</div><div class="val">73.900 lei</div></div><div class="card kpi"><div class="lbl">Rată de câștig</div><div class="val">38%</div><div class="sub">ultimele 6 luni</div></div><div class="card kpi"><div class="lbl">Urmăriri săptămâna asta</div><div class="val">6</div></div><div class="card kpi"><div class="lbl">Timp mediu până la decizie</div><div class="val">9 zile</div></div></div>
<div class="grid" style="grid-template-columns:repeat(5,1fr);gap:12px;margin-top:16px">{kan}</div>'''
SCREENS.append(page("04-oportunitati", "oportunitati", "Mini CRM", "Oportunități", body, actions=f'<div class="btn pri">{ic("plus",16)}Oportunitate nouă</div>', height=900))

# ---------------- CALCULATOR ----------------
lines = "".join(f'<tr><td><b>{n}</b></td><td class="r">{q}</td><td>{u}</td><td class="r">{p}</td><td class="r"><b>{t}</b></td></tr>' for n, q, u, p, t in [
    ("Curățare și spălare pardoseli", "1.250", "mp", "4,00", "5.000 lei"), ("Spălare vitrine interior + exterior", "180", "mp", "6,50", "1.170 lei"),
    ("Igienizare grupuri sanitare", "6", "buc", "120,00", "720 lei"), ("Debarasare resturi", "1", "transport", "450,00", "450 lei")])


def fld(l, v, unit=""):
    return f'<div class="field"><label>{l}</label><div class="input"><span>{v}</span><span class="muted xs">{unit}</span></div></div>'


costbars = "".join(f'<div style="padding:5px 0"><div class="between small"><span>{n}</span><b>{v} lei</b></div><div class="bar" style="margin-top:5px"><i style="width:{w}%;background:{c}"></i></div></div>' for n, v, w, c in [
    ("Manoperă (4 oameni × 4 zile)", "3.712", 100, "#0B7A55"), ("Consumabile și echipament", "640", 17, "#32D583"), ("Transport", "186", 5, "#53B1FD"),
    ("Costuri fixe alocate", "412", 11, "#9E77ED"), ("Amortizare", "96", 3, "#F79009"), ("Rezervă de risc (17%)", "858", 23, "#F97066")])
body = f'''<div class="between" style="margin-bottom:14px"><div><div class="eyebrow" style="color:#5B6B64">Ofertă OF-2026-0050 · Ciornă</div><h2 style="font-size:22px">Curățenie după constructor – Nord Office Center</h2></div>
<div class="row"><div class="btn">Calcul nou</div><div class="btn">{ic('print',15)}Print / PDF</div><div class="btn pri">{ic('save',15)}Salvează oferta</div></div></div>
<div class="grid g4"><div class="card kpi"><div class="lbl">Preț ofertă fără TVA</div><div class="val">7.340 RON</div><div class="sub">Total client 8.881 RON cu TVA</div></div>
<div class="card kpi"><div class="lbl">Cost intern</div><div class="val">5.904 RON</div><div class="sub">prag de rentabilitate 6.215 RON</div></div>
<div class="card kpi"><div class="lbl">Profit net</div><div class="val" style="color:#067647">898 RON</div><div class="sub">impozit pe profit 171 RON</div></div>
<div class="card kpi dark"><div class="lbl">Marjă netă</div><div class="val">12,2%</div><div class="sub">sub ținta de 25% · recomandat 9.050 RON</div><div class="bar" style="margin-top:10px;background:#1d5a44"><i style="width:49%;background:#FDB022"></i></div></div></div>
<div class="grid" style="grid-template-columns:1.55fr 1fr;margin-top:16px">
<div class="card"><div class="grid g2">{fld('Client','Nord Office Center SRL','▾')}{fld('Tip lucrare','Curățenie după constructor','▾')}</div>
<div class="between" style="margin-top:18px"><h2>Lucrări incluse</h2><div class="btn sm" style="border-style:dashed;border-color:#0B7A55;color:#0B7A55">{ic('plus',13)}Adaugă lucrare</div></div>
<table style="margin-top:6px"><tr><th>Lucrare</th><th class="r">Cantitate</th><th>Unitate</th><th class="r">Preț / unitate</th><th class="r">Total</th></tr>{lines}
<tr><td colspan="4"><b>Total lucrări fără TVA</b></td><td class="r" style="color:#0B7A55;font-weight:800">7.340 lei</td></tr></table>
<h3 style="margin-top:16px">Lucrarea include</h3><div class="chips" style="margin-top:8px">{''.join(f'<span class="chip on">✓ {x}</span>' for x in ['Pardoseli','Geamuri','Grup sanitar','Debarasare resturi'])}<span class="chip">Mobilier</span><span class="chip">Bucătărie</span></div>
<h3 style="margin-top:16px">Echipă și costuri directe</h3><div class="grid g4" style="margin-top:8px">{fld('Nr. oameni','4')}{fld('Zile','4')}{fld('Cost om / zi','232','lei')}{fld('Ocupare zi','100','%')}{fld('Consumabile','520','lei')}{fld('Km total','46','km')}{fld('Motorină','7,45','lei/L')}{fld('Coef. noapte','1,00')}</div></div>
<div class="grid" style="gap:16px;align-content:start"><div class="card"><h2>Structura costului</h2><div style="margin-top:8px">{costbars}</div></div>
<div class="card"><h2>Scenarii de preț</h2>
<div class="list-item"><div style="flex:1"><b class="small">Prag de rentabilitate</b><div class="xs muted">profit 0</div></div><b>6.215 lei</b><span class="badge b-red">0%</span></div>
<div class="list-item"><div style="flex:1"><b class="small">Preț de piață</b><div class="xs muted">din lucrările introduse</div></div><b>7.340 lei</b><span class="badge b-yellow">12,2%</span></div>
<div class="list-item"><div style="flex:1"><b class="small">Țintă 25% marjă</b><div class="xs muted">preț recomandat</div></div><b>9.050 lei</b><span class="badge b-green">25,0%</span></div>
<div class="row xs muted" style="margin-top:8px">{ic('shield',13)}Regim fiscal: impozit pe profit 16% · TVA 21% · dividende 16%</div></div></div></div>'''
SCREENS.append(page("05-calculator", "calculator", "Configurator de prețuri", "Calculator ofertare", body, height=1150))

# ---------------- OFERTE ----------------
offers = [("OF-2026-0050", "Nord Office Center SRL", "Curățenie după constructor", "7.340", "b-gray|Ciornă", "18.01.2027"),
          ("OF-2026-0049", "Alfa Market SRL", "Contract lunar ian.–dec. 2027", "9.800", "b-blue|Trimisă", "17.01.2027"),
          ("OF-2026-0048", "Showroom Auto Demo", "Vitrine + pardoseli", "3.900", "b-blue|Trimisă", "15.01.2027"),
          ("OF-2026-0047", "Clinica Medisan SRL", "Contract lunar spațiu medical", "4.900", "b-green|Acceptată", "12.01.2027"),
          ("OF-2026-0046", "Nord Office Center SRL", "Geamuri fațadă", "5.200", "b-mint|Programată", "10.01.2027"),
          ("OF-2026-0045", "Restaurant La Pod SRL", "Curățenie bucătărie profesională", "2.300", "b-mint|Programată", "08.01.2027"),
          ("OF-2026-0044", "Hotel Bradul Verde SRL", "Curățenie după renovare", "8.100", "b-red|Respinsă", "—")]
cards = ""
for n, c, t, v, s, val in offers:
    b, lab = s.split("|")
    act = '<span class="btn sm pri">Execută</span>' if lab == "Acceptată" else ('<span class="btn sm">Marchează trimisă</span>' if lab == "Ciornă" else '<span class="btn sm">Acceptată</span><span class="btn sm">Respinsă</span>' if lab == "Trimisă" else "")
    cards += f'''<div class="card" style="padding:14px 18px"><div class="between"><div class="row" style="gap:14px"><div class="sq mint">{ic('file',17)}</div><div><div class="row" style="gap:8px"><b>{n}</b><span class="badge {b}">{lab}</span></div><div class="small muted" style="margin-top:2px">{c} · {t} · valabilă până la {val}</div></div></div>
<div class="row"><div class="r" style="margin-right:8px"><b style="font-size:16px">{v} lei</b><div class="xs muted">fără TVA</div></div><span class="btn sm">{ic('file',13)}Oferta pentru client</span><span class="btn sm">{ic('edit',13)}Editează</span>{act}</div></div></div>'''
body = f'''<div class="grid g3"><div class="card kpi"><div class="lbl">Oferte salvate</div><div class="val">50</div><div class="sub">4 ciorne · 6 trimise</div></div>
<div class="card kpi"><div class="lbl">În așteptarea clientului</div><div class="val">18.900 lei</div><div class="sub">oferte trimise, fără TVA</div></div>
<div class="card kpi dark"><div class="lbl">Câștigate 2026</div><div class="val">612.300 lei</div><div class="sub">acceptate și programate</div></div></div>
<div class="between" style="margin:16px 0 4px"><div class="input search" style="width:380px;justify-content:flex-start">{ic('search',16)}Caută ofertă, client sau număr</div>
<div class="chips"><span class="chip on">Toate · 50</span><span class="chip">Ciorne · 4</span><span class="chip">Trimise · 6</span><span class="chip">Acceptate · 3</span><span class="chip">Programate · 31</span><span class="chip">Respinse · 6</span></div></div>
<div class="grid" style="gap:10px;margin-top:10px">{cards}</div>'''
SCREENS.append(page("06-oferte", "oferte", "Vânzări", "Oferte", body, actions=f'<div class="btn pri">{ic("plus",16)}Ofertă nouă</div>', height=1000))

# ---------------- DOCUMENT OFERTA (CLIENT) ----------------
dl = "".join(f'<tr><td>{n}</td><td class="r">{q}</td><td class="r">{p}</td><td class="r"><b>{t}</b></td></tr>' for n, q, p, t in [
    ("Curățare și spălare pardoseli", "1.250 mp", "4,00 RON", "5.000,00 RON"), ("Spălare vitrine interior + exterior", "180 mp", "6,50 RON", "1.170,00 RON"),
    ("Igienizare grupuri sanitare", "6 buc", "120,00 RON", "720,00 RON"), ("Debarasare resturi", "1 transport", "450,00 RON", "450,00 RON")])
body = f'''<div class="row" style="margin-bottom:14px"><div class="btn">← Toate ofertele</div><div class="btn">{ic('edit',15)}Modifică calculul</div><div class="btn">{ic('send',15)}Marchează trimisă</div><div class="btn">{ic('print',15)}Tipărește</div><div class="btn pri">{ic('dl',15)}Descarcă PDF</div></div>
<div class="card" style="max-width:860px;padding:40px 46px;box-shadow:0 10px 40px rgba(16,32,26,.08)">
<div class="between" style="align-items:flex-start"><div><img src="../img/innova-clean-logo.png" style="height:54px"><div class="small muted" style="margin-top:6px">Servicii profesionale de curățenie</div></div>
<div class="r"><div class="eyebrow" style="color:#5B6B64">Ofertă de preț</div><div style="font-size:24px;font-weight:800">OF-2026-0050</div><div class="small muted">din 19.12.2026</div></div></div>
<div style="height:2px;background:#0B7A55;margin:20px 0"></div>
<div class="between" style="align-items:flex-start"><div><div class="eyebrow" style="color:#5B6B64">Către</div><b style="font-size:16px">Nord Office Center SRL</b><div class="small muted">Bd. George Enescu 30, Suceava</div></div><div class="r"><div class="eyebrow" style="color:#5B6B64">Valabilă până la</div><b style="font-size:16px">18.01.2027</b></div></div>
<h2 style="font-size:20px;margin-top:24px">Curățenie după constructor – birouri etajele 3 și 4</h2><div class="small muted">Lucrare executată în 4 zile, cu echipă de 4 persoane și echipamente profesionale.</div>
<table style="margin-top:16px"><tr><th>Serviciu</th><th class="r">Cantitate</th><th class="r">Preț / unitate</th><th class="r">Valoare</th></tr>{dl}</table>
<div style="display:flex;justify-content:flex-end;margin-top:14px"><div style="width:320px"><div class="between small" style="padding:5px 0"><span>Total fără TVA</span><b>7.340,00 RON</b></div><div class="between small" style="padding:5px 0"><span>TVA 21%</span><b>1.541,40 RON</b></div>
<div class="between" style="padding:10px 0;border-top:2px solid #0B7A55;margin-top:6px;color:#0F3D2E"><b style="font-size:16px">Total de plată</b><b style="font-size:20px">8.881,40 RON</b></div></div></div>
<div class="eyebrow" style="color:#5B6B64;margin-top:18px">Lucrarea include</div><div class="chips" style="margin-top:6px">{''.join(f'<span class="badge b-mint">✓ {x}</span>' for x in ['Pardoseli','Geamuri','Grup sanitar','Debarasare resturi'])}</div>
<div class="eyebrow" style="color:#5B6B64;margin-top:18px">Condiții</div><div class="small muted" style="line-height:1.6;margin-top:4px">Prețurile includ manopera, materialele de curățenie și transportul echipei. Oferta este valabilă până la 18.01.2027. Data și ora lucrării se stabilesc de comun acord, după acceptarea ofertei. Plata: 15 zile de la emiterea facturii.</div>
<div style="margin-top:24px" class="small">Cu stimă,<br><b>Innova Clean</b></div></div>'''
SCREENS.append(page("07-document-oferta", "oferte", "Oferte", "Oferta pentru client", body, height=1180))

# ---------------- CALENDAR ----------------
days = ["Lun 15", "Mar 16", "Mie 17", "Joi 18", "Vin 19", "Sâm 20", "Dum 21"]
ev = {0: [("07:00", "Alfa Market – Burdujeni", "g"), ("13:00", "Clinica Medisan", "b")], 1: [("08:00", "Nord Office – et. 3", "g"), ("22:00", "La Pod – bucătărie", "n")],
      2: [("07:00", "Alfa Market – Centru", "g"), ("10:00", "Showroom Auto Demo", "b"), ("15:00", "Fabrica Textila", "o")], 3: [("09:00", "Clinica Medisan", "b"), ("14:00", "Rezidențial Parc Nou", "o")],
      4: [("07:00", "Alfa Market – Burdujeni", "g"), ("09:30", "Clinica Medisan", "b"), ("14:00", "Nord Office Center", "g"), ("22:00", "Restaurant La Pod", "n")], 5: [("08:00", "Nord Office – fațadă", "o")], 6: []}
colmap = {"g": ("#DCFAE6", "#067647"), "b": ("#E0EAFF", "#3538CD"), "o": ("#FEF0C7", "#B54708"), "n": ("#1d2b4f", "#C7D7FE")}
calcols = ""
for i, d in enumerate(days):
    items = "".join(f'<div style="background:{colmap[k][0]};color:{colmap[k][1]};border-radius:11px;padding:9px 10px;margin-top:8px"><div class="xs" style="font-weight:800">{h}</div><div class="small" style="font-weight:700;color:{"#fff" if k=="n" else "#10201A"}">{t}</div><div class="xs" style="opacity:.85">{"2–4 oameni"}</div></div>' for h, t, k in ev[i])
    calcols += f'<div style="background:{"#E5F4EC" if i==4 else "#fff"};border:1px solid #E3EAE6;border-radius:16px;padding:12px;min-height:460px"><div class="between"><b>{d}</b><span class="xs muted">{len(ev[i])} lucrări</span></div>{items}</div>'
body = f'''<div class="between"><div class="row"><div class="btn">‹</div><b style="font-size:16px">15 – 21 decembrie 2026</b><div class="btn">›</div></div><div class="chips"><span class="chip">Zi</span><span class="chip on">Săptămână</span><span class="chip">Lună</span></div></div>
<div class="grid" style="grid-template-columns:repeat(7,1fr);gap:10px;margin-top:14px">{calcols}</div>
<div class="grid g3" style="margin-top:16px"><div class="card"><h3>Cereri de asignare</h3><div class="list-item"><div class="avatar" style="background:#F79009">IR</div><div style="flex:1" class="small"><b>Ioana Rusu</b> cere lucrarea Nord Office – fațadă<div class="xs muted">„Am lucrat la ei luna trecută”</div></div><span class="btn sm pri">Aprobă</span></div></div>
<div class="card"><h3>Disponibilitate echipe azi</h3><div class="between small" style="margin-top:10px"><span>Echipa 1</span><span class="badge b-red">ocupată 07–17</span></div><div class="between small" style="margin-top:8px"><span>Echipa 2</span><span class="badge b-yellow">liberă după 13:00</span></div><div class="between small" style="margin-top:8px"><span>Echipa 3</span><span class="badge b-green">liberă până la 22:00</span></div></div>
<div class="card"><h3>Legendă</h3><div class="chips" style="margin-top:10px"><span class="badge b-green">Contract lunar</span><span class="badge b-blue">Medical</span><span class="badge b-yellow">Lucrare unică</span><span class="badge" style="background:#1d2b4f;color:#C7D7FE">Noapte</span></div></div></div>'''
SCREENS.append(page("08-calendar", "calendar", "Operațiuni", "Calendar lucrări", body, actions=f'<div class="btn pri">{ic("plus",16)}Lucrare nouă</div>', height=900))

# ---------------- FLOTA ----------------
fl = ""
for img, nm, plate, km, items in [
    ("ford-tourneo-custom.webp", "Ford Tourneo Custom", "SV 12 INV", "165.240 km", [("ITP", "31.12.2026", "b-yellow", "12 zile"), ("RCA", "14.06.2027", "b-green", "177 zile"), ("Rovinietă", "02.03.2027", "b-green", "73 zile"), ("Rată leasing", "25.12.2026", "b-yellow", "6 zile")]),
    ("vw-caddy.webp", "VW Caddy", "SV 34 CLN", "98.410 km", [("RCA", "22.12.2026", "b-red", "3 zile"), ("ITP", "10.05.2027", "b-green", "142 zile"), ("Rovinietă", "18.02.2027", "b-green", "61 zile"), ("Revizie", "105.000 km", "b-green", "6.590 km")]),
    ("vw-crosspolo.webp", "VW CrossPolo", "SV 56 ICL", "131.870 km", [("ITP", "20.08.2027", "b-green", "244 zile"), ("RCA", "30.04.2027", "b-green", "132 zile"), ("CASCO", "30.04.2027", "b-green", "132 zile"), ("Revizie", "146.000 km", "b-green", "14.130 km")])]:
    rws = "".join(f'<div class="between small" style="padding:7px 0;border-bottom:1px solid #EEF2F0"><span>{a}</span><span class="row" style="gap:8px"><span class="muted xs">{d}</span><span class="badge {b}">{t}</span></span></div>' for a, d, b, t in items)
    worst = "b-red" if "b-red" in rws else ("b-yellow" if "b-yellow" in rws else "b-green")
    lab = {"b-red": "Urgent", "b-yellow": "Atenție", "b-green": "În regulă"}[worst]
    fl += f'<div class="card" style="padding:14px"><img class="carimg" style="height:170px" src="../img/{img}"><div class="between" style="margin-top:12px"><div><h2>{nm}</h2><div class="small muted">{plate} · {km}</div></div><span class="badge {worst}">{lab}</span></div><div style="margin-top:8px">{rws}</div><div class="row" style="margin-top:12px"><span class="btn sm">Fișa mașinii</span><span class="btn sm">{ic("plus",13)}Termen</span></div></div>'
body = f'''<div class="grid g4"><div class="card kpi"><div class="lbl">Mașini active</div><div class="val">3</div><div class="sub">395.520 km în total</div></div>
<div class="card kpi"><div class="lbl">Termene urgente</div><div class="val" style="color:#B42318">1</div><div class="sub">RCA VW Caddy – 3 zile</div></div>
<div class="card kpi"><div class="lbl">Termene în 30 de zile</div><div class="val">3</div><div class="sub">RCA, ITP, rată leasing</div></div>
<div class="card kpi"><div class="lbl">Cost flotă estimat 2027</div><div class="val">48.600 lei</div><div class="sub">leasing, asigurări, taxe, service</div></div></div>
<div class="grid g3" style="margin-top:16px">{fl}</div>'''
SCREENS.append(page("09-flota", "flota", "Parc auto", "Flotă", body, actions=f'<div class="btn pri">{ic("plus",16)}Adaugă mașină</div>', height=900))

# ---------------- FISA MASINII + MODAL TERMEN ----------------
grp = ""
for title, items in [("Documente", [("red", "RCA", "Asigurare obligatorie · 1.840 lei", "22.12.2026", "Reînnoit"), ("green", "ITP", "Inspecție tehnică periodică", "10.05.2027", "Reînnoit"), ("green", "Rovinietă", "12 luni · 210 lei", "18.02.2027", "Reînnoit")]),
                     ("Service și întreținere", [("green", "Revizie", "La 105.000 km sau anual", "105.000 km", "Rezolvat"), ("yellow", "Anvelope iarnă", "Montaj și echilibrare", "05.01.2027", "Rezolvat")]),
                     ("Plăți recurente", [("green", "Rată leasing", "Lunar · 1.640 lei", "25.12.2026", "Rezolvat")])]:
    rows_ = "".join(f'<div class="list-item"><div class="sq {t}">{ic("alert" if t=="red" else "check",16)}</div><div style="flex:1"><b class="small">{a}</b><div class="xs muted">{b}</div></div><span class="small" style="width:110px">{d}</span><span class="badge b-{t}" style="width:84px;justify-content:center">{"3 zile" if t=="red" else ("17 zile" if t=="yellow" else "în regulă")}</span><span class="btn sm">{x}</span></div>' for t, a, b, d, x in items)
    grp += f'<div class="card"><h2>{title}</h2><div style="margin-top:4px">{rows_}</div></div>'
modal = f'''<div class="modal-back"><div class="modal"><div class="between"><h2 style="font-size:20px">Adaugă termen</h2><span class="muted">✕</span></div><div class="small muted">VW Caddy · SV 34 CLN</div>
<div class="field" style="margin-top:16px"><label>Tip termen</label><div class="chips">{''.join(f'<span class="chip{" on" if x=="CASCO" else ""}">{x}</span>' for x in ['ITP','RCA','CASCO','Rovinietă','Revizie','Anvelope','Rată leasing','Extinctor','Trusă medicală','Altul'])}</div></div>
<div class="grid g2" style="margin-top:14px">{fld('Data scadentă','30.04.2027')}{fld('Sumă','2.900','lei')}{fld('Avertizează cu','30','zile înainte')}{fld('Se repetă','Anual','▾')}</div>
<div class="field" style="margin-top:12px"><label>Note</label><div class="input" style="min-height:58px;align-items:flex-start">Polița la Asigurări Demo, plata în 2 rate</div></div>
<div class="row" style="justify-content:flex-end;margin-top:18px"><div class="btn">Renunță</div><div class="btn pri">Salvează termenul</div></div></div></div>'''
body = f'''<div class="card"><div class="row" style="gap:20px"><img src="../img/vw-caddy.webp" style="width:260px;height:150px;object-fit:cover;border-radius:14px"><div style="flex:1"><div class="between"><div><h2 style="font-size:24px">VW Caddy</h2><div class="muted">SV 34 CLN · 2019 · VIN WVGZZZ2K…</div></div><span class="badge b-red">1 termen urgent</span></div>
<div class="grid g4" style="margin-top:14px"><div><div class="xs muted">Kilometri</div><b style="font-size:18px">98.410</b></div><div><div class="xs muted">Stare</div><span class="badge b-green">Activă</span></div><div><div class="xs muted">Șofer principal</div><b>Mihai Lungu</b></div><div><div class="xs muted">Cost 2026</div><b>14.920 lei</b></div></div></div></div></div>
<div class="grid" style="margin-top:16px;gap:16px">{grp}</div>'''
SCREENS.append(page("10-fisa-masina", "flota", "Flotă", "Fișa mașinii", body, extra=modal, height=1180))

# ---------------- ANGAJATI ----------------
emps = [("AP", "Andrei Popescu", "Șef echipă 1", [("green", "Permis B", "03.2031"), ("green", "Medicina muncii", "06.2027"), ("yellow", "SSM/PSI", "10.01.2027"), ("green", "Contract", "nedeterminată")]),
        ("IR", "Ioana Rusu", "Operator curățenie", [("green", "Permis", "—"), ("yellow", "Medicina muncii", "05.01.2027"), ("yellow", "SSM/PSI", "10.01.2027"), ("red", "Contract determinat", "31.12.2026")]),
        ("ML", "Mihai Lungu", "Șofer / operator", [("green", "Permis B", "11.2028"), ("green", "Medicina muncii", "09.2027"), ("yellow", "SSM/PSI", "10.01.2027"), ("green", "Contract", "nedeterminată")]),
        ("ET", "Elena Tănase", "Operator curățenie", [("green", "Permis", "—"), ("green", "Medicina muncii", "03.2027"), ("yellow", "SSM/PSI", "10.01.2027"), ("green", "Contract", "nedeterminată")]),
        ("VM", "Vasile Moraru", "Operator utilaje", [("red", "Permis C", "28.12.2026"), ("green", "Medicina muncii", "04.2027"), ("green", "Autorizare utilaj", "08.2027"), ("green", "Contract", "nedeterminată")]),
        ("MI", "Maria Ionescu", "Coordonator operațiuni", [("green", "Permis B", "07.2030"), ("green", "Medicina muncii", "05.2027"), ("green", "SSM/PSI", "03.2027"), ("green", "Contract", "nedeterminată")])]
ec = ""
for a, n, r, docs in emps:
    d = "".join(f'<div class="between xs" style="padding:5px 0"><span class="row" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;display:inline-block;background:{"#F04438" if t=="red" else "#F79009" if t=="yellow" else "#12B76A"}"></i>{x}</span><b>{y}</b></div>' for t, x, y in docs)
    worst = "red" if any(t == "red" for t, _, _ in docs) else "yellow" if any(t == "yellow" for t, _, _ in docs) else "green"
    ec += f'<div class="card"><div class="between"><div class="row"><div class="avatar">{a}</div><div><b>{n}</b><div class="xs muted">{r}</div></div></div><span class="badge b-{worst}">{"Urgent" if worst=="red" else "Atenție" if worst=="yellow" else "La zi"}</span></div><div style="margin-top:10px">{d}</div></div>'
body = f'''<div class="grid g4"><div class="card kpi"><div class="lbl">Angajați activi</div><div class="val">14</div><div class="sub">3 echipe + 2 coordonatori</div></div>
<div class="card kpi"><div class="lbl">Documente expirate / urgente</div><div class="val" style="color:#B42318">2</div><div class="sub">permis C · contract determinat</div></div>
<div class="card kpi"><div class="lbl">În următoarele 30 de zile</div><div class="val">5</div><div class="sub">instructaj SSM trimestrial 10.01</div></div>
<div class="card kpi"><div class="lbl">Cost personal / zi lucrată</div><div class="val">232 lei</div><div class="sub">salariu minim + CAM, concedii, sărbători</div></div></div>
<div class="between" style="margin:16px 0 0"><div class="chips"><span class="chip on">Toți · 14</span><span class="chip">Urgent · 2</span><span class="chip">Atenție · 6</span><span class="chip">Permise</span><span class="chip">Medicina muncii</span><span class="chip">SSM / PSI</span><span class="chip">Contracte</span></div></div>
<div class="grid g3" style="margin-top:14px">{ec}</div>'''
SCREENS.append(page("11-angajati", "angajati", "Personal · modul în dezvoltare", "Angajați", body, actions=f'<div class="btn pri">{ic("plus",16)}Angajat nou</div>', height=900))

# ---------------- COMENZI ----------------
orows = "".join(f'<tr><td><b>CMD-{n}</b></td><td>{c}</td><td class="small">{p}</td><td class="r"><b>{v}</b> lei</td><td><span class="badge {b}">{s}</span></td><td class="small muted">{d}</td></tr>' for n, c, p, v, b, s, d in [
    ("0112", "Alfa Market SRL", "Detergent pardoseli 10 L × 4, saci menajeri × 20", "612", "b-blue", "În pregătire", "19.12.2026"),
    ("0111", "Clinica Medisan SRL", "Dezinfectant suprafețe 5 L × 6, prosoape hârtie", "948", "b-yellow", "În livrare", "18.12.2026"),
    ("0110", "Nord Office Center SRL", "Hârtie igienică 48 role × 5, săpun lichid", "1.104", "b-green", "Livrată", "16.12.2026"),
    ("0109", "Restaurant La Pod SRL", "Degresant profesional 5 L × 4", "386", "b-mint", "Facturată", "12.12.2026"),
    ("0108", "Alfa Market SRL", "Mop + găleată profesională × 2", "540", "b-mint", "Facturată", "09.12.2026")])
body = f'''<div class="grid g4"><div class="card kpi"><div class="lbl">Comenzi decembrie</div><div class="val">12</div></div><div class="card kpi"><div class="lbl">Valoare</div><div class="val">7.860 lei</div></div><div class="card kpi"><div class="lbl">De livrat</div><div class="val">2</div></div><div class="card kpi"><div class="lbl">Produse în catalog</div><div class="val">46</div></div></div>
<div class="card" style="margin-top:16px"><div class="between"><h2>Comenzi de consumabile pentru clienți</h2><div class="chips"><span class="chip on">Toate</span><span class="chip">Preluate</span><span class="chip">În pregătire</span><span class="chip">În livrare</span><span class="chip">Facturate</span></div></div>
<table style="margin-top:10px"><tr><th>Comandă</th><th>Client</th><th>Produse</th><th class="r">Valoare</th><th>Stare</th><th>Data</th></tr>{orows}</table></div>'''
SCREENS.append(page("12-comenzi", "comenzi", "Vânzări", "Comenzi", body, actions=f'<div class="btn pri">{ic("plus",16)}Comandă nouă</div>', height=900))

# ---------------- UTILIZATORI ----------------
urows = "".join(f'<tr><td><div class="row"><div class="avatar" style="background:{c}">{a}</div><div><b>{n}</b><div class="xs muted">{e}</div></div></div></td><td><span class="badge {rb}">{r}</span></td><td class="small">{acc}</td><td><span class="badge b-green">Activ</span></td></tr>' for a, n, e, r, rb, acc, c in [
    ("DP", "Daniel P.", "administrator@firma-demo.ro", "Administrator", "b-mint", "Acces complet", "#0F3D2E"),
    ("MI", "Maria Ionescu", "maria@firma-demo.ro", "Manager", "b-blue", "Calendar, oferte, comenzi", "#F79009"),
    ("AP", "Andrei Pop", "andrei@firma-demo.ro", "Agent vânzări", "b-yellow", "Clienții și ofertele proprii", "#53B1FD"),
    ("AP", "Andrei Popescu", "andrei.p@firma-demo.ro", "Șef echipă", "b-gray", "Lucrările echipei", "#0B7A55"),
    ("IR", "Ioana Rusu", "ioana@firma-demo.ro", "Angajat", "b-gray", "Calendarul propriu, cereri", "#9E77ED")])
matrix = "".join(f'<tr><td class="small"><b>{m}</b></td>{"".join(f"<td class=r>{chr(10003) if x else chr(8212)}</td>" for x in v)}</tr>' for m, v in [
    ("Panou principal", [1, 0, 1, 0, 0]), ("Clienți", [1, 0, 1, 0, 0]), ("Calculator și oferte", [1, 1, 1, 0, 0]), ("Calendar lucrări", [1, 1, 0, 1, 1]), ("Flotă", [1, 0, 0, 0, 0]), ("Utilizatori și setări", [1, 0, 0, 0, 0])])
body = f'''<div class="grid" style="grid-template-columns:1.5fr 1fr"><div class="card"><div class="between"><h2>Utilizatori</h2><span class="btn sm pri">{ic("plus",13)}Utilizator nou</span></div><table style="margin-top:10px"><tr><th>Nume</th><th>Rol</th><th>Acces</th><th>Stare</th></tr>{urows}</table></div>
<div class="card"><h2>Ce vede fiecare rol</h2><table style="margin-top:10px"><tr><th>Secțiune</th><th class="r">Admin</th><th class="r">Manager</th><th class="r">Agent</th><th class="r">Șef ech.</th><th class="r">Angajat</th></tr>{matrix}</table></div></div>
<div class="grid g3" style="margin-top:16px"><div class="card row">{ic('lock',22,'muted')}<div><b>Parole criptate</b><div class="xs muted">bcrypt, minimum 10 caractere</div></div></div><div class="card row">{ic('shield',22,'muted')}<div><b>Blocare automată</b><div class="xs muted">15 minute după 5 parole greșite</div></div></div><div class="card row">{ic('users',22,'muted')}<div><b>Date separate pe agent</b><div class="xs muted">fiecare agent vede doar clienții lui</div></div></div></div>'''
SCREENS.append(page("13-utilizatori", "utilizatori", "Administrare", "Utilizatori și roluri", body, height=900))

# ---------------- SETARI ----------------
body = f'''<div class="grid g2"><div class="card"><h2>Parametri fiscali</h2><div class="xs muted">verificați la 15.12.2026 · se aplică automat în calculator</div><div class="grid g2" style="margin-top:14px">{fld('TVA','21','%')}{fld('Regim fiscal','Impozit pe profit','▾')}{fld('Impozit pe profit','16','%')}{fld('Impozit micro','1','%')}{fld('Impozit pe dividende','16','%')}{fld('CASS dividende (an)','9.720','lei')}</div></div>
<div class="card"><h2>Cost personal</h2><div class="xs muted">din acestea se calculează costul unui om pe zi lucrată</div><div class="grid g2" style="margin-top:14px">{fld('Salariu brut','4.325','lei')}{fld('CAM angajator','2,25','%')}{fld('Zile concediu / an','21','zile')}{fld('Sărbători lucrătoare','9','zile')}{fld('Bonuri de masă','0','lei/zi')}{fld('Grad ocupare lunar','85','%')}</div>
<div class="between" style="margin-top:14px;padding:12px;border-radius:12px;background:#E5F4EC"><b>Cost om / zi facturată</b><b style="font-size:18px;color:#0F3D2E">273 lei</b></div></div>
<div class="card"><h2>Risc și marjă</h2><div class="grid g2" style="margin-top:14px">{fld('Rezervă neprevăzute','12','%')}{fld('Revizite / timp mort','5','%')}{fld('Comisioane administrative','3','%')}{fld('Risc de încasare','2','%')}{fld('Marjă netă țintă','25','%')}{fld('Zile facturabile / lună','20','zile')}</div></div>
<div class="card"><h2>Cheltuieli fixe lunare</h2><table style="margin-top:8px"><tr><th>Cheltuială</th><th class="r">Sumă</th><th>TVA</th></tr>
{''.join(f'<tr><td class="small">{a}</td><td class="r"><b>{b}</b> lei</td><td><span class="badge {c}">{d}</span></td></tr>' for a,b,c,d in [("Chirie depozit (persoană fizică)","1.500","b-gray","fără TVA"),("Leasing Ford Tourneo","2.150","b-mint","cu TVA"),("Asigurări flotă","610","b-gray","fără TVA"),("Contabilitate și software","950","b-mint","cu TVA"),("Telefonie, internet","320","b-mint","cu TVA")])}</table></div></div>
<div class="row" style="justify-content:flex-end;margin-top:16px"><div class="btn">Renunță</div><div class="btn pri">{ic('save',15)}Salvează setările</div></div>'''
SCREENS.append(page("14-setari", "setari", "Administrare", "Setări", body, height=1000))

# ---------------- LOGIN ----------------
(OUT / "00-login.html").write_text(f'''<!doctype html><html lang="ro"><head><meta charset="utf-8"><style>{CSS}
.wrap{{min-height:100vh;display:grid;grid-template-columns:1fr 1fr}}.hero{{background:#0F3D2E;color:#fff;padding:70px;display:flex;flex-direction:column;justify-content:space-between}}
</style></head><body><div class="wrap"><div class="hero"><img src="../img/innova-clean-logo.png" style="height:64px;filter:brightness(0) invert(1);align-self:flex-start">
<div><div class="eyebrow" style="color:#9ED5BD">Business Console</div><div style="font-size:44px;font-weight:800;line-height:1.1;margin-top:10px;letter-spacing:-.02em">Prețuri corecte,<br>oferte rapide,<br>flotă sub control.</div>
<div style="margin-top:18px;color:#B7D7C9;font-size:16px;max-width:440px">Aplicația internă Innova Clean pentru oferte, clienți, lucrări și parc auto – de pe calculator sau de pe telefon.</div></div>
<div class="xs" style="color:#9ED5BD">© 2026 Innova Clean</div></div>
<div style="display:flex;align-items:center;justify-content:center"><div class="card" style="width:420px;padding:34px"><img src="../img/innova-clean-logo.png" style="height:48px"><h2 style="font-size:22px;margin-top:22px">Autentificare</h2><div class="small muted">Intră în contul tău</div>
<div class="field" style="margin-top:18px"><label>E-mail</label><div class="input">administrator@firma-demo.ro</div></div><div class="field" style="margin-top:12px"><label>Parola</label><div class="input">••••••••••••</div></div>
<div class="btn pri" style="width:100%;justify-content:center;margin-top:18px;padding:13px">Intră în aplicație</div><div class="row xs muted" style="margin-top:14px;justify-content:center">{ic('lock',13)}Conexiune securizată · blocare după 5 încercări greșite</div></div></div></div><div class="watermark">DATE SIMULATE</div></body></html>''')
SCREENS.insert(0, ("00-login", 900))

# ---------------- MOBIL ----------------
MCSS = CSS + ".m{width:390px;min-height:844px;background:#F4F7F5;padding:16px 16px 90px;position:relative}.tab{position:fixed;bottom:0;left:0;width:390px;background:#fff;border-top:1px solid #E3EAE6;display:flex;justify-content:space-around;padding:10px 0 22px}.tab div{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:10px;color:#5B6B64;font-weight:600}.tab .on{color:#0B7A55}"


def mobile(name, active, title, body):
    tabs = "".join(f'<div class="{"on" if k==active else ""}">{ic(i,20)}{l}</div>' for i, l, k in [("dash", "Panou", "dash"), ("file", "Oferte", "oferte"), ("calc", "Calcul", "calc"), ("car", "Flotă", "flota"), ("cal", "Lucrări", "cal")])
    (OUT / f"{name}.html").write_text(f'''<!doctype html><html lang="ro"><head><meta charset="utf-8"><style>{MCSS}</style></head><body><div class="m">
<div class="between"><img src="../img/innova-clean-logo.png" style="height:32px"><div class="row"><div class="iconbtn" style="width:36px;height:36px">{ic('bell',16)}<span class="dot"></span></div><div class="avatar" style="width:34px;height:34px">DP</div></div></div>
<h1 style="font-size:24px;margin:14px 0 12px">{title}</h1>{body}</div><div class="tab">{tabs}</div></body></html>''')


mobile("m1-dashboard", "dash", "Bună, Daniel", f'''<div class="card kpi dark"><div class="lbl">Venituri decembrie</div><div class="val">86.400 lei</div><div class="sub">▲ 11,7% față de noiembrie · marjă 27,4%</div></div>
<div class="grid g2" style="gap:10px;margin-top:10px"><div class="card kpi" style="padding:14px"><div class="lbl">Oferte în lucru</div><div class="val" style="font-size:22px">13</div></div><div class="card kpi" style="padding:14px"><div class="lbl">Lucrări azi</div><div class="val" style="font-size:22px">4</div></div></div>
<div class="card" style="margin-top:10px;padding:14px"><div class="between"><h3>Alerte</h3><span class="badge b-red">1 urgent</span></div>{alerts}</div>''')
mobile("m2-calculator", "calc", "Calculator", f'''<div class="card kpi dark"><div class="lbl">Preț ofertă fără TVA</div><div class="val">7.340 RON</div><div class="sub">cu TVA 8.881 RON · marjă netă 12,2%</div><div class="bar" style="margin-top:10px;background:#1d5a44"><i style="width:49%;background:#FDB022"></i></div></div>
<div class="card" style="margin-top:10px;padding:14px">{fld('Client','Nord Office Center SRL','▾')}<div style="height:10px"></div>{fld('Tip lucrare','Curățenie după constructor','▾')}
<h3 style="margin-top:14px">Lucrări incluse</h3>{''.join(f'<div class="list-item"><div style="flex:1"><b class="small">{n}</b><div class="xs muted">{q} × {p}</div></div><b class="small">{t}</b></div>' for n,q,p,t in [("Spălare pardoseli","1.250 mp","4,00","5.000"),("Vitrine","180 mp","6,50","1.170"),("Grupuri sanitare","6 buc","120","720"),("Debarasare","1","450","450")])}
<div class="btn pri" style="width:100%;justify-content:center;margin-top:12px">{ic('save',15)}Salvează oferta</div></div>''')
mobile("m3-flota", "flota", "Flotă", ''.join(f'<div class="card" style="padding:12px;margin-bottom:10px"><div class="row"><img src="../img/{i}" style="width:110px;height:72px;object-fit:cover;border-radius:10px"><div style="flex:1"><b>{n}</b><div class="xs muted">{p}</div><div style="margin-top:6px"><span class="badge {b}">{m}</span></div></div></div></div>' for i, n, p, b, m in [
    ("vw-caddy.webp", "VW Caddy", "SV 34 CLN · 98.410 km", "b-red", "RCA în 3 zile"), ("ford-tourneo-custom.webp", "Ford Tourneo Custom", "SV 12 INV · 165.240 km", "b-yellow", "ITP în 12 zile"), ("vw-crosspolo.webp", "VW CrossPolo", "SV 56 ICL · 131.870 km", "b-green", "Totul la zi")]))

print("\n".join(f"{n} {h}" for n, h in SCREENS))
