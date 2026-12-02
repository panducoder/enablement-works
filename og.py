"""Open Graph images (1200x630), logo and favicons. Dec 2026 palette: ink, warm paper and one signal-lime accent.

- og/home.png (also og/default.png): the subscription offer, on paper, with a game screenshot.
- og/work.png: the Work page, a full-bleed game screenshot under ink.
- og/<slug>.png: one card per guide, tool and page, on ink with a lime label. The blog board reuses these as thumbnails.
- assets/logo-*.png, favicon.ico, favicon.svg: "EW" on ink with a lime slash.
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageFilter

INK, PAPER, LIME, LIME_DARK, WHITE, GREY, MUTED = "#111311", "#F6F4EE", "#C6F24E", "#8DB21F", "#FFFFFF", "#A7AB9F", "#5E625A"
W, H = 1200, 630


def f(path, size, index=0):
    try:
        return ImageFont.truetype(path, size, index=index)
    except OSError:
        return ImageFont.load_default()


FONTS = Path(__file__).parent / "tools" / "fonts"
HEAVY_IT = lambda s: f(str(FONTS / "Archivo-BlackItalic.ttf"), s)
BLACK = lambda s: f(str(FONTS / "Archivo-ExtraBold.ttf"), s)
REG = lambda s: f(str(FONTS / "Archivo-Regular.ttf"), s)
MONO = lambda s: f(str(FONTS / "JetBrainsMono-Medium.ttf"), s)


def wrap(draw, text, font, max_w):
    """Greedy wrap by pixel width."""
    lines, cur = [], ""
    for word in text.split():
        trial = f"{cur} {word}".strip()
        if cur and draw.textlength(trial, font=font) > max_w:
            lines.append(cur)
            cur = word
        else:
            cur = trial
    return lines + ([cur] if cur else [])


def balanced(draw, text, font, max_w):
    """Same number of lines as a greedy wrap, but with even line lengths (no lonely last word)."""
    lines = wrap(draw, text, font, max_w)
    lo, hi = 1, int(max_w)
    while lo < hi:
        mid = (lo + hi) // 2
        if len(wrap(draw, text, font, mid)) <= len(lines):
            hi = mid
        else:
            lo = mid + 1
    return wrap(draw, text, font, hi)


def split_title(title):
    """'Lead: rest' or 'Lead? Rest' -> (lead, rest); the lead is drawn in lime."""
    for sep in (": ", "? "):
        i = title.find(sep)
        if 0 < i < len(title) * 0.7:
            return title[: i + 1], title[i + 2:]
    return "", title


def fit(draw, title, max_w, max_lines=4, sizes=(92, 86, 80, 74, 68, 62, 56, 50)):
    """Largest size that fits, but drop up to ~15% (never below 70px) if that saves a line."""
    lead, rest = split_title(title)
    options = []
    for size in sizes:
        fnt = HEAVY_IT(size)
        a = balanced(draw, lead, fnt, max_w) if lead else []
        b = balanced(draw, rest, fnt, max_w) if rest else []
        if len(a) + len(b) <= max_lines:
            options.append((size, fnt, [(l, True) for l in a] + [(l, False) for l in b]))
    if not options:
        fnt = HEAVY_IT(sizes[-1])
        return fnt, [(l, False) for l in wrap(draw, title, fnt, max_w)][:max_lines], sizes[-1]
    near = [o for o in options if o[0] >= max(options[0][0] * 0.85, 70)] or options[:1]
    size, fnt, lines = min(near, key=lambda o: (len(o[2]), -o[0]))
    return fnt, lines, size


def wordmark(draw, x, y, size, fill, slash=LIME):
    font = HEAVY_IT(size)
    draw.text((x, y), "Enablement", font=font, fill=fill)
    w = draw.textlength("Enablement", font=font)
    sx = x + w + size * 0.18
    draw.line([sx + size * 0.38, y + size * 0.18, sx + size * 0.02, y + size * 1.02], fill=slash, width=max(3, size // 9))
    draw.text((sx + size * 0.55, y), "Works", font=font, fill=fill)


def pill(draw, x, y, text, bg, fg, size=22):
    font = MONO(size)
    w = draw.textlength(text, font=font)
    draw.rounded_rectangle([x, y, x + w + 32, y + size + 22], radius=(size + 22) // 2, fill=bg)
    draw.text((x + 16, y + 10), text, font=font, fill=fg)
    return x + w + 32


def cover(img, w, h):
    """Scale and centre-crop img to exactly w x h."""
    r = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * r + 0.5), int(img.height * r + 0.5)), Image.LANCZOS)
    left, top = (img.width - w) // 2, (img.height - h) // 2
    return img.crop((left, top, left + w, top + h))


def round_mask(size, radius):
    mask = Image.new("L", size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return mask


def og_guide(path, title, label):
    im = Image.new("RGB", (W, H), INK)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 14, H], fill=LIME)
    pill(d, 80, 56, label.upper(), LIME, INK)
    font, lines, size = fit(d, title, 1040)
    step = int(size * 1.06)
    block = step * (len(lines) - 1) + size
    y = 128 + max(0, (522 - 128 - block) // 2) - int(size * 0.08)  # centre between the label and the footer
    for line, is_lead in lines:
        d.text((80, y), line, font=font, fill=LIME if is_lead else WHITE)
        y += step
    wordmark(d, 80, 548, 36, WHITE)
    d.text((1130, 558), "enablement.works", font=MONO(24), fill=GREY, anchor="ra")
    im.save(path, optimize=True)


def og_home(path, shot):
    im = Image.new("RGB", (W, H), PAPER)
    if shot and shot.exists():
        cw, ch, cx, cy = 468, 372, 676, 129
        src = Image.open(shot).convert("RGB")
        src = src.crop((int(src.width * 0.325), int(src.height * 0.06), int(src.width * 0.985), int(src.height * 0.895)))  # globe and mission list, no HUD
        shadow = Image.new("L", (W, H), 0)
        ImageDraw.Draw(shadow).rounded_rectangle([cx + 14, cy + 30, cx + cw - 14, cy + ch + 22], radius=28, fill=110)
        im.paste(Image.new("RGB", (W, H), INK), (0, 0), shadow.filter(ImageFilter.GaussianBlur(26)))
        im.paste(cover(src, cw, ch), (cx, cy), round_mask((cw, ch), 24))
        d = ImageDraw.Draw(im)
        pill(d, cx + 18, cy + ch - 54, "A sales kickoff, built as a game", INK, WHITE, size=17)
    d = ImageDraw.Draw(im)
    pill(d, 64, 56, "E-LEARNING FOR SALES TEAMS", INK, LIME, size=20)
    size = 74
    font = BLACK(size)
    y = 134
    for i, line in enumerate(["Sales training,", "by subscription."]):
        if i == 1:  # lime highlighter behind the lower half of "subscription"
            x0 = 64 + d.textlength("by ", font=font)
            x1 = 64 + d.textlength("by subscription", font=font)
            d.rectangle([x0 - 6, y + int(size * 0.62), x1 + 6, y + int(size * 0.98)], fill=LIME)
        d.text((64, y), line, font=font, fill=INK)
        y += int(size * 1.12)
    d.text((64, 330), "Custom, interactive courses for AEs, SDRs", font=REG(26), fill=MUTED)
    d.text((64, 364), "and SEs. Pause or cancel anytime.", font=REG(26), fill=MUTED)
    x = pill(d, 64, 424, "Pilot $5,000", LIME, INK, size=22)
    pill(d, x + 12, 424, "Plans from $4,500/mo", WHITE, INK, size=22)
    wordmark(d, 64, 548, 34, INK, slash=LIME_DARK)
    im.save(path, optimize=True)


def og_work(path, shot):
    im = Image.new("RGB", (W, H), INK)
    if shot and shot.exists():
        src = Image.open(shot).convert("RGB")
        sh = 780  # scale up and push right so the globe sits behind the right half
        src = src.resize((int(src.width * sh / src.height), sh), Image.LANCZOS)
        im.paste(src, (W - src.width + 250, (H - sh) // 2 - 10))
        grad = Image.new("L", (W, 1))
        for x in range(W):  # solid ink under the text, fading out across the middle
            t = max(0.0, min(1.0, (x - 480) / 360))
            grad.putpixel((x, 0), int(255 * (1 - t * t * (3 - 2 * t))))
        im.paste(Image.new("RGB", (W, H), INK), (0, 0), grad.resize((W, H)))
    d = ImageDraw.Draw(im)
    pill(d, 64, 56, "WORK · PLAYABLE IN YOUR BROWSER", LIME, INK, size=20)
    font = BLACK(96)
    d.text((64, 138), "Play the", font=font, fill=WHITE)
    d.text((64, 240), "work.", font=font, fill=LIME)
    d.text((64, 376), "Light Up the Network: a sales kickoff", font=REG(28), fill="#C9CCC2")
    d.text((64, 414), "built as a 3D game, plus a before and after.", font=REG(28), fill="#C9CCC2")
    wordmark(d, 64, 548, 34, WHITE)
    im.save(path, optimize=True)


def logo(path, size):
    """'E/W' in white with a lime slash, like the wordmark. Drawn at 8x, then downsampled."""
    s = size * 8
    im = Image.new("RGB", (s, s), INK)
    d = ImageDraw.Draw(im)
    font = HEAVY_IT(int(s * 0.40))
    gap = s * 0.13  # room for the slash
    e, w = d.textbbox((0, 0), "E", font=font, anchor="ls"), d.textbbox((0, 0), "W", font=font, anchor="ls")
    total = (e[2] - e[0]) + gap + (w[2] - w[0])
    x = (s - total) / 2 - e[0]
    base = s / 2 + (e[3] - e[1]) / 2  # optical centre on the cap height
    d.text((x, base), "E", font=font, fill=WHITE, anchor="ls")
    wx = x + e[2] + gap - w[0]
    d.text((wx, base), "W", font=font, fill=WHITE, anchor="ls")
    cap = e[3] - e[1]
    cx = (x + e[2] + wx + w[0]) / 2
    d.line([cx + cap * 0.2, base - cap * 1.06, cx - cap * 0.2, base + cap * 0.06], fill=LIME, width=int(s * 0.066))
    im.resize((size, size), Image.LANCZOS).save(path, optimize=True)


def favicon_svg():
    """The logo() layout as an SVG with real glyph outlines, so it doesn't depend on fonts the browser has."""
    from fontTools.pens.svgPathPen import SVGPathPen
    from fontTools.ttLib import TTFont

    s = 512
    font_path = str(FONTS / "Archivo-BlackItalic.ttf")
    font, d = HEAVY_IT(int(s * 0.40)), ImageDraw.Draw(Image.new("RGB", (8, 8)))
    gap = s * 0.13
    e, w = d.textbbox((0, 0), "E", font=font, anchor="ls"), d.textbbox((0, 0), "W", font=font, anchor="ls")
    x = (s - ((e[2] - e[0]) + gap + (w[2] - w[0]))) / 2 - e[0]
    cap = e[3] - e[1]
    base = s / 2 + cap / 2
    wx = x + e[2] + gap - w[0]
    cx = (x + e[2] + wx + w[0]) / 2
    tt = TTFont(font_path)
    glyphs, cmap = tt.getGlyphSet(), tt.getBestCmap()
    k = int(s * 0.40) / tt["head"].unitsPerEm
    paths = []
    for ch, ox in (("E", x), ("W", wx)):
        pen = SVGPathPen(glyphs)
        glyphs[cmap[ord(ch)]].draw(pen)
        paths.append(f'<path transform="translate({ox:.1f} {base:.1f}) scale({k:.5f} {-k:.5f})" d="{pen.getCommands()}"/>')
    slash = (f'<path d="M{cx + cap * 0.2:.1f} {base - cap * 1.06:.1f} L{cx - cap * 0.2:.1f} {base + cap * 0.06:.1f}" '
             f'stroke="{LIME}" stroke-width="{s * 0.066:.1f}"/>')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {s} {s}"><rect width="{s}" height="{s}" rx="96" fill="{INK}"/>'
            f'<g fill="{WHITE}">{"".join(paths)}</g>{slash}</svg>')


def build_all(out: Path, site, docs):
    (out / "og").mkdir(exist_ok=True)
    (out / "assets").mkdir(exist_ok=True)
    img = out / "work" / "img"
    og_home(out / "og" / "home.png", img / "after-02-command-map.jpg")
    og_home(out / "og" / "default.png", img / "after-02-command-map.jpg")
    og_work(out / "og" / "work.png", img / "after-09-network-online.jpg")
    for doc in docs:
        og_guide(out / "og" / f"{doc['slug']}.png", doc["title"], doc.get("category", "Guide"))
    for s in (512, 180, 32):
        logo(out / "assets" / f"logo-{s}.png", s)
    Image.open(out / "assets" / "logo-32.png").save(out / "favicon.ico", sizes=[(32, 32)])
    (out / "favicon.svg").write_text(favicon_svg())
