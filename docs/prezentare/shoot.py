import asyncio, pathlib
from playwright.async_api import async_playwright
H=pathlib.Path('html'); S=pathlib.Path('shots'); S.mkdir(exist_ok=True)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for line in open('list.txt'):
            n,h=line.split(); pg=await b.new_page(viewport={'width':1440,'height':int(h)},device_scale_factor=2)
            await pg.goto(f'file://{(H/(n+".html")).resolve()}'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=str(S/(n+'.png')),full_page=True); await pg.close()
        for n in ['m1-dashboard','m2-calculator','m3-flota']:
            pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=3)
            await pg.goto(f'file://{(H/(n+".html")).resolve()}'); await pg.wait_for_timeout(300)
            await pg.screenshot(path=str(S/(n+'.png'))); await pg.close()
        await b.close()
asyncio.run(main())
