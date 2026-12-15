"""Warm up Chromium's graphics process on a loopback page before loading the scene."""
import os
import time
from urllib.parse import urlparse


def start_camera(play):
    # Restricted to the project's own loopback capture pages by the caller.
    flags = [
        "--enable-gpu",
        "--no-first-run",
        "--disable-extensions",
        "--use-angle=vulkan",
        "--enable-features=Vulkan",
        "--disable-vulkan-surface",
        "--enable-unsafe-webgpu",
        "--disable-dev-shm-usage",
    ]
    executable = os.environ.get("SWATOW_CHROME")
    return play.chromium.launch(
        executable_path=executable,
        channel=None if executable else os.environ.get("SWATOW_BROWSER", "chrome"),
        args=flags,
        headless=True,
    )


def warm_up(browser, url):
    endpoint = urlparse(url)
    if endpoint.scheme != "http" or endpoint.hostname != "127.0.0.1":
        raise ValueError("This camera only accepts local capture servers")
    # Keep the bootstrap context alive until the engine has acquired its
    # own device. The first navigator.gpu call can precede driver startup.
    page = browser.new_page()
    target = "http://" + endpoint.netloc + "/compiled/atlas.json"
    page.goto(target, timeout=30000)
    for _ in range(5):
        info = page.evaluate(
            """async () => {
          const gpu = await navigator.gpu?.requestAdapter({powerPreference:'high-performance'})
          if (!gpu) return null
          const a = gpu.info
          return [a.vendor, a.architecture, a.isFallbackAdapter]
        }"""
        )
        if info and info[0] == "nvidia" and not info[2]:
            print("Physical WebGPU adapter", *info[:2], flush=True)
            return page
        time.sleep(0.8)
    raise RuntimeError(f"No hardware WebGPU adapter for this job. Last response {info}")
