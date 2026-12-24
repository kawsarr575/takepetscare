#!/usr/bin/env python3
"""Generate topic-related SVG covers for every slug in data/import-posts.json.

Output: public/images/<slug>-v2.svg  (1200x675)
- Illustration is inferred from slug keywords (food bowl, litter box,
  travel carrier, grooming, health, toy, dog, bird, ...).
- Teal/coral gradient background, small "Take Pets Care" brand, NO title text.
- Existing files are skipped unless --force is passed.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
POSTS = ROOT / "data" / "import-posts.json"
OUT = ROOT / "public" / "images"

CREAM = "#fff8f0"
CORAL = "#e2725b"
DARK = "#0b3b36"
TEAL = "#14b8a6"
AMBER = "#f59e0b"
SAND = "#f4c7a1"
BROWN = "#8a5a3b"

GRADIENTS = [
    ("#0f766e", "#0b3b36"),
    ("#e2725b", "#0b3b36"),
    ("#0f766e", "#e2725b"),
    ("#115e59", "#134e4a"),
]

# ---------------------------------------------------------------- animals
def cat(x=330, y=430, s=1.2, fill=CREAM):
    return f'''<g transform="translate({x} {y}) scale({s})" fill="{fill}">
<ellipse cx="0" cy="40" rx="95" ry="70"/><circle cx="-70" cy="-45" r="58"/>
<path d="M-118 -78 L-102 -138 L-62 -92 Z"/><path d="M-62 -92 L-28 -140 L-14 -80 Z"/>
<path d="M82 72 Q170 60 155 -25 Q150 -60 118 -70" fill="none" stroke="{fill}" stroke-width="26" stroke-linecap="round"/>
<circle cx="-88" cy="-52" r="7" fill="{DARK}"/><circle cx="-48" cy="-52" r="7" fill="{DARK}"/>
<path d="M-72 -30 Q-68 -22 -60 -30" fill="none" stroke="{DARK}" stroke-width="5" stroke-linecap="round"/></g>'''

def dog(x=330, y=430, s=1.2, fill=CREAM):
    return f'''<g transform="translate({x} {y}) scale({s})" fill="{fill}">
<ellipse cx="10" cy="45" rx="100" ry="68"/><circle cx="-75" cy="-40" r="56"/>
<ellipse cx="-118" cy="-55" rx="24" ry="52" transform="rotate(18 -118 -55)"/>
<ellipse cx="-30" cy="-78" rx="22" ry="46" transform="rotate(-14 -30 -78)"/>
<ellipse cx="-108" cy="-8" rx="34" ry="24"/><circle cx="-132" cy="-14" r="11" fill="{DARK}"/>
<path d="M100 30 Q165 -5 150 -70" fill="none" stroke="{fill}" stroke-width="24" stroke-linecap="round"/>
<circle cx="-82" cy="-52" r="7" fill="{DARK}"/>
<path d="M-112 8 Q-100 20 -84 12" fill="none" stroke="{DARK}" stroke-width="5" stroke-linecap="round"/>
<rect x="-58" y="-2" width="18" height="46" rx="9" fill="{CORAL}"/></g>'''

def bird(x=330, y=400, s=1.25, fill=CREAM):
    return f'''<g transform="translate({x} {y}) scale({s})">
<ellipse cx="0" cy="20" rx="72" ry="92" fill="{fill}"/>
<circle cx="18" cy="-78" r="46" fill="{fill}"/>
<path d="M58 -88 L118 -68 L58 -48 Z" fill="{AMBER}"/>
<path d="M-8 -118 Q10 -168 52 -160 Q30 -132 34 -112 Z" fill="{CORAL}"/>
<path d="M-62 0 Q-10 -30 28 30 Q-18 78 -58 52 Z" fill="{TEAL}"/>
<path d="M-30 104 L-78 178 L-18 168 L6 190 L14 108 Z" fill="{CORAL}"/>
<circle cx="30" cy="-86" r="7" fill="{DARK}"/>
<path d="M-120 196 L120 196" stroke="{BROWN}" stroke-width="14" stroke-linecap="round"/></g>'''

def paw(x, y, s=0.42, fill=CREAM, opacity=0.95):
    return f'''<g transform="translate({x} {y}) scale({s})" fill="{fill}" opacity="{opacity}">
<ellipse cx="0" cy="28" rx="52" ry="40"/>
<ellipse cx="-62" cy="-18" rx="20" ry="30" transform="rotate(-20 -62 -18)"/>
<ellipse cx="-22" cy="-42" rx="20" ry="32"/><ellipse cx="22" cy="-42" rx="20" ry="32"/>
<ellipse cx="62" cy="-18" rx="20" ry="30" transform="rotate(20 62 -18)"/></g>'''

# ---------------------------------------------------------------- icons (centred on 0,0)
def bowl(kibble=True):
    food = (f'<circle cx="-45" cy="-12" r="20" fill="{BROWN}"/><circle cx="5" cy="-20" r="22" fill="#a06a42"/>'
            f'<circle cx="52" cy="-10" r="19" fill="{BROWN}"/>' if kibble else
            f'<path d="M-95 -6 Q-45 -30 0 -8 Q45 -30 95 -6 Q45 8 0 -2 Q-45 8 -95 -6Z" fill="{TEAL}"/>')
    return f'<path d="M-130 0 A130 78 0 0 0 130 0 Z" fill="{CORAL}"/><ellipse cx="0" cy="0" rx="130" ry="24" fill="{SAND}"/>{food}'

def can(label=CORAL):
    return f'''<rect x="-72" y="-105" width="144" height="215" rx="16" fill="{CREAM}"/>
<ellipse cx="0" cy="-105" rx="72" ry="18" fill="{SAND}"/>
<rect x="-72" y="-55" width="144" height="105" fill="{label}"/>
<circle cx="0" cy="-2" r="30" fill="{CREAM}"/><path d="M-18 -2 Q0 -18 20 -2 Q0 14 -18 -2Z" fill="{TEAL}"/>
<rect x="-42" y="68" width="84" height="10" rx="5" fill="{SAND}"/>'''

def litterbox(covered=False, scratch=False):
    top = (f'<path d="M-145 20 L-120 -105 Q0 -150 120 -105 L145 20 Z" fill="{TEAL}"/>'
           f'<path d="M-58 20 L-48 -62 Q0 -84 48 -62 L58 20 Z" fill="{DARK}"/>' if covered else
           f'<ellipse cx="0" cy="8" rx="128" ry="26" fill="{SAND}"/>'
           + ''.join(f'<circle cx="{cx}" cy="{cy}" r="9" fill="{BROWN}" opacity=".65"/>'
                     for cx, cy in [(-80, 2), (-30, 14), (25, 0), (78, 12), (0, -6)]))
    marks = (f'<path d="M150 -90 L132 -20 M178 -88 L160 -18 M206 -84 L190 -16" stroke="{CREAM}" '
             f'stroke-width="11" stroke-linecap="round"/>' if scratch else '')
    return f'''{top}<path d="M-150 18 L150 18 L128 105 L-128 105 Z" fill="{CORAL}"/>
<rect x="-158" y="2" width="316" height="26" rx="13" fill="{AMBER}"/>{marks}'''

def clock():
    return f'''<circle r="105" fill="{CREAM}"/><circle r="105" fill="none" stroke="{CORAL}" stroke-width="16"/>
<path d="M0 -62 L0 0 L48 30" fill="none" stroke="{DARK}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>
<circle r="11" fill="{DARK}"/>'''

def heart(x=0, y=0, s=1, fill=CORAL):
    return (f'<path transform="translate({x} {y}) scale({s})" d="M0 62 C-95 -8 -70 -88 -28 -88 '
            f'C-8 -88 0 -72 0 -58 C0 -72 8 -88 28 -88 C70 -88 95 -8 0 62Z" fill="{fill}"/>')

def shield():
    return (f'<path d="M0 -115 L95 -80 L95 5 Q95 82 0 122 Q-95 82 -95 5 L-95 -80 Z" fill="{TEAL}"/>'
            f'<path d="M-42 2 L-12 34 L52 -42" fill="none" stroke="{CREAM}" stroke-width="20" '
            f'stroke-linecap="round" stroke-linejoin="round"/>')

def leaf(x=0, y=0, s=1, rot=0):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})">'
            f'<path d="M0 -95 Q95 -60 78 35 Q62 105 -25 100 Q-88 60 -62 -30 Q-45 -85 0 -95Z" fill="#22c55e"/>'
            f'<path d="M-38 82 Q0 0 42 -68" fill="none" stroke="{CREAM}" stroke-width="9" stroke-linecap="round"/></g>')

def fish(x=0, y=0, s=1, fill=TEAL):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-105 0 Q-30 -68 62 -38 L118 -78 '
            f'L104 0 L118 78 L62 38 Q-30 68 -105 0Z" fill="{fill}"/>'
            f'<circle cx="-58" cy="-12" r="10" fill="{CREAM}"/></g>')

def bone(x=0, y=0, s=1, rot=-25):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})" fill="{CREAM}">'
            f'<rect x="-78" y="-24" width="156" height="48" rx="24"/>'
            f'<circle cx="-82" cy="-30" r="30"/><circle cx="-82" cy="30" r="30"/>'
            f'<circle cx="82" cy="-30" r="30"/><circle cx="82" cy="30" r="30"/></g>')

def carrier():
    return f'''<rect x="-155" y="-72" width="310" height="190" rx="42" fill="{CORAL}"/>
<path d="M-70 -72 Q0 -148 70 -72" fill="none" stroke="{CREAM}" stroke-width="20" stroke-linecap="round"/>
<rect x="-118" y="-34" width="150" height="118" rx="24" fill="{DARK}"/>
<circle cx="-43" cy="12" r="38" fill="{CREAM}"/>
<path d="M-74 -12 L-66 -52 L-40 -24 Z M-40 -24 L-14 -54 L-8 -14 Z" fill="{CREAM}"/>
<circle cx="-56" cy="6" r="5" fill="{DARK}"/><circle cx="-30" cy="6" r="5" fill="{DARK}"/>
<path d="M62 -30 L62 82 M96 -30 L96 82 M130 -30 L130 82" stroke="{CREAM}" stroke-width="12" stroke-linecap="round"/>
<rect x="-155" y="96" width="310" height="24" rx="12" fill="{AMBER}"/>'''

def backpack():
    return f'''<path d="M-105 125 L-105 -55 Q-105 -140 0 -140 Q105 -140 105 -55 L105 125 Z" fill="{TEAL}"/>
<circle cx="0" cy="-18" r="76" fill="{DARK}"/><circle cx="0" cy="-18" r="76" fill="none" stroke="{CREAM}" stroke-width="12"/>
<circle cx="0" cy="-4" r="44" fill="{CREAM}"/>
<path d="M-36 -30 L-28 -76 L-4 -42 Z M-4 -42 L24 -78 L32 -32 Z" fill="{CREAM}"/>
<circle cx="-15" cy="-10" r="6" fill="{DARK}"/><circle cx="15" cy="-10" r="6" fill="{DARK}"/>
<rect x="-62" y="82" width="124" height="34" rx="16" fill="{CORAL}"/>
<path d="M-105 -40 Q-160 30 -118 118 M105 -40 Q160 30 118 118" fill="none" stroke="{CORAL}" stroke-width="18" stroke-linecap="round"/>'''

def brush():
    teeth = ''.join(f'<rect x="{x}" y="18" width="11" height="52" rx="5" fill="{CREAM}"/>'
                    for x in range(-96, 90, 26))
    return (f'<g transform="rotate(-18)"><rect x="-118" y="-42" width="236" height="62" rx="30" fill="{CORAL}"/>'
            f'{teeth}<rect x="104" y="-28" width="86" height="34" rx="17" fill="{BROWN}"/></g>')

def bottle(label=TEAL, pump=True):
    top = (f'<rect x="-16" y="-150" width="32" height="42" fill="{DARK}"/>'
           f'<path d="M-16 -150 L62 -150 L62 -128 L16 -128" fill="{DARK}"/>' if pump else
           f'<rect x="-30" y="-148" width="60" height="40" rx="10" fill="{CORAL}"/>')
    return f'''{top}<path d="M-58 -108 L58 -108 L76 -58 L76 122 Q76 142 52 142 L-52 142 Q-76 142 -76 122 L-76 -58 Z" fill="{CREAM}"/>
<rect x="-76" y="-28" width="152" height="104" fill="{label}"/>
<circle cx="0" cy="8" r="26" fill="{CREAM}"/><circle cx="-34" cy="58" r="10" fill="{CREAM}" opacity=".8"/>
<circle cx="36" cy="56" r="13" fill="{CREAM}" opacity=".8"/>'''

def bubbles():
    return ''.join(f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{CREAM}" stroke-width="6" opacity=".85"/>'
                   for cx, cy, r in [(-150, -110, 30), (-105, -155, 20), (140, -95, 36), (180, -150, 22), (105, -165, 16)])

def toothbrush():
    return f'''<path d="M-30 150 L38 -78" stroke="{TEAL}" stroke-width="34" stroke-linecap="round"/>
<rect x="8" y="-158" width="72" height="96" rx="30" fill="{CREAM}" transform="rotate(16 44 -110)"/>
<path d="M28 -140 L66 -128 M24 -112 L62 -100 M22 -84 L58 -74" stroke="{CORAL}" stroke-width="10" stroke-linecap="round"/>
<path d="M-118 -62 Q-152 -118 -102 -132 Q-72 -140 -58 -112 Q-44 -140 -12 -130 Q34 -116 2 -58 Q-24 -12 -42 34 Q-56 66 -76 30 Q-94 -16 -118 -62Z" fill="{CREAM}"/>'''

def scissors(x=0, y=0, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})" stroke="{CREAM}" stroke-width="15" stroke-linecap="round">'
            f'<path d="M-72 78 L66 -92 M72 78 L-66 -92" fill="none"/>'
            f'<circle cx="-84" cy="96" r="30" fill="none"/><circle cx="84" cy="96" r="30" fill="none"/></g>')

def house():
    return f'''<path d="M-150 18 L0 -118 L150 18 L118 18 L118 122 L-118 122 L-118 18 Z" fill="{CREAM}"/>
<rect x="-38" y="38" width="76" height="84" rx="10" fill="{CORAL}"/>
<circle cx="82" cy="-62" r="34" fill="{AMBER}"/>'''

def car():
    return f'''<path d="M-180 62 L-160 -8 Q-156 -34 -118 -40 L-70 -96 Q-58 -112 -28 -112 L78 -112 Q104 -112 122 -88 L152 -42 Q186 -34 188 4 L188 62 Z" fill="{CORAL}"/>
<path d="M-58 -48 L-30 -94 L28 -94 L28 -48 Z M46 -48 L46 -94 L82 -94 L112 -48 Z" fill="{CREAM}"/>
<rect x="-188" y="48" width="376" height="34" rx="16" fill="{DARK}"/>
<circle cx="-112" cy="86" r="38" fill="{DARK}"/><circle cx="-112" cy="86" r="17" fill="{CREAM}"/>
<circle cx="118" cy="86" r="38" fill="{DARK}"/><circle cx="118" cy="86" r="17" fill="{CREAM}"/>'''

def plane(x=0, y=0, s=1):
    return (f'<g transform="translate({x} {y}) rotate(18) scale({s})" fill="{CREAM}">'
            f'<path d="M-150 18 Q-60 -28 120 -34 Q168 -34 164 -8 Q160 18 96 24 L-40 34 L-96 84 L-128 80 L-104 28 L-150 34 Z"/>'
            f'<path d="M-18 2 L-64 -84 L-24 -88 L34 -8 Z" fill="{TEAL}"/></g>')

def doc():
    return f'''<rect x="-92" y="-128" width="184" height="256" rx="18" fill="{CREAM}"/>
<rect x="-58" y="-88" width="116" height="14" rx="7" fill="{SAND}"/>
<rect x="-58" y="-52" width="116" height="14" rx="7" fill="{SAND}"/>
<rect x="-58" y="-16" width="76" height="14" rx="7" fill="{SAND}"/>
<circle cx="38" cy="66" r="42" fill="{TEAL}"/>
<path d="M18 66 L34 84 L62 48" fill="none" stroke="{CREAM}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>'''

def chart():
    bars = ''.join(f'<rect x="{x}" y="{y}" width="44" height="{118 - y + 60}" rx="10" fill="{c}"/>'
                   for x, y, c in [(-118, 28, TEAL), (-48, -18, AMBER), (22, -66, CORAL)])
    return (f'<path d="M-150 118 L150 118" stroke="{CREAM}" stroke-width="12" stroke-linecap="round"/>{bars}'
            f'<path d="M-118 -6 L-48 -52 L22 -100 L104 -128" fill="none" stroke="{CREAM}" stroke-width="12" stroke-linecap="round"/>'
            f'<path d="M104 -128 L66 -126 L92 -94 Z" fill="{CREAM}"/>')

def coins(x=0, y=0):
    return (f'<g transform="translate({x} {y})"><circle cx="-42" cy="28" r="52" fill="{AMBER}"/>'
            f'<circle cx="42" cy="28" r="52" fill="#fbbf24"/><circle cx="0" cy="-34" r="52" fill="{AMBER}"/>'
            f'<circle cx="0" cy="-34" r="34" fill="none" stroke="{CREAM}" stroke-width="8"/>'
            f'<circle cx="-42" cy="28" r="32" fill="none" stroke="{CREAM}" stroke-width="7" opacity=".8"/></g>')

def scale_icon():
    return f'''<rect x="-118" y="-62" width="236" height="196" rx="34" fill="{CREAM}"/>
<rect x="-72" y="-28" width="144" height="48" rx="14" fill="{DARK}"/>
<path d="M-44 4 L-16 -12 L14 2 L44 -14" fill="none" stroke="{TEAL}" stroke-width="9" stroke-linecap="round"/>
<ellipse cx="-48" cy="82" rx="34" ry="20" fill="{SAND}"/><ellipse cx="48" cy="82" rx="34" ry="20" fill="{SAND}"/>'''

def warning():
    return (f'<path d="M0 -105 L102 78 L-102 78 Z" fill="{AMBER}" stroke="{CREAM}" stroke-width="11" stroke-linejoin="round"/>'
            f'<rect x="-10" y="-38" width="20" height="68" rx="10" fill="{DARK}"/><circle cy="54" r="12" fill="{DARK}"/>')

def magnifier(x=0, y=0, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})"><circle r="72" fill="{CREAM}" opacity=".28"/>'
            f'<circle r="72" fill="none" stroke="{CREAM}" stroke-width="18"/>'
            f'<path d="M52 52 L128 128" stroke="{CORAL}" stroke-width="30" stroke-linecap="round"/></g>')

def sofa():
    return f'''<rect x="-168" y="-72" width="336" height="118" rx="36" fill="{TEAL}"/>
<rect x="-196" y="-18" width="72" height="112" rx="30" fill="{CORAL}"/>
<rect x="124" y="-18" width="72" height="112" rx="30" fill="{CORAL}"/>
<rect x="-150" y="34" width="300" height="62" rx="26" fill="{CREAM}"/>
<rect x="-140" y="96" width="24" height="42" fill="{BROWN}"/><rect x="116" y="96" width="24" height="42" fill="{BROWN}"/>'''

def droplet(x=0, y=0, s=1):
    return (f'<path transform="translate({x} {y}) scale({s})" d="M0 -92 Q62 -8 62 38 Q62 96 0 96 '
            f'Q-62 96 -62 38 Q-62 -8 0 -92Z" fill="{TEAL}"/>'
            f'<ellipse cx="-22" cy="34" rx="13" ry="24" fill="{CREAM}" opacity=".75" transform="translate({x} {y}) rotate(-14) scale({s})"/>')

def mouse_toy():
    return f'''<ellipse cx="-20" cy="28" rx="108" ry="66" fill="{CORAL}"/>
<circle cx="-108" cy="-18" r="34" fill="{CORAL}"/><circle cx="-108" cy="-18" r="17" fill="{SAND}"/>
<circle cx="-72" cy="8" r="8" fill="{DARK}"/><circle cx="-126" cy="34" r="9" fill="{DARK}"/>
<path d="M84 48 Q180 78 196 6" fill="none" stroke="{SAND}" stroke-width="13" stroke-linecap="round"/>
<path d="M-34 -34 Q-6 -92 52 -96 M-34 -34 Q22 -78 74 -58" fill="none" stroke="#22c55e" stroke-width="11" stroke-linecap="round"/>'''

def ball():
    return (f'<circle r="86" fill="{CORAL}"/>'
            f'<path d="M-86 0 Q0 -62 86 0 M-64 -58 Q0 12 64 -58 M-64 58 Q0 -12 64 58" fill="none" '
            f'stroke="{CREAM}" stroke-width="8" opacity=".85"/>'
            f'<path d="M74 56 Q150 104 196 52" fill="none" stroke="{CORAL}" stroke-width="9" stroke-linecap="round"/>')

def hospital():
    return f'''<rect x="-132" y="-58" width="264" height="188" rx="16" fill="{CREAM}"/>
<path d="M-150 -58 L0 -140 L150 -58 Z" fill="{CORAL}"/>
<path d="M-16 -44 L16 -44 L16 -18 L42 -18 L42 14 L16 14 L16 40 L-16 40 L-16 14 L-42 14 L-42 -18 L-16 -18 Z" fill="{CORAL}"/>
<rect x="-96" y="18" width="52" height="52" rx="8" fill="{TEAL}"/><rect x="44" y="18" width="52" height="52" rx="8" fill="{TEAL}"/>
<rect x="-30" y="42" width="60" height="88" rx="8" fill="{DARK}"/>'''

def laptop():
    return f'''<rect x="-142" y="-112" width="284" height="192" rx="20" fill="{DARK}"/>
<rect x="-122" y="-92" width="244" height="152" rx="12" fill="{CREAM}"/>
<circle cx="-18" cy="-16" r="52" fill="{CORAL}"/>
<path d="M-36 -42 L28 -16 L-36 12 Z" fill="{CREAM}"/>
<rect x="52" y="-58" width="48" height="13" rx="6" fill="{SAND}"/><rect x="52" y="-30" width="48" height="13" rx="6" fill="{SAND}"/>
<path d="M-168 96 L168 96 L142 132 L-142 132 Z" fill="{TEAL}"/>'''

def pot():
    return f'''<path d="M-138 -18 L138 -18 L116 112 Q112 134 84 134 L-84 134 Q-112 134 -116 112 Z" fill="{CORAL}"/>
<rect x="-152" y="-44" width="304" height="34" rx="17" fill="{DARK}"/>
<path d="M-70 -78 Q-92 -118 -66 -146 M0 -80 Q-22 -122 4 -152 M70 -78 Q48 -118 74 -146" fill="none" stroke="{CREAM}" stroke-width="13" stroke-linecap="round" opacity=".9"/>
<circle cx="0" cy="52" r="34" fill="{CREAM}"/><path d="M-20 52 Q0 36 22 52 Q0 68 -20 52Z" fill="{TEAL}"/>'''

def bag(label=TEAL):
    return f'''<path d="M-88 138 L-72 -88 Q-70 -122 -36 -122 L36 -122 Q70 -122 72 -88 L88 138 Z" fill="{CREAM}"/>
<rect x="-78" y="-122" width="156" height="34" rx="14" fill="{label}"/>
<circle cx="0" cy="6" r="48" fill="{label}"/>'''

def briefcase(x=0, y=0, s=1):
    return (f'<g transform="translate({x} {y}) scale({s})"><rect x="-112" y="-52" width="224" height="150" rx="24" fill="{BROWN}"/>'
            f'<path d="M-46 -52 L-46 -92 Q-46 -112 -24 -112 L24 -112 Q46 -112 46 -92 L46 -52" fill="none" stroke="{BROWN}" stroke-width="18"/>'
            f'<rect x="-112" y="6" width="224" height="18" fill="{DARK}"/>'
            f'<rect x="-26" y="-8" width="52" height="42" rx="10" fill="{AMBER}"/></g>')

def crown(x=0, y=0, s=1):
    return (f'<path transform="translate({x} {y}) scale({s})" d="M-92 52 L-108 -58 L-38 2 L0 -82 L38 2 L108 -58 L92 52 Z" '
            f'fill="{AMBER}"/><rect x="-92" y="52" width="184" height="24" rx="10" fill="{AMBER}" transform="translate({x} {y}) scale({s})"/>')

def ruler(x=0, y=0):
    ticks = ''.join(f'<path d="M{x + dx} {y - 96} L{x + dx} {y - 62}" stroke="{DARK}" stroke-width="7"/>'
                    for dx in range(-30, 34, 21))
    return (f'<rect x="{x - 42}" y="{y - 118}" width="84" height="236" rx="14" fill="{AMBER}"/>{ticks}'
            f'<path d="M{x - 30} {y + 30} L{x + 30} {y + 30}" stroke="{DARK}" stroke-width="7"/>')

def arrow(x=0, y=0, s=1, flip=False):
    d = -1 if flip else 1
    return (f'<path transform="translate({x} {y}) scale({d * s} {s})" d="M-88 -26 L34 -26 L34 -62 L102 0 '
            f'L34 62 L34 26 L-88 26 Z" fill="{AMBER}"/>')

def tag():
    return (f'<path d="M-118 -118 L52 -118 L138 -32 Q152 -16 138 2 L6 134 Q-12 150 -30 134 L-118 46 Z" fill="{CORAL}"/>'
            f'<circle cx="-72" cy="-72" r="24" fill="{CREAM}"/>')

def checklist():
    rows = ''.join(
        f'<rect x="-104" y="{y}" width="208" height="34" rx="16" fill="{SAND}"/>'
        f'<path d="M-84 {y + 17} L-70 {y + 30} L-44 {y + 2}" fill="none" stroke="{TEAL}" stroke-width="11" stroke-linecap="round"/>'
        for y in (-72, -8, 56))
    return f'<rect x="-132" y="-128" width="264" height="262" rx="24" fill="{CREAM}"/>{rows}'

def group(inner, x=800, y=370, s=1.25):
    return f'<g transform="translate({x} {y}) scale({s})">{inner}</g>'

# ---------------------------------------------------------------- topic inference
def scene(slug):
    """Return (animal_svg, icon_svg) inferred from slug keywords."""
    s = slug
    cat_svg, dog_svg, bird_svg = cat(), dog(), bird()

    def has(*words):
        return any(w in s for w in words)

    if has("dog", "pup"):
        return dog_svg, group(bowl() + bone(0, -118, 0.72), 810, 440, 1.25)
    if has("exotic", "bird", "parrot"):
        return bird_svg, group(fish(0, -70, 0.95) + bowl(False), 810, 430, 1.2)
    if has("carrier-backpack", "backpack"):
        return cat_svg, group(backpack(), 820, 360, 1.3)
    if has("aphis"):
        return cat_svg, group(carrier() + plane(30, -215, 0.85), 800, 430, 1.15)
    if has("travel", "traveling", "carrier"):
        extra = shield() if "safety" in s or "safe" in s else ""
        if extra:
            return cat_svg, group(carrier(), 760, 430, 1.1) + group(extra, 990, 215, 0.72)
        return cat_svg, group(carrier() + car(), 800, 400, 0.92) if "tips" in s else group(carrier(), 810, 390, 1.25)
    if has("litter"):
        if "senior" in s:
            return cat_svg, group(litterbox() + heart(150, -140, 0.62), 790, 430, 1.2)
        if "switch" in s or "brands" in s:
            return cat_svg, group(bag(TEAL), 665, 390, 0.95) + group(bag(CORAL), 945, 390, 0.95) + group(arrow(0, -150, 0.8), 805, 240, 1)
        if "deep" in s:
            return cat_svg, group(litterbox(), 760, 440, 1.2) + group(ruler(0, 0), 990, 380, 1.05)
        if "scratch" in s:
            return cat_svg, group(litterbox(scratch=True), 780, 430, 1.2)
        if "peeing" in s or "furniture" in s:
            return cat_svg, group(sofa(), 820, 300, 1.05) + group(litterbox(), 820, 520, 0.85)
        if "covered" in s:
            return cat_svg, group(litterbox(covered=True), 660, 420, 1.05) + group(litterbox(), 960, 420, 1.05)
        if "studio" in s or "apartment" in s or "where-to-put" in s:
            return cat_svg, group(house(), 820, 290, 1.05) + group(litterbox(), 820, 530, 0.85)
        return cat_svg, group(litterbox(), 810, 420, 1.3)
    if has("teeth", "dental"):
        return cat_svg, group(toothbrush(), 820, 370, 1.3)
    if has("nail", "trimming"):
        return cat_svg, group(paw(0, 30, 1.5, CREAM, 1) + scissors(128, -108, 0.72), 800, 370, 1.2)
    if has("hair-loss", "shedding"):
        return cat_svg, group(brush() + paw(-120, -150, 0.55, SAND, 0.9) + paw(120, -140, 0.45, SAND, 0.8), 810, 400, 1.2)
    if has("shampoo"):
        return cat_svg, group(bottle(CORAL) + bubbles(), 820, 380, 1.25)
    if has("grooming-products"):
        return cat_svg, group(brush(), 740, 470, 1.05) + group(bottle(TEAL), 950, 360, 1.05) + group(scissors(0, 0, 0.62), 700, 235, 1)
    if has("grooming"):
        return cat_svg, group(brush() + bubbles(), 810, 410, 1.2)
    if has("hospital", "vet", "health", "allerg"):
        if "allerg" in s:
            return cat_svg, group(house(), 790, 400, 1.15) + group(shield(), 985, 235, 0.78)
        return cat_svg, group(hospital() + heart(165, -150, 0.55), 810, 390, 1.25)
    if has("catnip", "toy", "play", "bored"):
        return cat_svg, group(mouse_toy() + leaf(120, -150, 0.62, 24), 810, 420, 1.2) if "catnip" in s \
            else group(ball(), 810, 410, 1.25)
    if has("training", "course"):
        return dog_svg, group(laptop(), 820, 390, 1.25)
    if has("water", "drink"):
        return cat_svg, group(bowl(False) + droplet(0, -165, 0.85), 810, 460, 1.25)
    if has("never-eat", "toxic", "danger"):
        return cat_svg, group(bowl(), 700, 470, 1.1) + group(warning(), 950, 330, 1.15)
    if has("treat"):
        return cat_svg, group(bowl() + heart(120, -150, 0.6), 810, 450, 1.25)
    if has("begs"):
        return cat_svg, group(bowl(), 780, 470, 1.15) + group(heart(0, 0, 0.85), 950, 275, 1)
    if has("label"):
        return cat_svg, group(can(), 760, 380, 1.25) + group(magnifier(0, 0, 0.95), 955, 300, 1)
    if has("wet-food-vs", "vs-dry"):
        return cat_svg, group(can(), 680, 380, 1.1) + group(bowl(), 950, 470, 1.05) + group(coins(0, 0), 815, 215, 0.72)
    if has("premium", "gourmet"):
        return cat_svg, group(can() + crown(0, -205, 0.82), 820, 420, 1.25)
    if has("wet-food", "how-much-wet"):
        return cat_svg, group(can(), 730, 380, 1.2) + group(scale_icon(), 960, 450, 0.92)
    if has("transition", "picky"):
        return cat_svg, group(bowl(), 665, 480, 0.95) + group(bowl(False), 955, 480, 0.95) + group(chart(), 810, 285, 0.95)
    if has("free-feeding", "scheduled", "how-often-feed", "work-all-day"):
        extra = briefcase(0, 0, 0.8) if "work" in s else None
        icon = group(clock(), 810, 300, 1.1) + group(bowl(), 810, 520, 1.0)
        if extra:
            icon += group(extra, 985, 500, 1)
        return cat_svg, icon
    if has("protein"):
        return cat_svg, group(fish(0, -95, 1.05) + bowl(), 810, 450, 1.2)
    if has("organic"):
        return cat_svg, group(bag("#22c55e") + leaf(118, -150, 0.72, 20), 810, 390, 1.2)
    if has("homemade", "recipes"):
        return cat_svg, group(pot() + fish(0, -215, 0.72), 820, 430, 1.2)
    if has("weight-loss", "diet-plan", "overweight"):
        return cat_svg, group(scale_icon(), 790, 430, 1.2) + group(heart(0, 0, 0.62), 985, 250, 1)
    if has("nutrition", "food", "feed", "diet"):
        return cat_svg, group(bowl() + fish(0, -150, 0.8) + leaf(140, -95, 0.5, 28), 810, 470, 1.2)
    if has("affordable", "services", "care-services"):
        return cat_svg, group(tag() + paw(-18, 18, 0.85, CREAM, 1) + coins(150, 130), 800, 370, 1.15)
    if has("busy", "balance-work"):
        return cat_svg, group(clock(), 745, 330, 1.05) + group(briefcase(0, 0, 0.95), 940, 470, 1)
    if has("checklist", "care-checklist"):
        return cat_svg, group(checklist(), 820, 370, 1.25)
    if has("apartment", "home", "indoor"):
        return cat_svg, group(house() + heart(150, -150, 0.55), 820, 390, 1.2)
    # generic pet-care fallback
    return cat_svg, group(bowl() + heart(125, -150, 0.6), 810, 450, 1.25)


def cover_svg(slug, index):
    animal, icon = scene(slug)
    c1, c2 = GRADIENTS[index % len(GRADIENTS)]
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675" role="img" aria-label="Take Pets Care illustration">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient></defs>
<rect width="1200" height="675" fill="url(#g)"/>
<circle cx="1050" cy="80" r="230" fill="{CREAM}" opacity="0.10"/><circle cx="90" cy="620" r="200" fill="{CREAM}" opacity="0.08"/><circle cx="600" cy="345" r="265" fill="{CREAM}" opacity="0.07"/>
{animal}
{icon}
{paw(108, 92)}
<text x="158" y="104" font-family="Georgia,serif" font-size="30" font-weight="bold" fill="{CREAM}">Take Pets Care</text>
</svg>
'''


def main():
    force = "--force" in sys.argv
    data = json.loads(POSTS.read_text(encoding="utf-8"))
    posts = data["posts"] if isinstance(data, dict) else data
    OUT.mkdir(parents=True, exist_ok=True)
    created, skipped = [], []
    for i, post in enumerate(posts):
        slug = post["slug"]
        dest = OUT / f"{slug}-v2.svg"
        if dest.exists() and not force:
            skipped.append(slug)
            continue
        dest.write_text(cover_svg(slug, i), encoding="utf-8")
        created.append(slug)
    print(f"posts={len(posts)} created={len(created)} skipped_existing={len(skipped)}")
    for slug in created:
        print(f"  created public/images/{slug}-v2.svg")
    for slug in skipped:
        print(f"  skipped (exists) public/images/{slug}-v2.svg")


if __name__ == "__main__":
    main()
