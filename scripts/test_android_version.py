import json
from pathlib import Path
import runpy
import tempfile
import unittest


module = runpy.run_path(str(Path(__file__).with_name("bump-android-version.py")))
sync = module["sync"]
updated = module["updated_gradle"]
source = '    versionCode 13\r\n    versionName "0.8.0"\r\n    versionNameSuffix "-debug"\r\n'


class AndroidVersionTest(unittest.TestCase):
    def test_preserves_crlf_debug_suffix_and_other_fields(self):
        expected = source.replace("13", "14").replace("0.8.0", "0.8.1")
        self.assertEqual(updated(source, "0.8.1", 14), expected)
        self.assertEqual(updated(expected, "0.8.1", 14), expected)

    def test_rejects_downgrades_reused_codes_and_bad_inputs(self):
        for version, build in [("0.4.0", 7), ("0.8.0", 12), ("0.7.9", 14),
                               ("0.8.1", 13), ("beta", 14), ("0.8.1", 2100000001)]:
            with self.subTest(version=version, build=build), self.assertRaises(ValueError):
                updated(source, version, build)

    def test_rejects_missing_or_duplicate_fields(self):
        for invalid in [source + source, source.replace("versionCode", "other"), ""]:
            with self.assertRaises(ValueError):
                updated(invalid, "0.8.1", 14)

    def test_check_does_not_write_and_sync_refuses_disagreement(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            target = root / "android/app/build.gradle"
            target.parent.mkdir(parents=True)
            target.write_bytes(source.encode())
            catalog = root / "src/lib/catalog.ts"
            catalog.parent.mkdir(parents=True)
            catalog.write_text('export const APP_VERSION = "0.8.1";\nexport const APP_BUILD = 14;\n', encoding="utf-8")
            package = root / "package.json"
            package.write_text(json.dumps({"version": "0.8.0"}), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "disagree"):
                sync(root, False)
            package.write_text(json.dumps({"version": "0.8.1"}), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "stale"):
                sync(root, True)
            self.assertEqual(target.read_bytes(), source.encode())
            self.assertEqual(sync(root, False), ("0.8.1", 14))
            self.assertEqual(sync(root, True), ("0.8.1", 14))


if __name__ == "__main__":
    unittest.main()
