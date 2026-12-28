"""Collects the source lines the films are written with, from the public repositories: python studio/collect.py"""
import json
import re
import urllib.request
from pathlib import Path

OWNER = "Amine-icame"
SETS = {
    "ebank": ("Ebank-App", r"ebank-backend/src/main/.*\.java$"),
    "breaker": ("microservice-commandes", r"src/main/.*\.java$"),
    "delivery": ("delivery-microservices-pfa", r"src/main/.*\.java$"),
    "xray": ("Projet_Pneumonie_IA", r"\.(py|ipynb)$"),
}
# Never print anything that could be a credential, a personal detail or an address.
SKIP = re.compile(r"secret|passw|pwd|api_?key|private|credential|jdbc|https?:|localhost|@\w+\.\w|\b[\w+/=-]{28,}\b", re.I)
NOISE = re.compile(r"^(import|package|from\s|//|/?\*|#|[{}()\[\];,\s]*$)")


def get(url: str) -> str:
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "studio"}), timeout=30) as r:
        return r.read().decode("utf-8", "replace")


def lines(path: str, text: str) -> list[str]:
    if path.endswith(".ipynb"):
        text = "\n".join("".join(c["source"]) for c in json.loads(text)["cells"] if c["cell_type"] == "code")
    text = re.sub(r"/\*.*?\*/|\"\"\".*?\"\"\"", "", text, flags=re.S)
    out = []
    for raw in text.splitlines():
        s = re.sub(r"\s+(//|#)\s.*$", "", " ".join(raw.split()))
        if len(s) > 3 and s.isascii() and not NOISE.match(s) and not SKIP.search(s):
            out.append(s)
    return out


if __name__ == "__main__":
    result = {}
    for name, (repo, pattern) in SETS.items():
        tree = json.loads(get(f"https://api.github.com/repos/{OWNER}/{repo}/git/trees/HEAD?recursive=1"))["tree"]
        paths = [t["path"] for t in tree if t["type"] == "blob" and re.search(pattern, t["path"])]
        found = [s for p in paths for s in lines(p, get(f"https://raw.githubusercontent.com/{OWNER}/{repo}/HEAD/{urllib.request.quote(p)}"))]
        result[name] = found
        print(f"{name}: {len(paths)} files, {len(found)} lines, {sum(map(len, found))} characters")
    Path(__file__).with_name("code.js").write_text("// Written by collect.py from the public repositories.\nexport const CODE = " + json.dumps(result, indent=0) + ";\n", encoding="utf-8")
