"""Build the comparison workspace from the same dossiers and diagrams as the project pages."""


def comparison_data(config, learning, dossiers, architecture):
    ids = {m["id"] for m in learning["mechanisms"]}
    for preset in config["presets"]:
        if not 2 <= len(set(preset)) == len(preset) <= 4 or set(preset)-dossiers.keys():
            raise ValueError(f"Invalid comparison preset: {preset}")
    for scenario in config["scenarios"]:
        if not scenario["mechanisms"] or set(scenario["mechanisms"])-ids:
            raise ValueError(f"Unknown scenario mechanism: {scenario['id']}")
    assessments = config.get("assessments", [])
    seen = set()
    for record in assessments:
        pid, mid = record["project_id"], record["mechanism_id"]
        key = (pid, mid)
        if key in seen or pid not in dossiers or mid not in ids:
            raise ValueError(f"Invalid scoped assessment: {key}")
        seen.add(key)
        if record["status"] not in {"not_applicable", "explicitly_unsupported"} or not record["scope"].strip():
            raise ValueError(f"Missing assessment status or scope: {key}")
        dossier = dossiers[pid]
        if record["source"] not in {url for _, url in dossier["sources"]} or record["decision_id"] not in {d.get("id") for d in dossier["decisions"]}:
            raise ValueError(f"Missing assessment evidence: {key}")
        if any(e["project_id"] == pid for m in learning["mechanisms"] if m["id"] == mid for e in m["implementations"]):
            raise ValueError(f"Conflicting assessment for a documented mechanism: {key}")
    notes = config.get("architecture_notes", {})
    for pid, rows in notes.items():
        if pid not in dossiers or len(rows) != 3:
            raise ValueError(f"Invalid architectural comparison for {pid}")
        anchors = {entry.get("id") for entry in dossiers[pid]["decisions"]}
        for row in rows:
            if row["decision_id"] not in anchors or not all(row["text"].get(k) for k in ("en", "ru")):
                raise ValueError(f"Missing comparison evidence for {pid}")
    for preset in config.get("architecture_sets", []):
        if preset not in config["presets"] or set(preset) - notes.keys():
            raise ValueError(f"Incomplete architectural comparison: {preset}")
    return {**config, "assessments":assessments, "architecture":architecture, "profiles":{
        pid:{"summary":d["summary"], "summary_ru":d.get("summary_ru"), "fit":d["fit"], "fit_ru":d.get("fit_ru"), "sources":d["sources"],
             "decisions_ru":{row["id"]:row["body_ru"] for row in d["decisions"] if "body_ru" in row},
             "decisions":{row["id"]:row["body"] for row in d["decisions"] if "id" in row}}
        for pid,d in dossiers.items()}}
