"""Validate and render evidence-linked learning data."""
from html import escape
import re
SLUG = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')

def validate_learning(data, catalog, dossiers):
    if data.get('version') != 1: raise ValueError('Unsupported learning schema')
    projects = {p['id'] for p in catalog['projects']}
    def localized(row,key):
        if not all(isinstance(row[key].get(l),str) and row[key][l].strip() for l in ('en','ru')): raise ValueError(f'Missing EN/RU {key}: {row["id"]}')
    for group in ('mechanisms','stages','bottlenecks','stack'):
        ids=set()
        for row in data[group]:
            id=row['id']
            if not SLUG.fullmatch(id) or id in ids: raise ValueError(f'Invalid or duplicate {group} id: {id}')
            ids.add(id)
            for key in ('title','description'): localized(row,key)
    mechanisms={m['id'] for m in data['mechanisms']}
    for m in data['mechanisms']:
        localized(m,'tradeoff'); seen=set()
        for link in m['implementations']:
            pid,title=link['project_id'],link['decision_title']
            if pid not in projects or pid not in dossiers: raise ValueError(f'Unknown project: {pid}')
            if title not in {d['title'] for d in dossiers[pid]['decisions']}: raise ValueError(f'Unknown dossier decision: {pid} / {title}')
            if (pid,title) in seen: raise ValueError(f'Duplicate evidence: {pid} / {title}')
            seen.add((pid,title))
    for group in ('stages','bottlenecks'):
        for row in data[group]:
            refs=row['mechanisms']
            if not refs or len(set(refs))!=len(refs) or set(refs)-mechanisms: raise ValueError(f'Bad mechanism refs: {row["id"]}')
    categories=[c for row in data['stack'] for c in row['categories']]
    if len(set(categories))!=len(categories) or set(categories)!=set(catalog['categories']): raise ValueError('Stack must cover all categories exactly once')

def project_learning_links(project_id, learning):
    relevant=[m for m in learning['mechanisms'] if any(r['project_id']==project_id for r in m['implementations'])]
    if not relevant: return ''
    links=''.join(f'<li><a href="../learn.html#mechanism-{escape(m["id"])}">{escape(m["title"]["en"])} ↗</a></li>' for m in relevant)
    return '<section class="project-dossier-feature"><h2>Related mechanisms</h2><ul class="project-dossier-sources">'+links+'</ul></section>'
