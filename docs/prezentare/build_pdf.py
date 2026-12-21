import asyncio, pathlib
from playwright.async_api import async_playwright

D = pathlib.Path(__file__).parent.resolve()
S = D / "shots"
OK, EXT, DEV = ("ok", "Funcțional"), ("ext", "Funcțional · interfață extinsă propusă"), ("dev", "În dezvoltare")

SECTIONS = [
    ("00-login", "Acces", "Autentificare securizată", OK,
     "Fiecare persoană din firmă intră cu propriul cont și vede doar ce ține de rolul ei.",
     ["Cont personal cu e-mail și parolă", "Parole criptate, minimum 10 caractere", "Blocare automată 15 minute după 5 încercări greșite", "Funcționează din orice browser, pe calculator sau telefon"]),
    ("01-dashboard", "Imaginea de ansamblu", "Panou principal", EXT,
     "Situația firmei dintr-o privire: bani, oferte, lucrări, flotă și termene care se apropie.",
     ["Venituri și costuri pe luni, cu marja netă medie", "Starea tuturor ofertelor (ciornă → programată)", "Diagnoza flotei cu poza fiecărei mașini", "Alerte: ITP, RCA, rate, medicina muncii, SSM", "Lucrările zilei și activitatea recentă", "Marja pe fiecare tip de serviciu"]),
    ("02-clienti", "Mini CRM", "Clienți", OK,
     "Toți clienții firmei într-un singur loc, cu căutare rapidă și filtre.",
     ["Căutare după nume, CUI, telefon sau e-mail", "Filtre activi / inactivi", "Număr de oferte și valoarea câștigată pe client", "Fiecare agent vede doar clienții lui"]),
    ("03-fisa-client", "Mini CRM", "Fișa clientului", OK,
     "Tot istoricul unui client: oferte, lucrări, contact și locații.",
     ["Oferte și lucrări legate de client", "Valoare câștigată și marjă medie", "Locații multiple (magazine, depozite, birouri)", "Dezactivare sigură; ștergere doar fără istoric"]),
    ("04-oportunitati", "Mini CRM", "Oportunități", EXT,
     "Pipeline de vânzări: de la primul contact până la contract.",
     ["Etape: nouă, în discuție, ofertată, câștigată, pierdută", "Valoare estimată și dată de urmărire", "Rata de câștig și valoarea pipeline-ului"]),
    ("05-calculator", "Configurator de prețuri", "Calculator ofertare", OK,
     "Prețul ofertei calculat din costurile reale, nu „după ureche”.",
     ["Lucrări adăugate manual: nume, cantitate, unitate, preț", "Manoperă, consumabile, transport, costuri fixe, amortizare", "Rezervă de risc și comisioane incluse automat", "Impozit pe profit / micro, TVA 21%, dividende", "Prag de rentabilitate, preț de piață și preț țintă", "Marjă netă colorată: verde / galben / roșu"]),
    ("06-oferte", "Vânzări", "Oferte", OK,
     "Toate ofertele salvate, cu număr unic și stare clară.",
     ["Număr automat OF-AAAA-NNNN, valabilitate 30 de zile", "Stări: ciornă, trimisă, acceptată, respinsă, programată", "Editare și ștergere; oferta modificată revine la ciornă", "„Execută”: oferta acceptată intră direct în calendar"]),
    ("07-document-oferta", "Vânzări", "Oferta pentru client", OK,
     "Documentul pe care îl primește clientul – fără niciun cost intern.",
     ["Antet cu logo, număr și dată", "Lucrări, subtotal, TVA și total de plată", "Ce include lucrarea și condițiile editabile", "Descărcare PDF A4 sau tipărire direct din aplicație"]),
    ("08-calendar", "Operațiuni", "Calendar lucrări", EXT,
     "Planificarea săptămânală a lucrărilor și a echipelor.",
     ["Lucrările programate din oferte sau adăugate direct", "Asignarea angajaților, cu verificarea suprapunerilor", "Angajații pot cere lucrări; managerul aprobă", "Lucrări de zi și de noapte"]),
    ("09-flota", "Parc auto", "Flotă", OK,
     "Fiecare mașină cu poza ei și cu toate termenele care contează.",
     ["Poză din galerie sau încărcată de pe telefon", "ITP, RCA, rovinietă, revizie – cu zile rămase", "Culori: verde / galben / roșu după urgență", "Kilometraj și stare (activă, în service, inactivă)"]),
    ("10-fisa-masina", "Parc auto", "Fișa mașinii și termene", OK,
     "Termene de orice tip, cu repetare automată – nimic nu se mai uită.",
     ["Tipuri: ITP, RCA, CASCO, rovinietă, revizie, anvelope, rată leasing, extinctor, trusă medicală", "Termen la dată și, opțional, la kilometri", "Repetare lunară, anuală sau la 2 ani", "La rezolvare se creează automat următorul termen"]),
    ("11-angajati", "Personal", "Angajați", DEV,
     "Documentele fiecărui angajat, cu alerte înainte de expirare.",
     ["Permis de conducere, medicina muncii, instructaj SSM/PSI", "Contracte pe perioadă determinată", "Costul real al unui om pe zi lucrată", "Alerte în panoul principal"]),
    ("12-comenzi", "Vânzări", "Comenzi", OK,
     "Comenzi de consumabile și produse pentru clienți.",
     ["Catalog de produse cu preț standard", "Stări: preluată, în pregătire, în livrare, livrată, facturată", "Valoare totală pe comandă"]),
    ("13-utilizatori", "Administrare", "Utilizatori și roluri", OK,
     "Fiecare rol vede exact ce îi trebuie.",
     ["Roluri: administrator, manager, agent, șef echipă, angajat", "Doar administratorul creează și modifică conturi", "Agenții văd doar clienții și ofertele proprii"]),
    ("14-setari", "Administrare", "Setări", DEV,
     "Parametrii fiscali și de cost, într-un singur loc, aplicați automat în calculator.",
     ["TVA, impozit pe profit / micro, dividende, CASS", "Cost personal: salariu, CAM, concedii, grad de ocupare", "Cheltuieli fixe lunare, separat cu / fără TVA", "Risc, comisioane și marja netă țintă"]),
]

CSS = """
@page{size:297mm 210mm;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'DM Sans','Inter',sans-serif;color:#10201A;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.slide{width:297mm;height:210mm;position:relative;overflow:hidden;page-break-after:always;background:#F4F7F5}
.slide:last-child{page-break-after:auto}
.foot{position:absolute;left:14mm;right:14mm;bottom:7mm;display:flex;justify-content:space-between;font-size:8pt;color:#7d8d86}
.eyebrow{font-size:8pt;letter-spacing:.14em;font-weight:700;color:#0B7A55;text-transform:uppercase}
.tag{display:inline-block;padding:1.2mm 3mm;border-radius:99px;font-size:8pt;font-weight:700;margin-top:4mm}
.tag.ok{background:#DCFAE6;color:#067647}.tag.ext{background:#E0EAFF;color:#3538CD}.tag.dev{background:#FEF0C7;color:#B54708}
.content{position:absolute;left:14mm;top:13mm;right:14mm;bottom:15mm;display:flex;gap:9mm}
.txt{width:72mm;flex-shrink:0;display:flex;flex-direction:column}
.txt h2{font-size:22pt;font-weight:800;letter-spacing:-.02em;line-height:1.1;margin-top:2mm}
.txt p{font-size:10.5pt;color:#3d4d46;line-height:1.45;margin-top:4mm}
.txt ul{list-style:none;margin-top:5mm}
.txt li{font-size:9.5pt;line-height:1.35;padding:1.8mm 0 1.8mm 6mm;position:relative;border-bottom:1px solid #E3EAE6}
.txt li:before{content:'';position:absolute;left:0;top:3.2mm;width:2.4mm;height:2.4mm;border-radius:50%;background:#0B7A55}
.num{font-size:40pt;font-weight:800;color:#DDE8E2;line-height:1}
.shot{flex:1;display:flex;align-items:center;justify-content:center;min-width:0}
.shot img{max-width:100%;max-height:100%;border-radius:3mm;box-shadow:0 2mm 8mm rgba(16,32,26,.16);border:1px solid #DDE6E1;background:#fff}
"""


def img(name):
    return f"file://{S/name}.png"


def foot(n):
    return f'<div class="foot"><span>Innova Clean · Business Console · prezentarea interfeței</span><span>Date simulate · pagina {n}</span></div>'


slides = []
# Copertă
slides.append(f'''<div class="slide" style="background:#0F3D2E;color:#fff">
<div style="position:absolute;left:16mm;top:18mm;width:120mm">
<img src="file://{D}/img/innova-clean-logo.png" style="height:17mm;filter:brightness(0) invert(1)">
<div class="eyebrow" style="color:#9ED5BD;margin-top:30mm">Prezentarea aplicației</div>
<div style="font-size:38pt;font-weight:800;line-height:1.05;letter-spacing:-.02em;margin-top:3mm">Innova Clean<br>Business Console</div>
<div style="font-size:13pt;color:#B7D7C9;margin-top:6mm;line-height:1.45">Oferte calculate din costuri reale, clienți, lucrări, flotă și echipă – într-o singură aplicație, pe calculator și pe telefon.</div>
<div style="font-size:9pt;color:#9ED5BD;margin-top:16mm">Decembrie 2026 · toate datele din capturi sunt simulate</div></div>
<img src="{img('01-dashboard')}" style="position:absolute;left:146mm;top:22mm;width:190mm;border-radius:4mm;box-shadow:0 6mm 20mm rgba(0,0,0,.4);transform:rotate(-4deg)">
</div>''')

# Cuprins / module
mods = "".join(f'<div style="background:#fff;border:1px solid #E3EAE6;border-radius:3mm;padding:4mm 5mm"><div class="row" style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:11pt">{t}</b><span style="font-size:8pt;color:#7d8d86">p. {i+3 if i<2 else i+4}</span></div><div style="font-size:8.5pt;color:#5B6B64;margin-top:1.2mm">{p}</div><span class="tag {st[0]}" style="margin-top:2.5mm">{st[1]}</span></div>'
               for i, (_, _, t, st, p, _) in enumerate(SECTIONS))
slides.append(f'''<div class="slide"><div style="position:absolute;left:14mm;top:13mm;right:14mm">
<div class="eyebrow">Ce conține aplicația</div><div style="font-size:24pt;font-weight:800;margin-top:2mm">15 ecrane, de la ofertă la flotă</div>
<div style="font-size:10pt;color:#3d4d46;margin-top:3mm;max-width:210mm">Fiecare pagină din această prezentare arată un ecran al aplicației, completat cu date simulate (firme, persoane și numere de înmatriculare fictive). Eticheta de pe fiecare pagină arată stadiul modulului.</div>
<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:3.5mm;margin-top:7mm">{mods}</div>
<div style="display:flex;gap:8mm;margin-top:6mm;font-size:8.5pt;color:#3d4d46"><span><span class="tag ok" style="margin:0">Funcțional</span> existent în aplicație</span><span><span class="tag ext" style="margin:0">Interfață extinsă propusă</span> funcția există; afișarea grafică e în lucru</span><span><span class="tag dev" style="margin:0">În dezvoltare</span> modul planificat</span></div>
</div>{foot(2)}</div>''')

pg = 3
for i, (name, eb, title, st, p, bullets) in enumerate(SECTIONS):
    lis = "".join(f"<li>{b}</li>" for b in bullets)
    slides.append(f'''<div class="slide"><div class="content"><div class="txt"><div class="num">{i+1:02d}</div><div class="eyebrow" style="margin-top:2mm">{eb}</div><h2>{title}</h2><div><span class="tag {st[0]}">{st[1]}</span></div><p>{p}</p><ul>{lis}</ul></div>
<div class="shot"><img src="{img(name)}"></div></div>{foot(pg)}</div>''')
    pg += 1
    if name == "01-dashboard":
        slides.append(f'''<div class="slide"><div style="position:absolute;left:14mm;top:10mm;right:14mm" class="between"><div class="eyebrow">Panou principal · vedere completă</div></div>
<div style="position:absolute;left:14mm;right:14mm;top:17mm;bottom:15mm;display:flex;justify-content:center"><img src="{img(name)}" style="height:100%;border-radius:3mm;box-shadow:0 2mm 8mm rgba(16,32,26,.16);border:1px solid #DDE6E1"></div>{foot(pg)}</div>''')
        pg += 1

# Mobil
phones = "".join(f'<div style="text-align:center"><div style="width:52mm;height:112mm;border-radius:8mm;background:#10201A;padding:2.6mm;box-shadow:0 4mm 12mm rgba(16,32,26,.25)"><img src="{img(n)}" style="width:100%;height:100%;object-fit:cover;object-position:top;border-radius:7mm"></div><div style="font-size:9.5pt;font-weight:700;margin-top:4mm">{t}</div></div>'
                 for n, t in [("m1-dashboard", "Panou principal"), ("m2-calculator", "Calculator ofertare"), ("m3-flota", "Flotă")])
n = len(SECTIONS) + 4
slides.append(f'''<div class="slide"><div class="content"><div class="txt"><div class="eyebrow">Pe telefon</div><h2>Aceeași aplicație, în buzunar</h2><span class="tag ok">Funcțional</span>
<p>Interfața se adaptează automat ecranului de telefon. Se deschide din browser și se poate adăuga pe ecranul principal, ca o aplicație.</p>
<ul><li>Meniu jos, ușor de folosit cu o mână</li><li>Oferte calculate și salvate direct de la client</li><li>Alertele de flotă și termenele mereu la vedere</li><li>Poze ale mașinilor încărcate din camera telefonului</li></ul></div>
<div class="shot" style="gap:7mm">{phones}</div></div>{foot(n)}</div>''')

# Final
slides.append(f'''<div class="slide" style="background:#0F3D2E;color:#fff"><div style="position:absolute;left:16mm;top:16mm;right:16mm">
<div class="eyebrow" style="color:#9ED5BD">Ce urmează</div><div style="font-size:26pt;font-weight:800;margin-top:2mm">Direcția de dezvoltare</div>
<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5mm;margin-top:10mm">
{''.join(f'<div style="background:#14523d;border-radius:4mm;padding:6mm"><div style="font-size:24pt;font-weight:800;color:#9ED5BD">{a}</div><b style="font-size:12pt;display:block;margin-top:2mm">{b}</b><div style="font-size:9pt;color:#B7D7C9;margin-top:2mm;line-height:1.45">{c}</div></div>' for a,b,c in [
("1","Stabilitate și siguranță","Versiune unică online, backup zilnic, medii separate de test și producție."),
("2","Prețuri pe costuri reale","Cost personal calculat automat, cheltuieli fixe și cost flotă pe km legate de calculator."),
("3","Echipă și operațiuni","Modulul Angajați, pontaje, notificări pentru termene, marja reală pe fiecare lucrare."),
("4","Director financiar AI","Import extrase bancare, clasificare cheltuieli, cash-flow și rapoarte – doar citire.")])}
</div>
<img src="file://{D}/img/innova-clean-logo.png" style="height:13mm;filter:brightness(0) invert(1);position:absolute;left:0;top:150mm">
<div style="position:absolute;right:0;top:154mm;font-size:9pt;color:#9ED5BD">Toate datele din această prezentare sunt simulate.</div></div></div>''')

html = f'<!doctype html><html lang="ro"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{"".join(slides)}</body></html>'
(D / "prezentare.html").write_text(html)


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page()
        await pg.goto(f"file://{D/'prezentare.html'}")
        await pg.wait_for_timeout(800)
        await pg.pdf(path=str(D / "Innova Clean - Prezentare aplicatie.pdf"), width="297mm", height="210mm", print_background=True, prefer_css_page_size=True)
        await b.close()

asyncio.run(main())
print(len(slides), "pagini")
