"""Derive a navigable graph solely from catalog and guide records."""


def derive_graph(catalog, learning):
    nodes, edges = [], []
    for project in catalog["projects"]:
        nodes.append(dict(id="project-"+project["id"], type="project", name=project["name"],
                          family=project["category"], platforms=project["platforms"], href=project["dossier_url"]))
    for mechanism in learning["mechanisms"]:
        mid = "mechanism-"+mechanism["id"]
        nodes.append(dict(id=mid, type="mechanism", title=mechanism["title"], aliases=mechanism.get("aliases", []),
                          description=mechanism["description"], family=mechanism.get("kind"), href="learn.html#"+mid))
        for evidence in mechanism["implementations"]:
            edges.append(dict(start="project-"+evidence["project_id"], end=mid,
                              relation=evidence.get("relation", "documents"), evidence=evidence))
    for group, kind, relation in (("bottlenecks","bottleneck","addresses"), ("stages","stage","relevant_to")):
        for row in learning[group]:
            key = kind+"-"+row["id"]
            nodes.append(dict(id=key, type=kind, title=row["title"], description=row["description"], href=("lecture.html#full/"+{"request":"lifecycle","prefill":"prefill","decode":"prefill","state":"memory","execution":"hardware"}[row["id"]] if kind=="stage" else "learn.html#"+key)))
            for mechanism in row["mechanisms"]:
                edges.append(dict(start="mechanism-"+mechanism, end=key, relation=relation))
    return dict(nodes=nodes, edges=edges)
