from pathlib import Path
import json
from copy import deepcopy

#Path to the current file's directory
folder = Path(__file__).parent
DEFAULTS = json.loads((folder / "defaults.json").read_text(encoding="utf8"))
PRESETS = json.loads((folder / "configurations.json").read_text(encoding="utf8"))


# ------------------------------------------------------------------
#Recieves input and returns the parameters of the preset
# ------------------------------------------------------------------
def apply_preset(preset):
    # Merge the default parameters with the preset's patch to create a new set of parameters
    params = deepcopy(DEFAULTS)
    for section, changes in preset["patch"].items():
        params[section].update(changes)
    params["appliedPreset"] = preset["name"]
    return params
