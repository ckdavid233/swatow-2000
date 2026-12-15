"""CPU-only tests for the Linux camera plan and physical device check."""
import unittest
from devices import check_vulkan, pci, prime
from farm import load_cuts, schedule


class Scheduler(unittest.TestCase):
    def test_every_frame_once(self):
        for start, stop in [(0, 7200), (1950, 2460), (273, 5421), (2459, 2460)]:
            for k in [1, 2, 3, 6]:
                bins = schedule(load_cuts(), k, (start, stop))
                frames = [i for parts in bins for a, b in parts for i in range(a, b)]
                self.assertEqual(sorted(frames), list(range(start, stop)))

    def test_bad_boundaries(self):
        for bounds in [(-1, 240), (120, 120), (0, 7201)]:
            with self.assertRaises(ValueError):
                schedule(load_cuts(), 2, bounds)

    def test_identical_cards_require_a_pci_match(self):
        report = (
            "deviceName = NVIDIA GeForce RTX\npciDomain = 0\npciBus = 90\npciDevice = 0\npciFunction = 0\n"
        )
        second = pci("00000000:5A:00.0")
        self.assertEqual(prime(second), "pci-0000_5a_00_0!")
        self.assertIn("NVIDIA", check_vulkan(report, second))
        for wrong in (report + report, report.replace("90", "39"), report.replace("NVIDIA", "CPU")):
            with self.assertRaises(RuntimeError):
                check_vulkan(wrong, second)


if __name__ == "__main__":
    unittest.main()
