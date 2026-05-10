#!/usr/bin/env python3
"""Build standalone self-contained HTML for Defense AI Annual Report."""

import json, re, pathlib, sys

BASE = pathlib.Path(__file__).parent / 'project'
OUT  = pathlib.Path(__file__).parent / 'Defense AI Annual Report (Standalone).html'

# --- Read assets ---
css_system     = (BASE / 'styles/system.css').read_text('utf-8')
css_components = (BASE / 'styles/components.css').read_text('utf-8')
css_extras     = (BASE / 'styles/extras.css').read_text('utf-8')
taxonomy_js    = (BASE / 'js/taxonomy.js').read_text('utf-8')
renderer_js    = (BASE / 'js/renderer.js').read_text('utf-8')

# Load and compact the issues data
with open(BASE / 'data/issues.json', 'r', encoding='utf-8') as f:
    issues_data = json.load(f)
issues_json = json.dumps(issues_data, ensure_ascii=False, separators=(',', ':'))

# Patch renderer.js: replace fetch with embedded data lookup
renderer_js = renderer_js.replace(
    """  let data;
  try {
    const r = await fetch('data/issues.json');
    data = await r.json();
  } catch (e) {
    root.innerHTML = '<div class="loading">⚠ data/issues.json 로드 실패. 로컬 파일을 직접 열면 fetch가 차단될 수 있습니다.<br/>로컬 서버에서 열어주세요.</div>';
    return;
  }""",
    """  let data;
  if (window.__DAR_DATA) {
    data = window.__DAR_DATA;
  } else {
    try {
      const r = await fetch('data/issues.json');
      data = await r.json();
    } catch (e) {
      root.innerHTML = '<div class="loading">⚠ data/issues.json 로드 실패.</div>';
      return;
    }
  }"""
)

# Read the original HTML and strip external link/script refs
html_src = (BASE / 'Defense AI Annual Report.html').read_text('utf-8')

# Remove external CSS links (we'll inline them)
html_src = re.sub(r'<link rel="stylesheet" href="styles/[^"]+"\s*/>', '', html_src)

# Remove external JS script tags (we'll inline them)
html_src = re.sub(r'<script src="js/[^"]+"></script>', '', html_src)

# Google Fonts and Pretendard CDN links — keep those (they're external CDN fonts, fine to keep)

# Build the standalone HTML
# We insert: <style> block, data var, taxonomy, renderer — before </body>

inline_style = f"""
<style>
/* ===== system.css ===== */
{css_system}

/* ===== components.css ===== */
{css_components}

/* ===== extras.css ===== */
{css_extras}
</style>"""

inline_data_and_scripts = f"""
<script>
// Embedded issue data (no fetch needed)
window.__DAR_DATA = {issues_json};
</script>
<script>
{taxonomy_js}
</script>
<script>
{renderer_js}
</script>"""

# Insert inline style right before </head>
html_src = html_src.replace('</head>', inline_style + '\n</head>')

# Insert data + scripts right before </body>
html_src = html_src.replace('</body>', inline_data_and_scripts + '\n</body>')

OUT.write_bytes(html_src.encode('utf-8', errors='replace'))

size_kb = OUT.stat().st_size / 1024
print(f"✓ Built: {OUT.name}")
print(f"  Size: {size_kb:.0f} KB ({size_kb/1024:.1f} MB)")
print(f"  Path: {OUT}")
