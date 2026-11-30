"""Check catalog facet values independently of the nine navigation categories."""

FIELDS = {"type": False, "generation": True, "architecture": True,
          "directions": True, "maturity": False}


def validate_classification(schema, projects):
    if set(schema) != set(FIELDS):
        raise ValueError("Invalid classification dimensions")
    for key, multiple in FIELDS.items():
        axis = schema[key]
        if axis["multiple"] is not multiple or "unknown" not in axis["values"]:
            raise ValueError(f"Invalid classification axis: {key}")
        for label in [axis["title"], *axis["values"].values()]:
            if not all(label.get(lang, "").strip() for lang in ("en", "ru")):
                raise ValueError(f"Incomplete classification label: {key}")
    for project in projects:
        facets = project.get("facets", {})
        if facets.keys() != FIELDS.keys():
            raise ValueError(f"Incomplete classification for {project['id']}")
        for key, multiple in FIELDS.items():
            value = facets[key]
            values = value if multiple else [value]
            if (not isinstance(values, list) or not values
                    or any(not isinstance(v, str) or v not in schema[key]["values"] for v in values)
                    or len(values) != len(set(values))
                    or ("unknown" in values and len(values) > 1)):
                raise ValueError(f"Invalid {key} for {project['id']}")
        if facets["maturity"] != "unknown":
            evidence = project.get("maturity_evidence", {})
            if not evidence.get("url", "").startswith("https://") or not all(
                    evidence.get(lang, "").strip() for lang in ("en", "ru")):
                raise ValueError(f"Missing maturity evidence for {project['id']}")

