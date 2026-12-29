import ast
import os
import unittest
from pathlib import Path

APP_DIR = Path(__file__).resolve().parents[1] / "app"
CONFIG_PY = APP_DIR / "core" / "config.py"
AUTH_PY = APP_DIR / "core" / "auth.py"
MAIN_PY = APP_DIR / "main.py"


class TestElectThemNowSecurityHardening(unittest.TestCase):
    def _extract_helpers(self):
        src = CONFIG_PY.read_text(encoding="utf-8")
        tree = ast.parse(src)
        keep = []
        for n in tree.body:
            if isinstance(n, ast.Assign):
                if any(isinstance(t, ast.Name) and t.id == "INSECURE_PLACEHOLDERS" for t in n.targets):
                    keep.append(n)
            elif isinstance(n, ast.FunctionDef) and n.name in ("_load_api_keys", "_resolve_secret_key"):
                keep.append(n)
        ns = {"os": os, "json": __import__("json"), "Dict": dict, "Any": object}
        exec(compile(ast.Module(body=keep, type_ignores=[]), str(CONFIG_PY), "exec"), ns)
        return ns["_resolve_secret_key"], ns["_load_api_keys"]

    def test_production_rejects_missing_or_default_secret_key(self):
        resolve_key, load_keys = self._extract_helpers()
        orig = os.environ.pop("SECRET_KEY", None)
        orig_keys = os.environ.pop("API_KEYS_JSON", None)
        try:
            with self.assertRaises(RuntimeError):
                resolve_key("production")
            self.assertEqual(load_keys("production"), {})
            os.environ["SECRET_KEY"] = "x" * 40
            self.assertEqual(resolve_key("production"), "x" * 40)
        finally:
            if orig is not None:
                os.environ["SECRET_KEY"] = orig
            else:
                os.environ.pop("SECRET_KEY", None)
            if orig_keys is not None:
                os.environ["API_KEYS_JSON"] = orig_keys

    def test_no_embedded_db_password_or_stale_2024_freshness(self):
        cfg = CONFIG_PY.read_text(encoding="utf-8")
        main = MAIN_PY.read_text(encoding="utf-8")
        auth = AUTH_PY.read_text(encoding="utf-8")
        self.assertNotIn("password123", cfg)
        self.assertNotIn("2024-08-02T09:00:00Z", main)
        self.assertIn("X-Content-Type-Options", main)
        self.assertIn("hmac.compare_digest", auth)
        self.assertNotIn("utcnow()", auth)


if __name__ == "__main__":
    unittest.main()
