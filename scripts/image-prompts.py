"""Write content/image-prompts.json: one image-generation prompt per ComicMutant character (ruling S23).
Usage: python3 scripts/image-prompts.py   (re-run after profiles change; hand edits go in OVERRIDES below)

Who gets what:
- Original fighters (our own IP) and Hindu figures -> a full portrait of the character.
- Marvel / DC / anime / other / Indian-comic characters belong to their owners. Their likeness, costume and logo are
  copyrighted, so they get an original *theme scene* instead: the mood, palette and motif, with no character in it.
- Sikh, Jain and Buddhist figures stay image-free (S20) and get no prompt."""
import glob, json, re

STYLE = ('Cinematic 3D-render realism blended with hand-painted texture, volumetric light, rich depth, '
         'razor-sharp focus, ultra-detailed, high dynamic range, clean composition with one clear subject.')
AVOID = ('Avoid: text, letters, captions, watermark, signature, logo, flags, frame border, extra limbs, '
         'distorted hands or face, blur, noise, low resolution.')
RESPECT = ('Reverent and family-friendly: fully and traditionally clothed, dignified pose, no blood, no gore, '
           'no severed heads or bodies, no nudity.')
SACRED_LOOK = {
    'trimurti': 'divine radiance, a soft halo of light, temple-gold and sky tones',
    'deva': 'divine radiance, a soft halo of light, celestial palace setting',
    'devi': 'divine radiance, a soft halo of light, lotus and silk, jewel tones',
    'avatar': 'divine radiance, heroic stance, epic sky',
    'divine-being': 'mythic and luminous, celestial setting',
    'asura': 'imposing and powerful but not frightening for children, dramatic dusk light, palace or battlefield '
             'at a distance',
    'rishi': 'serene sage in a forest hermitage, morning light through trees, sacred fire glowing softly',
    'bhakti': 'devotional saint of medieval India, temple courtyard, warm lamp light, period-accurate dress',
    'ramayana': 'scene-setting from the Ramayana, ancient Indian royal and forest settings',
    'mahabharata': 'scene-setting from the Mahabharata, ancient Indian court and Kurukshetra settings',
    'krishna-leela': 'Vrindavan setting, Yamuna river, cows, flowering kadamba trees, playful and tender',
    'purana': 'scene-setting from the Puranas, ancient Indian sacred landscape',
}
OVERRIDES = {}  # slug -> extra sentence, for hand fixes after review

def clean(s): return re.sub(r'\s+', ' ', s or '').strip()

def sentences(s, n=320):
    """Whole sentences only, up to about n characters."""
    out = ''
    for x in re.split(r'(?<=[.!?])\s+', clean(s)):
        if out and len(out) + len(x) > n: break
        out += x + ' '
    return out.strip()

NAMES = {'black': (20, 20, 20), 'charcoal': (60, 60, 66), 'slate grey': (110, 118, 130), 'silver': (192, 192, 200),
         'white': (245, 245, 240), 'cream': (240, 228, 200), 'crimson': (200, 16, 46), 'scarlet': (230, 40, 30),
         'maroon': (120, 20, 30), 'orange': (240, 130, 20), 'saffron': (244, 163, 0), 'gold': (242, 194, 48),
         'yellow': (250, 220, 40), 'olive': (110, 120, 40), 'green': (40, 150, 60), 'emerald': (10, 120, 80),
         'teal': (42, 157, 143), 'turquoise': (60, 200, 200), 'sky blue': (100, 170, 230), 'royal blue': (40, 70, 200),
         'navy': (20, 30, 80), 'indigo': (60, 40, 130), 'violet': (130, 60, 200), 'magenta': (200, 40, 150),
         'pink': (240, 150, 180), 'brown': (120, 70, 40), 'tan': (185, 120, 75), 'rust': (124, 45, 18)}

def colour(h):
    h = (h or '').lstrip('#')
    if not re.fullmatch(r'[0-9a-fA-F]{6}', h): return h
    c = tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
    return min(NAMES, key=lambda k: sum((a - b) ** 2 for a, b in zip(NAMES[k], c)))

# Researched visual briefs (content/image-iconography/*.json): subject, look, must, avoid, setting, sources.
ICON = {x['slug']: x for f in sorted(glob.glob('content/image-iconography/*.json')) for x in json.load(open(f))}

def positive(t):
    """FLUX has no negative prompt: naming a thing invites it. Strip 'no X' / '(blank)' style phrases."""
    t = re.sub(r'\((?:blank|generic|plain)[^)]*\)', '', t)
    t = re.sub(r',?\s*\b(?:no|without)\s+(?:readable|legible)?\s*(?:text|people|figures|branding|letters)\b[^.,;]*', '', t, flags=re.I)
    return re.sub(r'\s+([.,;])', r'\1', t)

def scene(i, style):
    """Scene prompt, positive wording only."""
    return clean(positive(f"Original cinematic concept-art environment: {i['subject']}. {i['look']} Setting: {i.get('setting', '')}. "
                          f"Clearly showing: {'; '.join(i.get('must') or [])}. A quiet, empty place seen as one unified wide view, "
                          f"plain unmarked surfaces. {style}"))

def from_icon(i, kind, style_tail):
    """Prompt led by the researched look: subject first, exact features next, style last."""
    avoid = ', '.join(i.get('avoid') or [])
    return clean(f"{kind}: {i['subject']}. {i['look']} Setting: {i.get('setting', '')}. "
                 f"Must clearly show: {'; '.join(i.get('must') or [])}. {style_tail} "
                 + (f"Do not show: {avoid}. " if avoid else '') + AVOID)

out = []
for p in sorted(glob.glob('content/sacred/hindu/*.json')):
    d = json.load(open(p))
    if d['slug'] in ICON:
        kindw = 'Original portrait' if d['group'] == 'asura' else 'Original devotional portrait in Hindu iconography'
        out.append(dict(id=f"sacred-{d['slug']}", group='sacred', slug=d['slug'], name=d['name'], kind='portrait',
                        aspect='3:4', out=f"public/assets/ai/sacred/{d['slug']}",
                        prompt=from_icon(ICON[d['slug']], kindw, f"{STYLE} {RESPECT} {OVERRIDES.get(d['slug'], '')}")))
        continue
    em = ', '.join(d.get('emblems') or [])
    kindw = 'portrait' if d['group'] == 'asura' else 'devotional portrait'
    text = (f"Original {kindw} of {d['name']} from Hindu tradition: {d['role']}. "
            f"{sentences(d.get('kidSummary') or d['summary'])} "
            + (f"Show the traditional iconography: {em}. " if em else '')
            + f"{SACRED_LOOK.get(d['group'], 'divine radiance')}. {STYLE} {RESPECT} {OVERRIDES.get(d['slug'], '')} {AVOID}")
    out.append(dict(id=f"sacred-{d['slug']}", group='sacred', slug=d['slug'], name=d['name'], kind='portrait',
                    aspect='3:4', out=f"public/assets/ai/sacred/{d['slug']}", prompt=clean(text)))

for p in sorted(glob.glob('content/fighters/*.json')):
    d = json.load(open(p)); r = d['rig']; pal = d['theme']['palette']
    if d['slug'] in ICON:
        out.append(dict(id=f"fighter-{d['slug']}", group='fighters', slug=d['slug'], name=d['name'].title(),
                        kind='portrait', aspect='3:4', out=f"public/assets/ai/fighters/{d['slug']}",
                        prompt=from_icon(ICON[d['slug']], 'Original comic-book fighter, full-body character design',
                                         f"{STYLE} Family-friendly action, no blood. {OVERRIDES.get(d['slug'], '')}")))
        continue
    text = (f"Original comic-book fighter character design, full-body hero shot: {d['name'].title()}, known as "
            f"{d['alias'].title()}, a {d['kind']} ({d['archetype'].replace('-', ' ')}). {sentences(d['bio'], 400)} "
            f"Build {r['build']}, headgear {r['head']}, {'with a cape' if r.get('cape') else 'no cape'}, "
            f"suit colour {colour(r['suit'])} with {colour(r['trim'])} trim, {colour(r['eye'])} eyes, {colour(r['skin'])} skin, emblem shaped like a {r['emblem']}. "
            f"Signature move: {d['special']['name']}. Palette {colour(pal['c1'])}, {colour(pal['c2'])}, {colour(pal['c3'])}; mood "
            f"{d['theme'].get('mood', 'bold')}. Dynamic three-quarter pose on a simple city-rooftop backdrop. "
            f"{STYLE} Family-friendly action, no blood. {OVERRIDES.get(d['slug'], '')} {AVOID}")
    out.append(dict(id=f"fighter-{d['slug']}", group='fighters', slug=d['slug'], name=d['name'].title(),
                    kind='portrait', aspect='3:4', out=f"public/assets/ai/fighters/{d['slug']}", prompt=clean(text)))

for p in sorted(glob.glob('content/characters/*/*.json')):
    d = json.load(open(p)); t = d.get('theme') or {}; pal = t.get('palette') or {}
    if d['slug'] in ICON:
        out.append(dict(id=f"theme-{d['slug']}", group=f"theme-{d['universe']}", slug=d['slug'], name=d['name'],
                        kind='theme', aspect='16:9', out=f"public/assets/ai/themes/{d['slug']}",
                        prompt=scene(ICON[d['slug']], STYLE)))
        continue
    text = (f"Original atmospheric concept-art scene that evokes the theme of '{t.get('motif', 'heroism')}' with a "
            f"{t.get('mood', 'dramatic')} mood, in colours {', '.join(dict.fromkeys(colour(v) for v in pal.values())) or 'deep blues and golds'}. "
            "No people, no characters, no faces, no costumes, no masks, no emblems, no logos, no symbols from any "
            "existing comic, film or anime: an empty, cinematic environment only (city, sky, light, weather, "
            f"objects of nature). {STYLE} {AVOID}")
    out.append(dict(id=f"theme-{d['slug']}", group=f"theme-{d['universe']}", slug=d['slug'], name=d['name'],
                    kind='theme', aspect='16:9', out=f"public/assets/ai/themes/{d['slug']}", prompt=clean(text)))

# --- Hero portraits (Marvel, DC, Indian comics/series): the CHARACTER is the subject, background is soft. ---
HERO_STYLE = ('Original hand-painted comic-book illustration with cinematic lighting. The hero fills the frame as one '
              'clear subject: razor-sharp focus, crisp clean linework, richly detailed costume and face, strong rim '
              'light on the figure, centred full-body composition. The background is a simple place seen through '
              'heavy depth-of-field blur, dim, muted and low in contrast so the character stands out. Correct anatomy: exactly two arms and two hands, each hand holds at most one object, any other weapon rests sheathed on the back or belt.')
FEMALE = ('An adult woman with a fit, toned athletic hourglass figure, elegant, classy and glamorous with a poised confident look, perfect curves, '
          'wearing her canonical form-fitting costume in sleek skin-tight fabric, with tight leggings where her costume covers the legs.')
HERO_FILES = sorted(glob.glob('content/image-iconography/heroes-*.json')) + sorted(glob.glob('content/image-iconography/raj-comics-new.json'))
for f in HERO_FILES:
    for i in json.load(open(f)):
        glam = ' ' + FEMALE if i.get('gender') == 'f' and i.get('adult', True) else ''
        sub = i['subject'].rstrip('. ')
        pose = i.get('pose', 'a confident heroic stance').rstrip('. ')
        text = (f"Original comic-book character illustration, full-body: {sub}. {i['look']} "
                f"Pose: {pose}.{glam} "
                f"Must clearly show: {'; '.join(i.get('must') or [])}. "
                f"Background (soft and blurred): {i.get('setting', 'a simple city skyline').rstrip('. ')}. {HERO_STYLE} "
                "Family-friendly action, no blood. " + AVOID.replace(" blur,", ""))
        out.append(dict(id=f"hero-{i['slug']}", group='heroes', slug=i['slug'], name=i.get('name', i['slug']),
                        kind='portrait', aspect='3:4', out=f"public/assets/ai/heroes/{i['slug']}", prompt=clean(positive(text))))

json.dump(out, open('content/image-prompts.json', 'w'), indent=2, ensure_ascii=False)
open('content/image-prompts.json', 'a').write('\n')
from collections import Counter
print(len(out), 'prompts', dict(Counter(o['group'].split('-')[0] for o in out)), len(ICON), 'researched')
