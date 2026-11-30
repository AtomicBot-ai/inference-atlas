"""Render the recorded execution path, preserving decision and source locators."""
from html import escape
from learning import SLUG


def validate_architecture(records, dossiers):
    for pid, record in records.items():
        dossier = dossiers[pid]
        if record["decision_id"] not in {d.get("id") for d in dossier["decisions"]}:
            raise ValueError(f"Missing architecture decision in {pid}")
        if record["source"] not in {url for _, url in dossier["sources"]}:
            raise ValueError(f"Unknown architecture source in {pid}")
        nodes = record["components"]
        ids = {n["id"] for n in nodes}
        if len(ids) != len(nodes) or not all(SLUG.fullmatch(n["id"]) and n["kind"] and n["label"] for n in nodes):
            raise ValueError(f"Invalid architecture components in {pid}")
        if not record["flows"] or any(f["start"] not in ids or f["end"] not in ids or not f["action"] for f in record["flows"]):
            raise ValueError(f"Invalid architecture flow in {pid}")


def diagram_html(record, category):
    if not record:
        return ""
    nodes = {n["id"]: n for n in record["components"]}
    flows = []
    def text(row, key):
        label = escape(row[key])
        if key + "_ru" in row:
            return f'<span data-en="{label}" data-ru="{escape(row[key + "_ru"])}">{label}</span>'
        return label

    for flow in record["flows"]:
        start, end = (nodes[flow[k]] for k in ("start","end"))
        flows.append(f'<li><strong>{text(start,"label")}</strong> → {text(flow,"action")} → <strong>{text(end,"label")}</strong></li>')
    title = {"kernel":("Kernel data flow","Поток данных ядра"), "compiler":("Compilation path","Путь компиляции")}.get(category,("Execution path","Путь исполнения"))
    return (f'<section class="project-dossier-feature"><h2 data-en="{title[0]}" data-ru="{title[1]}">{title[0]}</h2>'
            f'<ol class="architecture-flow">{"".join(flows)}</ol>'
            f'<a href="#decision-{escape(record["decision_id"])}" data-en="Engineering decision" data-ru="Инженерное решение">Engineering decision</a> · '
            f'<a href="{escape(record["source"])}" data-en="Source ↗" data-ru="Источник ↗">Source ↗</a></section>')
