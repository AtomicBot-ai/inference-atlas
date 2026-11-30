"""Validate the curated code-lineage dataset."""
from urllib.parse import urlsplit
TYPES = {'fork', 'derived', 'uses', 'extension', 'borrows', 'inspired', 'backend'}

def validate_relationships(data, catalog):
    if data.get('version') != 1:
        raise ValueError('Unknown relationship schema version')
    ids = {p['id'] for p in catalog['projects']}
    seen = set()
    for f in data['ecosystems']:
        if f['id'] in seen or not f['projects'] or not f['roots']:
            raise ValueError('Invalid ecosystem: ' + f['id'])
        seen.add(f['id'])
        if set(f['projects']) - ids or set(f['roots']) - set(f['projects']):
            raise ValueError('Unknown ecosystem project: ' + f['id'])
    seen.clear()
    for e in data['edges']:
        a,b,kind,en,ru,source=e
        if a not in ids or b not in ids or a == b or kind not in TYPES or (a,b,kind) in seen or not en or not ru:
            raise ValueError('Invalid relationship: ' + repr(e))
        u=urlsplit(source)
        if u.scheme!='https' or not u.hostname or u.username or u.password:
            raise ValueError('Invalid source: '+source)
        seen.add((a,b,kind))
