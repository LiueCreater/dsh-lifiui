#!/usr/bin/env python3
"""真实 DSH 宿主验收 — v0.6.0-test 宿主换肤（--dsw-* token 层 · 实验）

前置：
  1. DSH_HOME=/tmp/dsh-test-home，web profile 已 add 当前仓库（dsh-lifiui）
  2. 启动：dsh web --port 38123 --no-open，日志里能拿到带 token 的地址
用法：
  python3 test/e2e_host_skin.py "http://127.0.0.1:38123/?token=..." /tmp/host-shots-v06

验收点：
  A. 基线（宿主换肤关闭）：浅色 body 底色 rgb(255,255,255) / 深色 rgb(21,21,23)；html 无 data-lifi-host-skin
  B. 工坊方案条出现「DSH 宿主换肤（实验）」开关；逐个主题（modern/minimal/retro/glass/terminal/pixel）：
     选主题卡 → 勾选宿主换肤 → 保存并启用 → 关闭设置：body 底色 / 圆角 --dsw-radius-md / 字体族 / 图标属性
     data-lifi-host-skin 与 LifiUI.isHostSkinOn() 与方案一致（宿主深浅色跟随 DSH 自己的 Appearance 设置）
  C. 整页重载后仍生效（方案库持久化）
  D. 取消勾选宿主换肤 → 宿主样式还原（body 底色回宿主默认、属性移除）
  E. 全程 0 条 console error / pageerror
"""
import os
import sys
import json

from playwright.sync_api import sync_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:38123/?token="
OUT = sys.argv[2] if len(sys.argv) > 2 else "/tmp/host-shots-v06"
os.makedirs(OUT, exist_ok=True)

results = []


def check(name, cond, extra=""):
    results.append((name, bool(cond), extra))
    print(("  PASS " if cond else "  FAIL ") + name + (("  — " + str(extra)) if extra else ""))


def dismiss(pg):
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
        pg.wait_for_timeout(600)


def open_settings(pg):
    pg.goto(URL, wait_until="domcontentloaded")
    pg.wait_for_timeout(4000)
    dismiss(pg)
    pg.wait_for_timeout(400)
    dismiss(pg)
    pg.get_by_text("More", exact=True).last.click()
    pg.wait_for_timeout(700)
    pg.get_by_role("menuitem", name="Settings").click()
    pg.wait_for_timeout(1200)


def side(pg, name):
    pg.locator("dialog:visible, [role=dialog]:visible").first.get_by_text(name, exact=True).first.click()
    pg.wait_for_timeout(1200)


def set_appearance(pg, mode):
    side(pg, "General")
    btn = pg.locator("dialog:visible, [role=dialog]:visible").first.get_by_role("button", name=mode, exact=True)
    if btn.count():
        btn.first.click()
        pg.wait_for_timeout(900)


def close_settings(pg):
    pg.keyboard.press("Escape")
    pg.wait_for_timeout(1000)
    if pg.locator("[data-lifi-app]").count() and pg.locator("[data-lifi-app]").first.is_visible():
        pg.keyboard.press("Escape")
        pg.wait_for_timeout(800)


def metrics(pg):
    return pg.evaluate("""() => {
      const root = document.documentElement, body = document.body
      const cs = getComputedStyle(body), rs = getComputedStyle(root)
      return {
        dark: body.hasAttribute('data-ds-dark-theme'),
        bodyBg: cs.backgroundColor,
        bodyImg: cs.backgroundImage.slice(0, 40),
        font: cs.fontFamily,
        bgBase: cs.getPropertyValue('--dsw-alias-bg-base').trim(),
        brand: cs.getPropertyValue('--dsw-alias-brand-primary').trim(),
        radiusMd: rs.getPropertyValue('--dsw-radius-md').trim(),
        attr: root.getAttribute('data-lifi-host-skin'),
        on: !!(window.LifiUI && window.LifiUI.isHostSkinOn()),
        bytes: window.LifiUI ? window.LifiUI.getHostCss().length : 0,
      }
    }""")


def set_host(pg, on):
    side(pg, "插件工坊")
    cb = pg.locator("[data-host-skin]")
    if cb.count() and cb.is_checked() != on:
        cb.click()
        pg.wait_for_timeout(1100)


def pick_theme(pg, theme):
    side(pg, "插件工坊")
    pg.locator('.lifi-style-card[data-style="%s"]' % theme).first.click()
    pg.wait_for_timeout(900)
    pg.locator("[data-scheme-save]").click()
    pg.wait_for_timeout(1300)


CASES = [
    # theme, host appearance, body bg expected, radius-md expected, font prefix expected
    ("modern", "Light", "rgb(244, 246, 251)", "12px", "-apple-system"),
    ("minimal", "Light", "rgb(255, 255, 255)", "6px", "-apple-system"),
    ("retro", "Light", "rgb(243, 234, 212)", "3px", "Georgia"),
    ("glass", "Light", "rgb(232, 240, 255)", "16px", "-apple-system"),
    ("terminal", "Dark", "rgb(6, 10, 8)", "2px", "ui-monospace"),
    ("pixel", "Dark", "rgb(13, 11, 30)", "0px", "Zpix"),
    ("pixel", "Light", "rgb(231, 239, 216)", "0px", "Zpix"),
]


def main():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/local/bin/chromium", args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": 1440, "height": 900})
        errs = []
        pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: errs.append("PAGEERR " + str(e)))

        # A. 基线（关闭宿主换肤）
        open_settings(pg)
        set_host(pg, False)
        set_appearance(pg, "Light")
        close_settings(pg)
        m = metrics(pg)
        pg.screenshot(path=os.path.join(OUT, "00-baseline-light.png"))
        check("A1 基线浅色：宿主换肤关闭，body 底色为宿主默认白", m["bodyBg"] == "rgb(255, 255, 255)" and not m["on"] and m["attr"] is None, m["bodyBg"])
        open_settings(pg)
        set_appearance(pg, "Dark")
        close_settings(pg)
        m = metrics(pg)
        pg.screenshot(path=os.path.join(OUT, "00-baseline-dark.png"))
        check("A2 基线深色：宿主换肤关闭，body 底色为宿主默认 #151517", m["bodyBg"] == "rgb(21, 21, 23)" and not m["on"], m["bodyBg"])

        # B. 六套主题宿主换肤
        for i, (theme, appearance, bg, rad, font) in enumerate(CASES, 1):
            open_settings(pg)
            set_appearance(pg, appearance)
            set_host(pg, True)
            pick_theme(pg, theme)
            if theme == "pixel" and appearance == "Dark":
                pg.screenshot(path=os.path.join(OUT, "09-studio-pixel-dark.png"))
            close_settings(pg)
            pg.wait_for_timeout(500)
            name = "%02d-%s-%s" % (i, theme, appearance.lower())
            pg.screenshot(path=os.path.join(OUT, name + ".png"))
            m = metrics(pg)
            ok = (
                m["on"]
                and m["attr"] is not None and m["attr"].startswith("v")
                and m["bodyBg"] == bg
                and m["radiusMd"] == rad
                and m["font"].startswith(font)
                and m["bytes"] > 5000
                and m["dark"] == (appearance == "Dark")
            )
            check("B%d %s@%s 宿主换肤生效（底色/圆角/字体/属性）" % (i, theme, appearance), ok, m)

        # C. 整页重载后仍生效（当前为 pixel@light）
        pg.goto(URL, wait_until="domcontentloaded")
        pg.wait_for_timeout(4200)
        dismiss(pg)
        m = metrics(pg)
        check("C 整页重载后宿主换肤仍生效（方案库持久化 + 运行时自动注入）", m["on"] and m["bodyBg"] == "rgb(231, 239, 216)" and m["attr"] is not None, m["bodyBg"])

        # D. 一键还原
        open_settings(pg)
        set_host(pg, False)
        close_settings(pg)
        m = metrics(pg)
        pg.screenshot(path=os.path.join(OUT, "99-restored.png"))
        check("D 取消勾选后宿主还原（属性移除、底色回白）", (not m["on"]) and m["attr"] is None and m["bodyBg"] == "rgb(255, 255, 255)" and m["bytes"] == 0, m["bodyBg"])

        # E. 0 报错
        check("E 全程 0 条 console error / pageerror", len(errs) == 0, errs[:5])
        b.close()

    failed = [r for r in results if not r[1]]
    print("\n%d/%d passed" % (len(results) - len(failed), len(results)))
    if failed:
        sys.exit(1)
    print("PASS — host skin e2e ok, screenshots in", OUT)


if __name__ == "__main__":
    main()
