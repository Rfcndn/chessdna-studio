"""Takes over pictures of the app made by tool/app_screens.dart in ChessDNA.

python scripts/import-screens.py <folder with the pictures>   (needs Pillow)

Writes public/app/**/*.webp and data/screens.json. Pictures that are not in
the folder stay as they are, so single screens can be replaced.
"""
import json
import sys
from pathlib import Path

from PIL import Image

source = Path(sys.argv[1])
public = Path("public/app")
listing = Path("data/screens.json")

new = json.loads((source / "screens.json").read_text("utf-8"))
known = json.loads(listing.read_text("utf-8")) if listing.exists() else {}
if known and (known["width"], known["height"]) != (new["width"], new["height"]):
    known = {}  # Other proportions: positions in old pictures would be wrong.
known.update({k: v for k, v in new.items() if k not in ("styles", "screens")})
for group in ("screens", "styles"):
    known[group] = {**known.get(group, {}), **new.get(group, {})}

for picture in sorted(source.rglob("*.png")):
    # The share card says "free on Google Play", which is not true yet.
    if picture.name.startswith("share-card"):
        continue
    target = public / picture.relative_to(source).with_suffix(".webp")
    target.parent.mkdir(parents=True, exist_ok=True)
    Image.open(picture).convert("RGB").save(target, quality=88, method=6)



def table(group: str) -> str:
    lines = ",\n".join(
        f"    {json.dumps(name, ensure_ascii=False)}: {json.dumps(value, ensure_ascii=False)}"
        for name, value in sorted(known[group].items())
    )
    return f'  "{group}": {{\n{lines}\n  }}'


head = f'  "width": {known["width"]},\n  "height": {known["height"]}'
listing.write_text("{\n" + ",\n".join([head, table("screens"), table("styles")]) + "\n}\n", "utf-8", newline="\n")
print(f"{len(list(public.rglob('*.webp')))} pictures")
