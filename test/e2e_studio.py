#!/usr/bin/env python3
"""
dsh-lifiui — 单文件版工坊的端到端回归测试（v0.5.0 · 6 页签 · 需要 playwright + chromium）

    python3 test/e2e_studio.py dist/dsh-lifiui-0.5.0-studio.html [截图输出目录]

覆盖：
  1. 五个主题 × 浅/深 切换，预览不透明、元信息更新、截图
  2. 方案条：模式切换（插件默认 → 简单自定义 → 完全自定义）、配置器主色/圆角/密度、代码页签
  3. 控件定制：7 组 / 80 控件、搜索过滤、选中切换、滑杆调参即时生效、有框/无框/可换图提示、套用到全部
  4. 图片裁剪弹窗：上传 PNG → 裁剪（比例 / 缩放 / 拖拽）→ 写入控件图片槽与方案页面背景图
  5. 保存并启用 → localStorage 方案库持久化 → 刷新后保留
  6. 创意工坊：内置精选 8 套、复制为我的方案、重命名、导出 .lifiskin.json、导入、删除二次确认、启用
  7. 导出脚手架：列出 7 个文件、下载 zip、解压校验文件齐全、含控件覆盖、node --check 通过
  8. 自检清单跨刷新持久化
  9. 420px 窄屏无横向溢出（风格范本 / 控件定制 / 创意工坊）
 10. 全程 0 console/page 错误
"""
import asyncio
import json
import os
import struct
import subprocess
import sys
import zlib
import zipfile
from playwright.async_api import async_playwright

STYLES = ['modern', 'retro', 'minimal', 'glass', 'terminal', 'pixel']


def make_png(path, w=320, h=200):
    rows = bytearray()
    for y in range(h):
        rows.append(0)
        for x in range(w):
            rows += bytes(((x * 255) // w, (y * 255) // h, 140, 255))
    def chunk(t, d):
        return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xFFFFFFFF)
    ihdr = struct.pack('>IIBBBBB', w, h, 8, 6, 0, 0, 0)
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', ihdr) + chunk(b'IDAT', zlib.compress(bytes(rows))) + chunk(b'IEND', b'')
    with open(path, 'wb') as f:
        f.write(png)


async def main():
    html = sys.argv[1]
    out_dir = sys.argv[2] if len(sys.argv) > 2 else '/tmp/dsh-lifiui-shots'
    os.makedirs(out_dir, exist_ok=True)
    url = 'file://' + os.path.abspath(html)
    png_path = os.path.join(out_dir, 'crop-src.png')
    make_png(png_path)
    failures = []

    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path='/usr/local/bin/chromium', args=['--no-sandbox'])
        ctx = await browser.new_context(viewport={'width': 1280, 'height': 900}, accept_downloads=True)
        page = await ctx.new_page()
        errors = []
        page.on('console', lambda m: errors.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
        await page.goto(url, wait_until='networkidle')

        # ---------- 0. 标题 & 页签 ----------
        if '插件工坊' not in await page.title():
            failures.append('title mismatch')
        tabs = await page.locator('.lifi-tab').all_inner_texts()
        if len(tabs) != 6:
            failures.append('tab count != 6: %s' % tabs)

        # ---------- 1. 六套主题 × 两套主题色 ----------
        for sid in STYLES:
            await page.locator(f'.lifi-style-card[data-style="{sid}"]').click()
            for theme in ['light', 'dark']:
                await page.locator(f'[data-theme-val="{theme}"]').click()
                await page.wait_for_timeout(120)
                meta = await page.locator('[data-preview-meta]').inner_text()
                if ('深色' if theme == 'dark' else '浅色') not in meta:
                    failures.append(f'{sid}/{theme}: meta not updated: {meta}')
                preview = page.locator('[data-preview]')
                bg = await preview.evaluate("el => getComputedStyle(el).backgroundColor")
                if bg in ('rgba(0, 0, 0, 0)', 'transparent', ''):
                    failures.append(f'{sid}/{theme}: preview background transparent')
                await preview.screenshot(path=os.path.join(out_dir, f'style-{sid}-{theme}.png'))

        # ---------- 2. 配置器：主色 / 圆角 / 密度 / 模式 ----------
        await page.locator('.lifi-style-card[data-style="modern"]').click()
        await page.locator('[data-accent]').nth(1).click()
        await page.wait_for_timeout(80)
        accent = await page.locator('[data-preview]').evaluate("el => getComputedStyle(el).getPropertyValue('--lifi-accent').trim()")
        if accent != '#7c3aed':
            failures.append('accent override not applied: ' + accent)
        await page.locator('[data-radius]').evaluate("el => { el.value = '1.5'; el.dispatchEvent(new Event('input', { bubbles: true })) }")
        await page.wait_for_timeout(80)
        meta = await page.locator('[data-preview-meta]').inner_text()
        if '1.5' not in meta:
            failures.append('radius scale not applied: ' + meta)
        radius = await page.locator('.lifi-s-card').first.evaluate("el => getComputedStyle(el).borderRadius")
        if radius == '12px':
            failures.append('radius css var did not change card border-radius: ' + radius)
        await page.locator('[data-accent-reset]').click()
        # default mode: no border/font sliders, has note
        if await page.locator('[data-border]').count() != 0:
            failures.append('default mode should not show border slider')
        if await page.locator('.lifi-config-note').count() < 1:
            failures.append('default mode note missing')
        # switch to simple
        await page.locator('[data-mode-val="simple"]').click()
        await page.wait_for_timeout(120)
        if await page.locator('[data-border]').count() != 1 or await page.locator('[data-font]').count() != 1:
            failures.append('simple mode should show border/font sliders')
        if await page.locator('[data-cfg-color]').count() != 0:
            failures.append('simple mode should not show full color pickers')
        # switch to full
        await page.locator('[data-mode-val="full"]').click()
        await page.wait_for_timeout(120)
        if await page.locator('[data-cfg-color]').count() != 3:
            failures.append('full mode should show 3 scheme color pickers: %d' % await page.locator('[data-cfg-color]').count())

        # code box tabs
        await page.locator('.lifi-code-tab[data-code="json"]').click()
        if '"themes"' not in await page.locator('[data-code-pre]').inner_text():
            failures.append('tokens.json tab not rendered')
        await page.locator('.lifi-code-tab[data-code="client"]').click()
        if '__ModuleLoader__' not in await page.locator('[data-code-pre]').inner_text():
            failures.append('client skeleton tab not rendered')
        await page.locator('.lifi-code-tab[data-code="controls"]').click()
        if '.lifi-ctl-button' not in await page.locator('[data-code-pre]').inner_text():
            failures.append('controls.css tab not rendered')
        await page.locator('.lifi-code-tab[data-code="css"]').click()

        # ---------- 3. 控件定制 ----------
        await page.locator('.lifi-tab[data-tab="controls"]').click()
        await page.wait_for_timeout(150)
        if await page.locator('.lifi-ctl-group').count() != 7:
            failures.append('ctl groups != 7: %d' % await page.locator('.lifi-ctl-group').count())
        if await page.locator('[data-ctl-pick]').count() != 80:
            failures.append('ctl picks != 80: %d' % await page.locator('[data-ctl-pick]').count())
        # search filter
        await page.locator('[data-ctl-search]').fill('图表')
        await page.wait_for_timeout(100)
        n_chart = await page.locator('[data-ctl-pick]').count()
        if n_chart < 5 or n_chart >= 80:
            failures.append('search filter abnormal: %d' % n_chart)
        await page.locator('[data-ctl-search]').fill('')
        await page.wait_for_timeout(100)
        # select button & edit
        await page.locator('[data-ctl-pick="button"]').click()
        await page.wait_for_timeout(100)
        fields = await page.eval_on_selector_all('[data-ctl-field]', 'els => els.map(e => e.dataset.ctlField)')
        for f in ['radius', 'borderWidth', 'fontScale', 'fontSize', 'textOpacity', 'opacity']:
            if f not in fields:
                failures.append('full-mode field missing: ' + f)
        # framed button → bgColor picker + bg image field
        if await page.locator('[data-ctl-color="bgColor"]').count() != 1:
            failures.append('framed button should expose bgColor')
        if await page.locator('[data-ctl-pick-image="bgImage"]').count() != 1:
            failures.append('framed button should expose bgImage upload')
        await page.locator('[data-ctl-field="radius"]').evaluate("el => { el.value = '26'; el.dispatchEvent(new Event('input', { bubbles: true })) }")
        await page.locator('[data-ctl-field="fontSize"]').evaluate("el => { el.value = '17'; el.dispatchEvent(new Event('input', { bubbles: true })) }")
        await page.locator('[data-ctl-color="bgColor"]').evaluate("el => { el.value = '#ffeeaa'; el.dispatchEvent(new Event('change', { bubbles: true })) }")
        await page.wait_for_timeout(150)
        st = await page.locator('#lifi-ctl-stage .lifi-ctl-button').first.evaluate("el => { const c = getComputedStyle(el); return { r: c.borderRadius, fs: c.fontSize, bg: c.backgroundColor } }")
        if st['r'] != '26px':
            failures.append('ctl stage radius not applied: %s' % st)
        if st['fs'] != '17px':
            failures.append('ctl stage fontSize not applied: %s' % st)
        if st['bg'] != 'rgb(255, 238, 170)':
            failures.append('ctl stage bgColor not applied: %s' % st)
        # stage theme toggle
        await page.locator('[data-ctl-theme="dark"]').click()
        await page.wait_for_timeout(100)
        stage_bg = await page.locator('#lifi-ctl-stage').evaluate("el => getComputedStyle(el).backgroundColor")
        if stage_bg in ('rgba(0, 0, 0, 0)', 'transparent'):
            failures.append('ctl stage dark theme background transparent')
        await page.locator('#lifi-ctl-stage').screenshot(path=os.path.join(out_dir, 'controls-stage-button.png'))
        # unframed control → hint
        await page.locator('[data-ctl-pick="link"]').click()
        await page.wait_for_timeout(100)
        ed = await page.locator('[data-ctl-editor]').inner_text()
        if '不是有框控件' not in ed:
            failures.append('unframed control should explain no bg/bgColor')
        # ---------- 4a. icon-button 图片裁剪 ----------
        await page.locator('[data-ctl-pick="icon-button"]').click()
        await page.wait_for_timeout(100)
        async with page.expect_file_chooser() as fc:
            await page.locator('[data-ctl-pick-image="image"]').click()
        chooser = await fc.value
        await chooser.set_files(png_path)
        await page.wait_for_selector('[data-crop-modal]:not([hidden])')
        await page.wait_for_timeout(100)
        await page.locator('[data-crop-modal] [data-ratio="1"]').click()
        await page.locator('[data-crop-zoom]').evaluate("el => { el.value = '1.4'; el.dispatchEvent(new Event('input', { bubbles: true })) }")
        box = await page.locator('[data-crop-canvas]').bounding_box()
        await page.mouse.move(box['x'] + box['width'] / 2, box['y'] + box['height'] / 2)
        await page.mouse.down()
        await page.mouse.move(box['x'] + box['width'] / 2 + 24, box['y'] + box['height'] / 2 + 10)
        await page.mouse.up()
        await page.locator('[data-crop-modal]').screenshot(path=os.path.join(out_dir, 'crop-modal.png'))
        await page.locator('[data-crop-ok]').click()
        await page.wait_for_timeout(200)
        if await page.locator('[data-crop-modal]:not([hidden])').count() != 0:
            failures.append('crop modal did not close after OK')
        img_state = await page.evaluate("JSON.parse(localStorage.getItem('dsh-lifiui:single')).controls['icon-button']")
        if not (img_state and img_state.get('image', {}).get('src', '').startswith('data:image/')):
            failures.append('icon-button image not stored: %s' % str(img_state)[:120])
        has_slot_bg = await page.locator('#lifi-ctl-stage .lifi-ctl-icon-button .lifi-ctl-img').first.evaluate("el => getComputedStyle(el).backgroundImage")
        if 'data:image' not in has_slot_bg:
            failures.append('icon-button .lifi-ctl-img not painted: ' + has_slot_bg[:60])
        await page.locator('#lifi-ctl-stage').screenshot(path=os.path.join(out_dir, 'controls-stage-icon-button.png'))

        # ---------- 4b. 方案级页面背景图 ----------
        await page.locator('.lifi-tab[data-tab="styles"]').click()
        await page.wait_for_timeout(120)
        async with page.expect_file_chooser() as fc:
            await page.locator('[data-bgimage-pick]').click()
        chooser = await fc.value
        await chooser.set_files(png_path)
        await page.wait_for_selector('[data-crop-modal]:not([hidden])')
        await page.wait_for_timeout(100)
        await page.locator('[data-crop-ok]').click()
        await page.wait_for_timeout(200)
        pv_bg = await page.locator('[data-preview]').evaluate("el => getComputedStyle(el).backgroundImage")
        if 'data:image' not in pv_bg:
            failures.append('scheme bgImage not painted on preview: ' + pv_bg[:60])
        await page.locator('[data-preview]').screenshot(path=os.path.join(out_dir, 'preview-with-bgimage.png'))

        # ---------- 5. 保存并启用 + 刷新持久化 ----------
        await page.locator('[data-scheme-save]').click()
        await page.wait_for_timeout(250)
        msg = await page.locator('[data-scheme-msg]').inner_text()
        if '已保存并启用' not in msg:
            failures.append('save message missing: ' + msg)
        ws = await page.evaluate("JSON.parse(localStorage.getItem('dsh-lifiui:workshop'))")
        if not ws or ws['schemes'][0]['mode'] != 'full':
            failures.append('workshop not persisted: %s' % str(ws)[:120])
        saved_ctl = ws['schemes'][0]['controls']
        if saved_ctl.get('button', {}).get('radius') != 26 or 'icon-button' not in saved_ctl:
            failures.append('saved controls incomplete: %s' % str(saved_ctl)[:160])
        await page.reload(wait_until='networkidle')
        await page.wait_for_timeout(250)
        meta = await page.locator('[data-preview-meta]').inner_text()
        if '完全自定义' not in meta or '×1.5' not in meta:
            failures.append('state not restored after reload: ' + meta)
        pv_bg2 = await page.locator('[data-preview]').evaluate("el => getComputedStyle(el).backgroundImage")
        if 'data:image' not in pv_bg2:
            failures.append('bgImage lost after reload')

        # ---------- 6. 创意工坊 ----------
        await page.locator('.lifi-tab[data-tab="workshop"]').click()
        await page.wait_for_timeout(150)
        mine0 = await page.locator('[data-ws-mine] .lifi-ws-card').count()
        gal = await page.locator('[data-ws-gallery] .lifi-ws-card').count()
        if gal != 8:
            failures.append('gallery count != 8: %d' % gal)
        # copy first gallery scheme
        await page.locator('[data-ws-gallery] .lifi-ws-card').first.locator('[data-gal-copy]').click()
        await page.wait_for_timeout(250)
        mine1 = await page.locator('[data-ws-mine] .lifi-ws-card').count()
        if mine1 != mine0 + 1:
            failures.append('gallery copy did not add scheme: %d → %d' % (mine0, mine1))
        # rename the copied scheme (last card)
        last = page.locator('[data-ws-mine] .lifi-ws-card').last
        new_name = '我的赛博方案'
        await last.locator('[data-ws-rename]').fill(new_name)
        await last.locator('[data-ws-rename]').dispatch_event('change')
        await page.wait_for_timeout(200)
        # export copied scheme
        async with page.expect_download() as dl_info:
            await last.locator('[data-ws-export]').click()
        dl = await dl_info.value
        exp_path = os.path.join(out_dir, 'exported.lifiskin.json')
        await dl.save_as(exp_path)
        pack = json.load(open(exp_path, encoding='utf-8'))
        if pack.get('kind') != 'dsh-lifiui-skin' or pack['scheme']['name'] != new_name:
            failures.append('exported lifiskin pack unexpected: %s' % json.dumps(pack)[:160])
        # import it back (name collision → suffix)
        await page.locator('[data-ws-file]').set_input_files(exp_path)
        await page.wait_for_timeout(300)
        mine2 = await page.locator('[data-ws-mine] .lifi-ws-card').count()
        if mine2 != mine1 + 1:
            failures.append('import did not add scheme: %d → %d' % (mine1, mine2))
        names = await page.locator('[data-ws-mine] .lifi-ws-name').evaluate_all('els => els.map(e => e.value)')
        if new_name not in names or (new_name + ' 2') not in names:
            failures.append('imported scheme name suffix missing: %s' % names)
        # enable the copied scheme (card whose name == new_name)
        card = page.locator('[data-ws-mine] .lifi-ws-card', has=page.locator(f'input[data-ws-rename][value="{new_name}"]')).first
        if await card.count() == 0:
            card = page.locator('[data-ws-mine] .lifi-ws-card').nth(mine0)
        await card.locator('[data-ws-enable]').click()
        await page.wait_for_timeout(300)
        ws2 = await page.evaluate("JSON.parse(localStorage.getItem('dsh-lifiui:workshop'))")
        active_name = [s['name'] for s in ws2['schemes'] if s['id'] == ws2['activeId']]
        if active_name != [new_name]:
            failures.append('enable did not switch activeId: %s' % active_name)
        # delete arm → cancel → confirm
        page.once('dialog', lambda d: asyncio.ensure_future(d.dismiss()))
        first_card = page.locator('[data-ws-mine] .lifi-ws-card').first
        await first_card.locator('[data-ws-del]').click()
        await page.wait_for_timeout(100)
        if await page.locator('[data-ws-del-confirm]').count() != 1:
            failures.append('delete confirm not armed')
        await page.locator('[data-ws-del-cancel]').click()
        await page.wait_for_timeout(100)
        before_del = await page.locator('[data-ws-mine] .lifi-ws-card').count()
        await page.locator('[data-ws-mine] .lifi-ws-card').last.locator('[data-ws-del]').click()
        await page.locator('[data-ws-del-confirm]').click()
        await page.wait_for_timeout(300)
        after_del = await page.locator('[data-ws-mine] .lifi-ws-card').count()
        if after_del != before_del - 1:
            failures.append('delete confirm did not remove scheme: %d → %d' % (before_del, after_del))
        await page.screenshot(path=os.path.join(out_dir, 'workshop-tab.png'), full_page=True)

        # ---------- 7. 导出脚手架 ----------
        # 切回第一套方案（完全自定义、带按钮圆角 26 / 底色 / 控件图片）作为当前编辑方案
        await page.locator('.lifi-tab[data-tab="styles"]').click()
        await page.wait_for_timeout(120)
        opts = await page.locator('[data-scheme-select] option').evaluate_all('els => els.map(e => ({ v: e.value, t: e.textContent }))')
        first_opt = [o for o in opts if '我的预设' in o['t']]
        if not first_opt:
            failures.append('original scheme not in select: %s' % opts)
        else:
            await page.locator('[data-scheme-select]').select_option(first_opt[0]['v'])
            await page.wait_for_timeout(200)
        await page.locator('.lifi-tab[data-tab="export"]').click()
        await page.wait_for_timeout(150)
        await page.locator('#lifi-pkg').fill('My Toolkit')
        await page.locator('#lifi-dn').fill('我的工具箱')
        await page.locator('#lifi-pt').fill('工具箱设置')
        files = await page.locator('[data-export-files] li').count()
        if files != 8:  # 7 files + 1 total row
            failures.append('export file list count != 8: %d' % files)
        note = await page.locator('[data-exp-scheme]').inner_text()
        if '将写入方案' not in note:
            failures.append('export scheme note missing: ' + note)
        async with page.expect_download() as dl_info:
            await page.locator('[data-export]').click()
        dl = await dl_info.value
        zip_path = os.path.join(out_dir, 'exported.zip')
        await dl.save_as(zip_path)
        with zipfile.ZipFile(zip_path) as z:
            names = sorted(z.namelist())
            print('zip entries:', names)
            if len(names) != 7 or not all(n.startswith('dsh-my-toolkit/') for n in names):
                failures.append('zip entries unexpected: %s' % names)
            if 'dsh-my-toolkit/controls.css' not in names:
                failures.append('zip missing controls.css')
            z.extractall(os.path.join(out_dir, 'exported'))
        base = os.path.join(out_dir, 'exported', 'dsh-my-toolkit')
        for f in ['index.js', 'client.js']:
            r = subprocess.run(['node', '--check', os.path.join(base, f)], capture_output=True, text=True)
            if r.returncode != 0:
                failures.append(f'exported {f} syntax error: {r.stderr[:200]}')
        controls_css = open(os.path.join(base, 'controls.css'), encoding='utf-8').read()
        if '!important' not in controls_css or '.lifi-ctl-button' not in controls_css:
            failures.append('exported controls.css missing scheme overrides / base skin')
        client_js = open(os.path.join(base, 'client.js'), encoding='utf-8').read()
        if 'data-lifi-skin' not in client_js or 'lifi-ctl lifi-ctl-button' not in client_js:
            failures.append('exported client.js missing skin interface markers')
        if 'border-radius: 26px !important' not in client_js:
            failures.append('exported client.js missing button radius override')
        manifest = json.load(open(os.path.join(base, 'package.json'), encoding='utf-8'))
        if manifest.get('lifiui', {}).get('skin') is not True:
            failures.append('exported package.json missing lifiui.skin')
        # style mismatch note
        await page.locator('#lifi-style').select_option('retro')
        await page.wait_for_timeout(120)
        if '不同' not in await page.locator('[data-exp-scheme]').inner_text():
            failures.append('style mismatch note missing')
        await page.locator('#lifi-style').select_option('modern')
        await page.wait_for_timeout(100)

        # ---------- 7b. v0.5 专属选项 + 主题 × 控件适配层 ----------
        await page.locator('.lifi-tab[data-tab="controls"]').click()
        await page.wait_for_timeout(150)
        xn = await page.locator('.lifi-ctl-xn').count()
        if xn != 28:
            failures.append('controls with extras badge != 28: %d' % xn)
        await page.locator('[data-ctl-pick="heatmap"]').click()
        await page.wait_for_timeout(150)
        secs = await page.locator('[data-ctl-editor] .lifi-cf-sec').count()
        if secs != 5:
            failures.append('full-mode editor sections != 5: %d' % secs)
        ed_text = await page.locator('[data-ctl-editor]').inner_text()
        for title in ['基础尺寸', '专属样式', '颜色与透明', '阴影', '图片与背景']:
            if title not in ed_text:
                failures.append('editor section missing: ' + title)
        if await page.locator('[data-ctl-color="borderColor"]').count() != 1:
            failures.append('borderColor field missing')
        if await page.locator('[data-ctl-extra="shadow"]').count() != 1:
            failures.append('shadow select missing')
        if await page.locator('[data-ctl-extra="pattern"]').count() != 1:
            failures.append('heatmap pattern select missing')
        if await page.locator('[data-ctl-pick-image="patternImage"]').count() != 0:
            failures.append('patternImage should be hidden when pattern != image')
        await page.locator('[data-ctl-extra="pattern"]').evaluate("el => { el.value = 'image'; el.dispatchEvent(new Event('change', { bubbles: true })) }")
        await page.wait_for_timeout(150)
        if await page.locator('[data-ctl-pick-image="patternImage"]').count() != 1:
            failures.append('patternImage picker not shown after pattern=image')
        async with page.expect_file_chooser() as fc:
            await page.locator('[data-ctl-pick-image="patternImage"]').click()
        chooser = await fc.value
        await chooser.set_files(png_path)
        await page.wait_for_selector('[data-crop-modal]:not([hidden])')
        await page.wait_for_timeout(120)
        ratio_sel = await page.locator('[data-crop-modal] [data-ratio].is-active, [data-crop-modal] [data-ratio][aria-pressed="true"]').first.get_attribute('data-ratio')
        if ratio_sel not in (None, '1'):
            failures.append('patternImage crop default ratio not 1:1: %s' % ratio_sel)
        await page.locator('[data-crop-ok]').click()
        await page.wait_for_timeout(250)
        hm = await page.evaluate("(JSON.parse(localStorage.getItem('dsh-lifiui:single')).controls || {}).heatmap || {}")
        if hm.get('pattern') != 'image' or not (hm.get('patternImage') or {}).get('src', '').startswith('data:image/'):
            failures.append('heatmap image pattern not stored: %s' % str(hm)[:140])
        cell_bg = await page.locator('#lifi-ctl-stage .lifi-ctl-heatmap i').first.evaluate("el => getComputedStyle(el).backgroundImage")
        if 'data:image' not in cell_bg:
            failures.append('heatmap cell not painted with image pattern: ' + cell_bg[:60])
        await page.locator('[data-ctl-extra="cellShape"]').evaluate("el => { el.value = 'square'; el.dispatchEvent(new Event('change', { bubbles: true })) }")
        await page.locator('[data-ctl-extra="cellSize"]').evaluate("el => { el.value = '18'; el.dispatchEvent(new Event('input', { bubbles: true })) }")
        await page.wait_for_timeout(180)
        cell = await page.locator('#lifi-ctl-stage .lifi-ctl-heatmap i').first.evaluate("el => { const c = getComputedStyle(el); return { w: c.width, r: c.borderRadius } }")
        if cell['w'] != '18px' or cell['r'] != '0px':
            failures.append('heatmap cellSize/cellShape not applied: %s' % cell)
        await page.locator('#lifi-ctl-stage').screenshot(path=os.path.join(out_dir, 'controls-stage-heatmap-image.png'))
        # 主题 × 控件适配层：按钮在 6 套主题下观感各不相同
        sigs = {}
        for sid in STYLES:
            await page.locator('.lifi-tab[data-tab="styles"]').click()
            await page.wait_for_timeout(120)
            await page.locator(f'.lifi-style-card[data-style="{sid}"]').click()
            await page.wait_for_timeout(120)
            await page.locator('.lifi-tab[data-tab="controls"]').click()
            await page.wait_for_timeout(120)
            await page.locator('[data-ctl-pick="button"]').click()
            await page.wait_for_timeout(120)
            if await page.locator('[data-ctl-reset]').count():
                await page.locator('[data-ctl-reset]').click()
                await page.wait_for_timeout(120)
            st = await page.locator('#lifi-ctl-stage .lifi-ctl-button').first.evaluate("el => { const c = getComputedStyle(el); return [c.borderRadius, c.boxShadow, c.borderTopWidth, c.fontFamily.slice(0, 18), c.backgroundImage.slice(0, 24), c.backgroundColor].join('|') }")
            sigs[sid] = st
            await page.locator('#lifi-ctl-stage').screenshot(path=os.path.join(out_dir, f'controls-stage-button-{sid}.png'))
        if len(set(sigs.values())) != len(STYLES):
            failures.append('theme control adapters not distinct: %s' % sigs)
        if 'none' not in sigs['minimal'].split('|')[1] or sigs['pixel'].split('|')[0] != '0px' or 'none' not in sigs['terminal'].split('|')[1] or sigs['pixel'].split('|')[1] == 'none' or sigs['retro'].split('|')[0] != '2px':
            failures.append('theme adapter signature unexpected: %s' % sigs)

        # ---------- 8. 自检清单持久化 ----------
        await page.locator('.lifi-tab[data-tab="checklist"]').click()
        total = await page.locator('[data-check]').count()
        if total < 30:
            failures.append('checklist items too few: %d' % total)
        await page.locator('[data-check="pkg-name"]').check()
        await page.reload(wait_until='networkidle')
        await page.locator('.lifi-tab[data-tab="checklist"]').click()
        if not await page.locator('[data-check="pkg-name"]').is_checked():
            failures.append('checklist state not persisted')
        await page.screenshot(path=os.path.join(out_dir, 'checklist-tab.png'), full_page=True)

        # ---------- 9. 窄屏无横向溢出 ----------
        await page.set_viewport_size({'width': 420, 'height': 900})
        for tab in ['styles', 'controls', 'workshop']:
            await page.locator(f'.lifi-tab[data-tab="{tab}"]').click()
            await page.wait_for_timeout(200)
            overflow = await page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            if overflow > 2:
                failures.append(f'mobile overflow on {tab}: {overflow}')
            await page.screenshot(path=os.path.join(out_dir, f'mobile-{tab}.png'), full_page=True)

        if errors:
            failures.append('page errors: ' + '; '.join(errors[:5]))
        await browser.close()

    if failures:
        print('FAIL')
        for f in failures:
            print(' -', f)
        sys.exit(1)
    print('PASS — studio e2e ok (v0.5.0, 6 tabs), screenshots in', out_dir)


asyncio.run(main())