"""Validate and render evidence-linked learning data."""
from html import escape
import re
SLUG = re.compile(r'[a-z0-9]+(?:-[a-z0-9]+)*')

def decision_anchors(decision):
    legacy = decision.get('legacy_anchor') or 'decision-' + re.sub(r'[^a-z0-9]+', '-', decision['title'].lower()).strip('-')
    stable = 'decision-' + decision['id'] if decision.get('id') else legacy
    return stable, legacy


def resolve_evidence(link, dossier):
    for decision in dossier['decisions']:
        if link.get('decision_id') and decision.get('id') != link['decision_id']:
            continue
        title = link.get('decision_title')
        if title and decision['title'] != title:
            old_anchor = 'decision-' + re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
            if decision.get('legacy_anchor') != old_anchor:
                continue
        if link.get('decision_id') or link.get('decision_title'):
            return decision
    raise ValueError(f"Unknown dossier decision: {link}")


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
    group_ids = set()
    members = []
    for group in data["problem_groups"]:
        if group["id"] in group_ids or not SLUG.fullmatch(group["id"]) or not group["mechanisms"]:
            raise ValueError(f"Invalid mechanism group: {group['id']}")
        localized(group, "title")
        group_ids.add(group["id"])
        members.extend(group["mechanisms"])
    if len(members) != len(set(members)) or set(members) != mechanisms:
        raise ValueError("Every mechanism needs exactly one primary problem group")
    mapped = set()
    for pid, dossier in dossiers.items():
        anchors = set()
        bibliography = {url for _, url in dossier["sources"]}
        for decision in dossier['decisions']:
            if set(decision.get("source_urls", [])) - bibliography:
                raise ValueError(f"Decision cites an unlisted source in {pid}")
            names = set(decision_anchors(decision))
            if anchors & names or any(not SLUG.fullmatch(name) for name in names):
                raise ValueError(f'Invalid or duplicate decision anchor in {pid}')
            anchors.update(names)
    for m in data['mechanisms']:
        localized(m,'tradeoff'); seen=set()
        for link in m['implementations']:
            pid = link['project_id']
            if pid not in projects or pid not in dossiers: raise ValueError(f'Unknown project: {pid}')
            decision = resolve_evidence(link, dossiers[pid])
            source = link.get("source_url")
            if source is not None or link.get("evidence_kind") not in (None, "editorial"):
                bibliography = {url for _, url in dossiers[pid]["sources"]}
                if not source or source not in decision.get("source_urls", []) or source not in bibliography:
                    raise ValueError(f"Source does not match decision {pid}/{decision.get('id')}: {source}")
            anchor = decision_anchors(decision)[0]
            if (pid, anchor) in seen: raise ValueError(f'Duplicate evidence: {pid} / {anchor}')
            seen.add((pid, anchor))
            mapped.add(pid)
            if 'decision_id' in link:
                if link.get('locator') != f'projects/{pid}.html#{anchor}':
                    raise ValueError(f'Invalid evidence locator: {pid}')
                if link.get('relation') not in {'implements','supports','uses','researches','documents'} or link.get('status') not in {'documented','uncertain','historical'}:
                    raise ValueError(f'Invalid evidence relation/status: {pid}')
                if link.get('evidence_kind') not in {'editorial','code','paper','official_docs','author_benchmark','independent_reproduction'}:
                    raise ValueError(f'Invalid evidence kind: {pid}')
    if 'coverage' in data:
        coverage = data['coverage']
        if set(coverage) != projects or set(coverage.values()) - {'mapped','insufficient_evidence','not_applicable'} or {p for p,s in coverage.items() if s=='mapped'} != mapped:
            raise ValueError('Coverage does not match reviewed projects and evidence')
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
