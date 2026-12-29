#!/usr/bin/env python3
"""真实 DSH 宿主沙箱验收（v0.5.0）

前置：
  1. DSH_HOME=/tmp/dsh-test-home，web profile 里已 add 本插件 + 一个按 lifiui_scaffold 生成的声明了样式接口的插件（dsh-skin-demo）
  2. 该 DSH_HOME 的方案库里已启用一套完全自定义方案（见 test/README 或 CHANGELOG 的实测记录 /
     用 node 脚本写入 workshop.json：button { radius:30, borderWidth:3, fontSize:16, textColor:'#ffeedd', bgColor:'#1e3a8a' }）
  3. 启动：dsh web --port 38123 --no-open，日志里能拿到带 token 的地址

用法：
  python3 test/e2e_dsh_host.py "http://127.0.0.1:38123/?token=..." /tmp/dsh-shots-v03/dsh

验收点：
  A. 宿主设置里出现「插件工坊」与演示插件两个入口；工坊 6 个页签、6 套主题卡片（含 pixel）、方案条、当前启用方案（沙箱实测方案 · 完全自定义）加载正确
  B. 控件定制页目录 80 项、28 个「专N」徽标；选中 button 后舞台按钮已按方案覆盖（radius 30px / bg rgb(30,58,138) / font 16px）；热力图完全自定义为 5 级分区且含「点阵形态」专属选项
  C. 控件定制里改 radius=40、bgColor=#0a7d32 → 保存并启用 → window.LifiUI.getScheme() 与落盘 GET /workshop 一致
  D. 新开标签页（整页重载）打开发示插件设置页：根元素带 data-lifi-skin，按钮计算样式 = 40px / rgb(10,125,50)（初始静态 CSS 即来自方案）
  E. 在工坊标签页把 button 改成 radius=18、bgColor=#7c3aed 保存 → 演示插件标签页不刷新、~1.5s 内自动同步为 18px / rgb(124,58,237)
  F. /dsh-lifiui/skin.css 200 text/css（含方案覆盖）、/skin.json 200 JSON（activeScheme=沙箱实测方案）、/health 含 controls:80
  G. 全程两个页面 0 条 console error / pageerror
"""
import sys, time, json

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:38123/?token="
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/dsh-shots-v03/dsh"

import os
os.makedirs(OUT, exist_ok=True)

results = []
def check(name, cond, extra=""):
    results.append((name, bool(cond), extra))
    print(("  PASS " if cond else "  FAIL ") + name + (("  — " + str(extra)) if extra else ""))

def open_settings(pg, url, settings_name=None):
    def dismiss_dialogs(pg):
        # 新版 DSH 首次打开会依次弹 Preview Notice（Continue）与 Get started（Close 图标按钮）
        for _ in range(8):
            dlg = pg.locator("dialog:visible, [role=dialog]:visible")
            if dlg.count() == 0:
                return
            first = dlg.first
            done = False
            for label in ("Continue", "Close", "Skip", "Got it"):
                btn = first.get_by_role("button", name=label, exact=True)
                if btn.count():
                    btn.first.click()
                    done = True
                    break
            if not done:
                pg.keyboard.press("Escape")
            pg.wait_for_timeout(700)

    pg.goto(url, wait_until="domcontentloaded")
    pg.wait_for_timeout(3500)
    dismiss_dialogs(pg)
    pg.wait_for_timeout(400)
    dismiss_dialogs(pg)
    pg.get_by_text("More", exact=True).last.click()
    pg.wait_for_timeout(700)
    pg.get_by_role("menuitem", name="Settings").click()
    pg.wait_for_timeout(1200)
    if settings_name:
        pg.get_by_text(settings_name, exact=True).first.click()
        pg.wait_for_timeout(2500)

def set_range(pg, field, value):
    pg.eval_on_selector(f'[data-ctl-field="{field}"]', "(e, v) => { e.value = String(v); e.dispatchEvent(new Event('input', { bubbles: true })) }", value)

def set_color(pg, field, value):
    pg.eval_on_selector(f'[data-ctl-color="{field}"]', "(e, v) => { e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })) }", value)

def demo_metrics(pg):
    return pg.evaluate("""() => {
      const root = document.querySelector('[data-lifi-skin]');
      const btn = root ? root.querySelector('.lifi-ctl-button') : null;
      const cs = btn ? getComputedStyle(btn) : null;
      const sc = window.LifiUI ? window.LifiUI.getScheme() : null;
      return {
        hasRoot: !!root, rootCls: root ? root.className : '', rootTheme: root ? root.getAttribute('data-theme') : null,
        radius: cs ? cs.borderRadius : null, bg: cs ? cs.backgroundColor : null, font: cs ? cs.fontSize : null, color: cs ? cs.color : null,
        schemeBtn: sc && sc.controls && sc.controls.button ? sc.controls.button : null, schemeName: sc ? sc.name : null, schemeMode: sc ? sc.mode : null,
      };
    }""")

def main():
    from playwright.sync_api import sync_playwright
    errors = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox"])
        ctx = b.new_context(viewport={"width": 1440, "height": 900})

        pgA = ctx.new_page()
        pgA.on("console", lambda m: errors.append("A " + m.type + ": " + m.text) if m.type == "error" else None)
        pgA.on("pageerror", lambda e: errors.append("A pageerror: " + str(e)))

        print("[A] 工坊加载")
        open_settings(pgA, BASE, "插件工坊")
        pgA.wait_for_timeout(1500)
        pgA.screenshot(path=OUT + "/dsh-01-workshop-styles.png")
        check("工坊挂载 .lifi-app", pgA.locator(".lifi-app").count() == 1)
        tabs = pgA.eval_on_selector_all(".lifi-app [data-tab]", "els=>els.map(e=>e.getAttribute('data-tab'))")
        check("6 个页签", tabs == ["styles", "controls", "workshop", "rules", "checklist", "export"], tabs)
        check("版本徽标匹配 package.json", ("v" + json.load(open(os.path.join(os.path.dirname(__file__), "..", "package.json"), encoding="utf-8"))["version"]) in pgA.inner_text(".lifi-ver"))
        sel_txt = pgA.eval_on_selector("[data-scheme-select]", "e=>e.options[e.selectedIndex].textContent")
        check("方案下拉选中「沙箱实测方案」", "沙箱实测方案" in sel_txt, sel_txt)
        pressed = pgA.eval_on_selector_all("[data-ctl-mode-val]", "els=>els.filter(e=>e.getAttribute('aria-pressed')==='true').map(e=>e.getAttribute('data-ctl-mode-val'))")
        check("模式分段=完全自定义(full)", pressed == ["full"], pressed)
        meta = pgA.inner_text("[data-preview-meta]")
        pname = pgA.inner_text("[data-preview-name]")
        check("预览标题=复古风·Retro，元信息=完全自定义 + 倍率", ("复古风" in pname) and ("完全自定义" in meta) and ("×1.1" in meta) and ("×1.2" in meta), pname + " | " + meta)
        main_btn = pgA.evaluate("()=>{const b=document.querySelector('.lifi-main .lifi-ctl-button');const c=b?getComputedStyle(b):null;return c?{r:c.borderRadius,bg:c.backgroundColor,f:c.fontSize}:null}")
        check("主预览按钮套用方案覆盖(30px/#1e3a8a/16px)", main_btn and main_btn["r"] == "30px" and main_btn["bg"] == "rgb(30, 58, 138)" and main_btn["f"] == "16px", main_btn)
        cards = pgA.eval_on_selector_all(".lifi-style-card", "els=>els.map(e=>e.getAttribute('data-style'))")
        check("6 套主题卡片含 pixel", cards == ["modern", "retro", "minimal", "glass", "terminal", "pixel"], cards)
        if pgA.locator('.lifi-style-card[data-style="pixel"]').count():
            pgA.click('.lifi-style-card[data-style="pixel"]')
            pgA.wait_for_timeout(300)
            px = pgA.inner_text("[data-preview-name]")
            pgA.click('.lifi-style-card[data-style="retro"]')
            pgA.wait_for_timeout(300)
            check("像素风主题卡片可切换（预览标题=像素风）", "像素" in px, px)

        print("[B] 控件定制页")
        pgA.click('.lifi-app [data-tab="controls"]')
        pgA.wait_for_timeout(900)
        n = pgA.locator("[data-ctl-pick]").count()
        check("控件目录 80 项", n == 80, n)
        pgA.click('[data-ctl-pick="button"]')
        pgA.wait_for_timeout(700)
        st = pgA.evaluate("()=>{const b=document.querySelector('#lifi-ctl-stage .lifi-ctl-button');const c=b?getComputedStyle(b):null;return c?{r:c.borderRadius,bg:c.backgroundColor,f:c.fontSize,col:c.color}:null}")
        check("舞台按钮已套用 button 覆盖(30px/#1e3a8a/16px/#ffeedd)", st and st["r"] == "30px" and st["bg"] == "rgb(30, 58, 138)" and st["f"] == "16px" and st["col"] == "rgb(255, 238, 221)", st)
        xn = pgA.locator(".lifi-ctl-xn").count()
        check("控件目录 28 个「专N」专属徽标", xn == 28, xn)
        pgA.click('[data-ctl-pick="heatmap"]')
        pgA.wait_for_timeout(600)
        secs = pgA.locator("[data-ctl-editor] .lifi-cf-sec").count()
        has_pattern = pgA.locator('[data-ctl-extra="pattern"]').count() == 1
        check("热力图完全自定义 5 级分区 + 点阵形态专属选项", secs == 5 and has_pattern, {"secs": secs, "pattern": has_pattern})
        pgA.screenshot(path=OUT + "/dsh-02b-heatmap-extras.png")
        pgA.click('[data-ctl-pick="button"]')
        pgA.wait_for_timeout(500)
        pgA.screenshot(path=OUT + "/dsh-02-controls.png")

        print("[C] 改参数并保存并启用")
        set_range(pgA, "radius", 40)
        pgA.wait_for_timeout(300)
        set_color(pgA, "bgColor", "#0a7d32")
        pgA.wait_for_timeout(500)
        st2 = pgA.evaluate("()=>{const b=document.querySelector('#lifi-ctl-stage .lifi-ctl-button');const c=getComputedStyle(b);return {r:c.borderRadius,bg:c.backgroundColor}}")
        check("舞台实时响应(40px/rgb(10,125,50))", st2["r"] == "40px" and st2["bg"] == "rgb(10, 125, 50)", st2)
        pgA.click("[data-ctl-save]")
        pgA.wait_for_timeout(1600)
        api1 = pgA.evaluate("()=>window.LifiUI.getScheme().controls.button")
        check("save 后 API 方案 button.radius=40 / bgColor=#0a7d32", api1.get("radius") == 40 and api1.get("bgColor") == "#0a7d32", api1)
        ws = pgA.evaluate("()=>fetch('/dsh-lifiui/workshop',{cache:'no-store'}).then(r=>r.json())")
        act = [s for s in ws["workshop"]["schemes"] if s["id"] == ws["workshop"]["activeId"]][0]
        check("落盘 GET /workshop 一致", act["controls"]["button"]["radius"] == 40 and act["controls"]["button"]["bgColor"] == "#0a7d32" and act["name"] == "沙箱实测方案", act["controls"]["button"])
        cmsg = pgA.inner_text("[data-ctl-msg]")
        check("控件页保存提示 data-ctl-msg 正常", "已保存并启用" in cmsg, cmsg)

        print("[D] 新标签页（整页重载）→ 演示插件设置页")
        pgB = ctx.new_page()
        pgB.on("console", lambda m: errors.append("B " + m.type + ": " + m.text) if m.type == "error" else None)
        pgB.on("pageerror", lambda e: errors.append("B pageerror: " + str(e)))
        open_settings(pgB, BASE, "皮肤演示")
        pgB.wait_for_timeout(1200)
        pgB.screenshot(path=OUT + "/dsh-03-demo-plugin.png")
        d1 = demo_metrics(pgB)
        check("演示插件根元素带 data-lifi-skin", d1["hasRoot"] and "dsh-skin-demo" in d1["rootCls"], d1["rootCls"])
        check("初始静态样式=方案覆盖(40px/rgb(10,125,50)/16px)", d1["radius"] == "40px" and d1["bg"] == "rgb(10, 125, 50)" and d1["font"] == "16px", d1)
        check("运行时 API 已随重载拉取方案", d1["schemeName"] == "沙箱实测方案" and d1["schemeMode"] == "full", d1["schemeName"])
        check("根元素 data-theme=light", d1["rootTheme"] == "light", d1["rootTheme"])

        print("[E] 工坊再改 → 演示插件页免刷新热更新")
        pgA.bring_to_front()
        pgA.click('[data-ctl-pick="button"]')
        pgA.wait_for_timeout(500)
        set_range(pgA, "radius", 18)
        pgA.wait_for_timeout(300)
        set_color(pgA, "bgColor", "#7c3aed")
        pgA.wait_for_timeout(500)
        pgA.click("[data-ctl-save]")
        pgA.wait_for_timeout(2200)
        d2 = demo_metrics(pgB)
        check("演示插件页未刷新即同步(18px/rgb(124,58,237))", d2["radius"] == "18px" and d2["bg"] == "rgb(124, 58, 237)" and d2["schemeBtn"] and d2["schemeBtn"].get("radius") == 18, d2)
        tag_css = pgB.evaluate("()=>document.querySelector('style[data-dsh-lifiui-runtime]').textContent")
        check("运行时样式标签含 18px 覆盖", "18px" in tag_css and "124, 58, 237" in tag_css.lower() or "#7c3aed" in tag_css.lower(), len(tag_css))
        check("运行时样式含 retro 主题控件适配层", "theme control adapter" in tag_css and "retro" in tag_css and ".lifi-ctl-button" in tag_css, len(tag_css))
        pgB.screenshot(path=OUT + "/dsh-04-demo-plugin-live-synced.png")

        print("[F] 只读 HTTP 路由")
        css_res = pgA.evaluate("()=>fetch('/dsh-lifiui/skin.css',{cache:'no-store'}).then(async r=>({status:r.status,ct:r.headers.get('content-type'),len:(await r.text()).length}))")
        check("GET /skin.css → 200 text/css 且非空", css_res["status"] == 200 and "text/css" in (css_res["ct"] or "") and css_res["len"] > 5000, css_res)
        sj = pgA.evaluate("()=>fetch('/dsh-lifiui/skin.json',{cache:'no-store'}).then(r=>r.json())")
        check("GET /skin.json → 200，scheme=沙箱实测方案 / mode=full", sj.get("ok") and sj["scheme"]["name"] == "沙箱实测方案" and sj["scheme"]["mode"] == "full", {k: sj.get(k) for k in ("ok", "activeId", "cssBytes")})
        h = pgA.evaluate("()=>fetch('/dsh-lifiui/health',{cache:'no-store'}).then(r=>r.json())")
        check("GET /health → controls:80 且含路由", h.get("controls") == 80 and "/skin.css" in (h.get("routes") or []), {k: h.get(k) for k in ("version", "controls", "styles")})
        kp = pgA.evaluate("()=>fetch('/dsh-lifiui/kit?style=pixel',{cache:'no-store'}).then(async r=>({status:r.status,body:(await r.text()).slice(0,400)}))")
        check("GET /kit?style=pixel → 200 且返回像素风", kp["status"] == 200 and ("pixel" in kp["body"] or "#ffd23f" in kp["body"]), kp)

        print("[G] 控制台错误")
        check("两个页面 0 条 console error / pageerror", len(errors) == 0, errors[:8])
        b.close()

    passed = sum(1 for r in results if r[1]); total = len(results)
    print("\n==== DSH 宿主沙箱实测：%d/%d PASS ====" % (passed, total))
    if passed != total:
        sys.exit(1)

if __name__ == "__main__":
    main()