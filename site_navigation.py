"""Shared navigation for generated pages and validation of expanded lecture prose."""
import re
from html import escape

NAV = [
    ("index.html#directory", "Projects", "Проекты"),
    ("graph.html", "Engine families", "Родство движков"),
    ("learn.html", "Technologies", "Технологии"),
    ("compare.html", "Compare", "Сравнение"),
    ("lecture.html", "Lecture", "Лекция"),
]
def validate_story(story, lecture):
    ids={s["id"] for s in lecture}
    if set(story)!=ids:
        raise ValueError("Lecture story must cover all scenes")
    for key, row in story.items():
        for lang in ("en","ru"):
            if not isinstance(row[lang], list) or len(row[lang]) < 2 or any(not p.strip() for p in row[lang]):
                raise ValueError("Incomplete lecture story: "+key+"/"+lang)
def apply_site_navigation(output):
    for path in output.rglob("*.html"):
        if path.parent != output and path.parent != output/"projects":
            continue
        nested=path.parent != output
        prefix="../" if nested else ""
        current=0 if nested or path.name=="index.html" else 1 if path.name in ("graph.html","evidence-graph.html") else 2 if path.name in ("learn.html","study.html","evolution.html") else 3 if path.name=="compare.html" else 4 if path.name=="lecture.html" else -1
        links=[]
        for i,(href,en,ru) in enumerate(NAV):
            active=' aria-current="page"' if i==current else ""
            links.append(f'<a href="{prefix}{href}"{active} data-nav-en="{escape(en)}" data-nav-ru="{escape(ru)}">{escape(en)}</a>')
        header=f'<header class="site-header"><a class="brand site-brand" href="{prefix}index.html">INFERENCE<span class="red">/</span>ATLAS</a><nav class="site-nav" aria-label="Main navigation">{"".join(links)}</nav><select id="language-select" aria-label="Language / Язык"><option value="en">EN</option><option value="ru">RU</option><option value="fr">FR</option><option value="es">ES</option><option value="de">DE</option></select></header>'
        html=path.read_text(encoding="utf-8")
        html,n=re.subn(r'<header class="(?:bar|guide-bar|human-bar)"[\s\S]*?</header>',lambda _:header,html,count=1)
        if not n:
            continue
        html=re.sub(r'<a\b[^>]*href="(?:\.\./)?history\.html"[^>]*>[\s\S]*?</a>',"",html)
        html=html.replace("</head>",f'<link rel="stylesheet" href="{prefix}site-nav.css"><script src="{prefix}site-nav.js" defer></script></head>')
        path.write_text(html,encoding="utf-8")
