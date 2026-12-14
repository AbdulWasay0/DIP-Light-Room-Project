# Presets | Prepare independent editor settings from the original neutral values.
from pathlib import Path
import json
from copy import deepcopy

folder = Path(__file__).parent
DEFAULTS = json.loads((folder / "defaults.json").read_text(encoding="utf8"))
PRESETS = json.loads((folder / "configurations.json").read_text(encoding="utf8"))


# ------------------------------------------------------------------
# Start apply_preset
# Replace each named setting, including complete grading wheels, in a fresh
# copy.
# ------------------------------------------------------------------
def apply_preset(preset):
    # Merge the preset patch into neutral values and return a new editable settings dictionary.
    params = deepcopy(DEFAULTS)
    for section, changes in preset["patch"].items():
        params[section].update(changes)
    params["appliedPreset"] = preset["name"]
    return params
# End apply_preset
