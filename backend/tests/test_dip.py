# Verification | Light, histogram, advanced filters and the library workflow.
import io
import os
import sys
import unittest
import numpy as np
from PIL import Image


sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from light.tone_curve import build_curve_lut
from light.adjustments import build_light_lut
from light.histogram import compute_histogram
from advanced_dip.operations import apply_advanced_operation, OPERATIONS
from pipeline import process_image_pipeline
from main import app


class TestPythonDIPEngine(unittest.TestCase):
    # ------------------------------------------------------------------
    # Start test_library_isolation
    # A different browser must neither export nor clear another visitor's photo.
    # ------------------------------------------------------------------
    def test_library_isolation(self):
        first, second = app.test_client(), app.test_client()
        buf = io.BytesIO()
        Image.new("RGB", (12, 12)).save(buf, "PNG")
        buf.seek(0)
        result = first.post("/api/images/upload", data={"file": (buf, "photo.png")})
        path = "/api/images/" + result.get_json()["id"]
        self.assertEqual(second.post(path + "/export", json={"params": {}}).status_code, 404)
        second.delete("/api/images")
        self.assertEqual(first.post(path + "/export", json={"params": {}}).status_code, 200)
        first.delete(path)
    # End test_library_isolation

    # ------------------------------------------------------------------
    # Start test_catalog
    # Exercise every menu entry on a colorful image with nonuniform alpha.
    # ------------------------------------------------------------------
    def test_catalog(self):
        # Each result must preserve alpha. Disabled operations must be exact no-ops.
        config = app.test_client().get("/api/editor").get_json()
        self.assertEqual({item["type"] for item in config["catalog"]}, set(OPERATIONS))
        pixels = np.random.default_rng(14).integers(0, 256, (35, 47, 4), dtype=np.uint8)
        for item in config["catalog"]:
            with self.subTest(operation=item["type"]):
                op = {"type": item["type"], "params": item["defaultParams"]}
                result = apply_advanced_operation(pixels, op)
                np.testing.assert_array_equal(result[..., 3], pixels[..., 3])
                op["enabled"] = False
                np.testing.assert_array_equal(apply_advanced_operation(pixels, op), pixels)
    # End test_catalog

    # ------------------------------------------------------------------
    # Start test_presets
    # Render every preset from the same original. Assert histogram counts and reset
    # behavior.
    # ------------------------------------------------------------------
    def test_presets(self):
        config = app.test_client().get("/api/editor").get_json()
        image = Image.new("RGBA", (40, 32), (40, 120, 200, 180))
        self.assertEqual(len(config["presets"]), 8)
        for preset in config["presets"]:
            result = process_image_pipeline(image, preset["params"])
            self.assertEqual(sum(result["processedHistogram"]["r"]), 1280)
            self.assertEqual(preset["params"]["appliedPreset"], preset["name"])
        self.assertIsNone(config["defaults"]["appliedPreset"])
        np.testing.assert_array_equal(process_image_pipeline(image, config["defaults"])["rgba"], np.asarray(image))
    # End test_presets

    # ------------------------------------------------------------------
    # Start test_geometry_and_curve
    # Check dimensions and locked resizing after rotating a landscape image
    # clockwise.
    # ------------------------------------------------------------------
    def test_geometry_and_curve(self):
        client = app.test_client()
        data = dict(width=120, height=80, transform=dict(rotate90=90, lockAspect=True))
        patch = client.post("/api/geometry", json=dict(data, axis="W", value=40)).get_json()
        self.assertEqual(patch, {"resizeW": 40, "resizeH": 60})
        points = [[0, 0], [128, 175], [255, 255]]
        self.assertEqual(client.post("/api/curve", json={"points": points}).get_json()[128], 175)
    # End test_geometry_and_curve

    # ------------------------------------------------------------------
    # Start test_light_lut_gamma
    # Check light lut gamma. Assertions raise on mismatch. No return value.
    # ------------------------------------------------------------------
    def test_light_lut_gamma(self):
        lut = build_light_lut({"gamma": 2.0})
        self.assertEqual(int(lut[0]), 0)
        self.assertEqual(int(lut[255]), 255)
        self.assertGreater(int(lut[128]), 170)
        self.assertLess(int(lut[128]), 190)
    # End test_light_lut_gamma

    # ------------------------------------------------------------------
    # Start test_curve_lut_monotonic
    # Check curve lut monotonic. Assertions raise on mismatch. No return value.
    # ------------------------------------------------------------------
    def test_curve_lut_monotonic(self):
        lut = build_curve_lut([[0, 0], [128, 180], [255, 255]])
        self.assertEqual(int(lut[0]), 0)
        self.assertEqual(int(lut[128]), 180)
        self.assertEqual(int(lut[255]), 255)
        self.assertTrue(np.all(np.diff(lut.astype(np.int16)) >= 0))
    # End test_curve_lut_monotonic

    # ------------------------------------------------------------------
    # Start test_histogram
    # Check histogram. Assertions raise on mismatch. No return value.
    # ------------------------------------------------------------------
    def test_histogram(self):
        buf = np.array(
            [
                [[0, 0, 0, 255], [255, 255, 255, 255], [100, 150, 200, 255]],
            ],
            dtype=np.uint8,
        )
        hist = compute_histogram(buf)
        self.assertEqual(hist["pixelCount"], 3)
        self.assertEqual(hist["r"][0], 1)
        self.assertEqual(hist["r"][100], 1)
        self.assertEqual(hist["r"][255], 1)
        self.assertEqual(hist["minIntensity"], 0)
        self.assertEqual(hist["maxIntensity"], 255)
    # End test_histogram

    # ------------------------------------------------------------------
    # Start test_advanced_dip_negative_and_median
    # Check advanced dip negative and median. Assertions raise on mismatch. No
    # return value.
    # ------------------------------------------------------------------
    def test_advanced_dip_negative_and_median(self):
        buf = np.full((5, 5, 4), 100, dtype=np.uint8)
        buf[..., 3] = 255

        neg = apply_advanced_operation(buf, {"type": "negative", "enabled": True, "params": {}})
        self.assertEqual(int(neg[0, 0, 0]), 155)

        noisy = buf.copy()
        noisy[2, 2, :3] = 255
        denoised = apply_advanced_operation(
            noisy, {"type": "median-filter", "enabled": True, "params": {"kernelSize": 3}}
        )
        self.assertEqual(int(denoised[2, 2, 0]), 100)
    # End test_advanced_dip_negative_and_median

    # ------------------------------------------------------------------
    # Start test_flask_upload_process_export_delete
    # Check flask upload process export delete. Assertions raise on mismatch. No
    # return value.
    # ------------------------------------------------------------------
    def test_flask_upload_process_export_delete(self):
        client = app.test_client()
        img = Image.new("RGB", (32, 24), color=(120, 80, 40))
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        buf.seek(0)

        up_res = client.post(
            "/api/images/upload",
            data={"file": (buf, "test.png", "image/png")},
        )
        self.assertEqual(up_res.status_code, 200)
        up_data = up_res.get_json()
        img_id = up_data["id"]
        self.assertEqual(up_data["width"], 32)
        self.assertEqual(up_data["height"], 24)

        proc_res = client.post(
            f"/api/images/{img_id}/process",
            json={
                "params": {
                    "light": {"exposure": 0.5, "contrast": 10},
                    "color": {"saturation": 20},
                    "advancedOps": [{"type": "sobel", "enabled": True, "params": {}}],
                },
                "compareMode": True,
            },
        )
        self.assertEqual(proc_res.status_code, 200)
        proc_data = proc_res.get_json()
        self.assertTrue(proc_data["imageDataUrl"].startswith("data:image/png;base64,"))
        self.assertTrue(proc_data["originalDataUrl"].startswith("data:image/png;base64,"))
        self.assertEqual(len(proc_data["processedHistogram"]["r"]), 256)

        exp_res = client.post(
            f"/api/images/{img_id}/export",
            json={"params": {}, "format": "image/jpeg", "quality": 0.9},
        )
        self.assertEqual(exp_res.status_code, 200)
        self.assertEqual(exp_res.headers["content-type"], "image/jpeg")

        del_res = client.delete(f"/api/images/{img_id}")
        self.assertEqual(del_res.status_code, 200)
    # End test_flask_upload_process_export_delete


if __name__ == "__main__":
    unittest.main()
