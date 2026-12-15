"""Select and verify a physical NVIDIA adapter for one Linux WebGPU camera.

The CUDA ordinal does not select a Chromium adapter. Resolve the PCI address
rather than assuming the Vulkan device order matches nvidia-smi.
"""
import json
import os
from pathlib import Path
import re
import subprocess as sp


def pci(value):
    match = re.fullmatch(r"([0-9a-fA-F]{4,8}):([0-9a-fA-F]{2}):([0-9a-fA-F]{2})\.([0-7])", value.strip())
    if not match:
        raise ValueError(f"Invalid PCI bus ID {value!r}")
    return tuple(int(item, 16) for item in match.groups())


def prime(address):
    domain, bus, slot, function = address
    return f"pci-{domain:04x}_{bus:02x}_{slot:02x}_{function:x}!"


def inventory():
    rows = sp.check_output(["nvidia-smi", "--query-gpu=index,pci.bus_id", "--format=csv,noheader"], text=True)
    result = {}
    for row in rows.splitlines():
        index, bus = row.split(",", 1)
        result[int(index)] = pci(bus)
    if len(set(result.values())) != len(result):
        raise ValueError("Two adapters have the same PCI address")
    return result


def check_vulkan(report, address):
    names = re.findall(r"^\s*deviceName\s*=\s*(.*)$", report, re.M)
    if len(names) != 1 or "NVIDIA" not in names[0]:
        raise RuntimeError(f"Expected one NVIDIA adapter, found {names}. Check the Mesa device-select layer.")
    actual = []
    for item in ("Domain", "Bus", "Device", "Function"):
        match = re.search(r"^\s*pci" + item + r"\s*=\s*(\d+)\b", report, re.M)
        if not match:
            raise RuntimeError("The driver did not report its Vulkan PCI address")
        actual.append(int(match.group(1)))
    if tuple(actual) != address:
        raise RuntimeError(f"Vulkan selected {actual}. Expected {address}.")
    return names[0].strip()


def environment(card, root, icd, use_egl=False):
    card_table = inventory()
    if card not in card_table:
        raise ValueError(f"GPU {card} is not visible")
    address = card_table[card]
    folder = root / "build" / "cameras" / str(card)
    folder.mkdir(parents=True, exist_ok=True, mode=0o700)
    folder.chmod(0o700)
    icd = icd.resolve(strict=True)
    if use_egl:
        # Use NVIDIA's headless EGL entry only for this job. Leave the system
        # Vulkan manifest and any other application on the host untouched.
        description = json.loads(icd.read_text())
        library = description["ICD"]["library_path"]
        if Path(library).name != "libGLX_nvidia.so.0":
            raise ValueError("The supplied manifest is not the NVIDIA GLX driver")
        description["ICD"]["library_path"] = "libEGL_nvidia.so.0"
        icd = folder / "egl-icd.json"
        icd.write_text(json.dumps(description), encoding="utf-8")
    env = dict(
        os.environ,
        XDG_RUNTIME_DIR=str(folder),
        DRI_PRIME=prime(address),
        VK_DRIVER_FILES=str(icd),
        VK_ICD_FILENAMES=str(icd),
        SWATOW_CAMERA="vulkan",
        OPENBLAS_NUM_THREADS="1",
        OMP_NUM_THREADS="1",
    )
    scan = sp.run(["vulkaninfo"], env=env, text=True, capture_output=True, timeout=40)
    if scan.returncode:
        raise RuntimeError(f"Vulkan initialization failed for GPU {card}.\n{scan.stderr[-720:]}")
    print("GPU", card, prime(address), check_vulkan(scan.stdout, address), flush=True)
    return env
