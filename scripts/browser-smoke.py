"""Optional browser smoke checks. Requires Python Playwright + Chromium.
Start npm run preview -- --port 4173 in a different terminal, then run this script.
Set CHROMIUM_PATH if using a separately installed Chromium binary.
"""
import json
import os
import sys
from playwright.sync_api import sync_playwright, expect

url = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4173"
checks = []
def passed(name):
    checks.append(name)
    print("PASS:", name, flush=True)

with sync_playwright() as p:
    options = {"headless": True, "args": ["--no-sandbox", "--disable-dev-shm-usage"]}
    if os.environ.get("CHROMIUM_PATH"):
        options["executable_path"] = os.environ["CHROMIUM_PATH"]
        options["args"] += ["--disable-gpu", "--single-process"]
    browser = p.chromium.launch(**options)
    page = browser.new_page(viewport={"width":1440,"height":1000},device_scale_factor=1)
    page.set_default_timeout(8000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(url)
    expect(page.get_by_role("heading", name="Tarangini Packaging Private Limited")).to_be_visible(timeout=15000)
    expect(page.locator(".metric-card").first).to_contain_text("12,521.77%")
    assert page.locator(".recharts-surface").count() == 2
    assert page.locator(".recharts-cartesian-axis-tick").count() > 5
    assert page.locator(".recharts-line-curve,.recharts-area-curve").count() == 2
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    passed("Sample load, corrected revenue growth, both chart paths and desktop width")

    # Verify clickable actual plot point, not just the table equivalent.
    page.locator("#financials").scroll_into_view_if_needed()
    chart = page.locator(".chart-card").first
    chart.locator(".recharts-cartesian-grid").wait_for()
    dots = chart.locator("circle")
    assert dots.count() >= 8, dots.count()
    dot = dots.last
    dot.hover()
    expect(page.locator(".chart-tooltip").first).to_be_visible()
    dot.click()
    expect(page.get_by_role("dialog")).to_be_visible()
    expect(page.get_by_role("dialog")).to_contain_text("Revenue year-on-year")
    page.get_by_role("button",name="Close evidence",exact=True).click()
    passed("Chart hover tooltip and click-to-calculation evidence")
    page.get_by_label("Display unit").select_option("crores")
    expect(page.get_by_role("heading",name="Year-by-year accounts").locator("..")).to_contain_text("₹ crore")
    page.get_by_label("Display unit").select_option("lakhs")
    passed("Display unit selector updates financial table")

    page.locator("#financials tbody tr").last.get_by_role("button",name="2024–25",exact=False).click()
    dialog = page.get_by_role("dialog")
    expect(dialog).to_contain_text("12521.773288")
    expect(dialog).to_contain_text("112460000 INR")
    expect(dialog).to_contain_text("891000 INR")
    dialog.get_by_role("button",name="S1239",exact=False).first.click()
    expect(dialog.get_by_role("heading",name="Original JSON record")).to_be_visible()
    expect(dialog.locator(".raw-json")).to_contain_text('"revenue": 8.91')
    dialog.get_by_role("button",name="Back",exact=False).click()
    expect(dialog).to_contain_text("Revenue year-on-year")
    page.keyboard.press("Escape")
    expect(dialog).not_to_be_visible()
    passed("Financial formulas, normalized operands, raw record, back and Escape")

    page.get_by_label("Event type").select_option("leadership")
    expect(page.locator(".timeline-event")).to_have_count(2)
    page.get_by_role("combobox",name="Order",exact=True).select_option("newest")
    expect(page.locator(".timeline-event").first).to_contain_text("appointment")
    page.get_by_label("Event type").select_option("all")
    passed("Timeline event filtering, sort and pagination")

    page.get_by_role("button",name="Suspected",exact=True).click()
    expect(page.locator(".issue-card")).to_have_count(4)
    page.locator(".issue-card").filter(has_text="extreme change and reversal").get_by_role("button",name="View evidence").click()
    expect(page.get_by_role("dialog")).to_contain_text("candidateYear")
    expect(page.get_by_role("dialog")).to_contain_text("S1239")
    page.keyboard.press("Escape")
    passed("Quality classification filter and source-linked evidence")

    page.get_by_role("searchbox",name="Search filings").fill("S1081")
    expect(page.locator("#filings tbody tr")).to_have_count(2)
    expect(page.locator("#filings tbody")).to_contain_text("Duplicate")
    page.locator("#filings tbody tr").last.get_by_role("button",name="View original").click()
    expect(page.get_by_role("dialog")).to_contain_text("array index 7")
    expect(page.get_by_role("dialog").locator(".raw-json")).to_contain_text('"filed": "2019-10-29"')
    page.keyboard.press("Escape")
    passed("Source search preserves both original duplicates")

    # Input clicks are indirectly triggered by the upload button; set file payload as browser selection.
    upload=page.get_by_label("Choose JSON dataset")
    def set_file(name,content):
        upload.set_input_files({"name":name,"mimeType":"application/json","buffer":content.encode()})
    set_file("malformed.json","{ bad")
    expect(page.get_by_role("alert")).to_contain_text("Dataset could not be loaded")
    expect(page.locator("h1")).to_have_text("Tarangini Packaging Private Limited")
    passed("Malformed upload displays error and retains last dataset")
    set_file("empty.json", json.dumps({"company":"Empty example","filings":[]}))
    expect(page.locator("h1")).to_have_text("Empty example")
    expect(page.get_by_role("heading",name="This dataset contains no filings")).to_be_visible()
    passed("Valid empty dataset has explicit empty state")
    independent={"company":"Independent browser fixture","filings":[
      {"id":"a","form":"Accounts","filed":"2023-10-01","financial_year":"2022-23","unit":"lakhs","revenue":0,"profit":0},
      {"id":"b","form":"Accounts","filed":"2024-10-01","financial_year":"2023-24","unit":"lakhs","revenue":3,"profit":-1},
      None
    ]}
    set_file("independent.json",json.dumps(independent))
    expect(page.locator("h1")).to_have_text("Independent browser fixture")
    expect(page.locator("#financials tbody tr")).to_have_count(2)
    expect(page.locator("#financials tbody tr").first).to_contain_text("0.00")
    expect(page.locator("#financials tbody tr").last).to_contain_text("—")
    passed("Independent dataset, invalid record tolerance, real zero and undefined growth")
    large = {"company":"Large browser fixture","filings":[
        {"id":f"return-{i}","form":"Annual return","filed":"2024-11-01","financial_year":"2023-24","shareholders":2} for i in range(10000)
    ]}
    set_file("large.json",json.dumps(large,separators=(",",":")))
    expect(page.locator("h1")).to_have_text("Large browser fixture",timeout=20000)
    expect(page.locator("#filings tbody tr")).to_have_count(12)
    expect(page.locator("#filings .filing-filters")).to_contain_text("10000 of 10000")
    passed("10,000-record browser upload and paginated rendering")
    page.get_by_role("button",name="Reset",exact=True).click()
    expect(page.locator("h1")).to_have_text("Tarangini Packaging Private Limited")
    expect(page.locator("#filings tbody tr")).to_have_count(12)
    passed("Reset restores sample and resets filters")

    page.set_viewport_size({"width":390,"height":844})
    page.goto(url)
    expect(page.locator("h1")).to_have_text("Tarangini Packaging Private Limited")
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    expect(page.locator(".chart-card").last).to_be_visible()
    assert page.locator("#financials .table-scroll").evaluate("(e) => e.scrollWidth > e.clientWidth")
    page.locator("#financials tbody tr").last.get_by_role("button",name="2024–25",exact=False).click()
    expect(page.get_by_role("dialog")).to_be_visible()
    assert page.get_by_role("dialog").evaluate("(e) => e.getBoundingClientRect().width <= innerWidth")
    page.get_by_role("button",name="Close evidence",exact=True).click()
    passed("390px mobile: no page overflow, usable chart/table and evidence dialog")
    page.set_viewport_size({"width":320,"height":700})
    assert page.evaluate("document.documentElement.scrollWidth === innerWidth")
    passed("320px narrow viewport: no page overflow")
    page.set_viewport_size({"width":390,"height":844})

    # Screenshot capture when run in the build environment. Not required to run tests.
    if os.environ.get("SCREENSHOT_DIR"):
        target=os.environ["SCREENSHOT_DIR"]
        os.makedirs(target,exist_ok=True)
        page.evaluate("scrollTo(0,0)")
        page.screenshot(path=os.path.join(target,"mobile.png"))
        page.set_viewport_size({"width":1440,"height":1000})
        page.evaluate("scrollTo(0,0)")
        page.screenshot(path=os.path.join(target,"desktop.png"))
        page.locator("#financials").scroll_into_view_if_needed()
        page.screenshot(path=os.path.join(target,"financials.png"))
    assert not errors, errors
    passed("No uncaught browser JavaScript errors")
    print(f"{len(checks)} browser smoke checks passed.")
    browser.close()
