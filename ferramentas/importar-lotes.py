import json
import os
import sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PASTA = os.path.join(RAIZ, "dados", "lotes")
SAIDA = os.path.join(RAIZ, "js", "dados", "lotes-gerados.js")


def ler(caminho):
    with open(caminho, encoding="utf-8") as f:
        return json.load(f)


def principal():
    lotes = {"classes": [], "especies": [], "antecedentes": [], "subclasses": [], "magias": [], "licenca": ""}
    ids = {"subclasses": set(), "magias": set()}
    arquivos = []
    for pasta, _, nomes in os.walk(PASTA):
        for nome in nomes:
            arquivos.append(os.path.join(pasta, nome))
    for caminho in sorted(arquivos):
        nome = os.path.basename(caminho)
        if nome == "classes_srd52.json":
            lotes["classes"] = ler(caminho)["classes"]
        elif nome == "species_phb2024.json":
            lotes["especies"] = ler(caminho)["species"]
        elif nome == "backgrounds_phb2024.json":
            lotes["antecedentes"] = ler(caminho).get("detailed_srd_backgrounds", [])
        elif nome == "subclasses.json":
            for s in ler(caminho)["subclasses"]:
                if s["id"] not in ids["subclasses"]:
                    ids["subclasses"].add(s["id"])
                    lotes["subclasses"].append(s)
        elif nome == "magias.json":
            for m in ler(caminho)["magias"]:
                if m["id"] not in ids["magias"]:
                    ids["magias"].add(m["id"])
                    lotes["magias"].append(m)
        elif nome == "LICENSE.txt" and not lotes["licenca"]:
            with open(caminho, encoding="utf-8") as f:
                lotes["licenca"] = f.read().strip()
    with open(SAIDA, "w", encoding="utf-8") as f:
        f.write("window.LOTES = " + json.dumps(lotes, ensure_ascii=False, separators=(",", ":")) + ";\n")
    print("classes", len(lotes["classes"]), "| especies", len(lotes["especies"]), "| subclasses", len(lotes["subclasses"]), "| magias", len(lotes["magias"]))
    print("gerado:", SAIDA)


if __name__ == "__main__":
    sys.exit(principal())
