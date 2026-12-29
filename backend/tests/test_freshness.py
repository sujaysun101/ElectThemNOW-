import sys,unittest
from datetime import datetime,timedelta,timezone
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"app"))
from freshness import error_payload,freshness_payload
NOW=datetime(2026,12,13,tzinfo=timezone.utc)
class T(unittest.TestCase):
    def test_fresh(self):
        p=freshness_payload(NOW-timedelta(hours=2),["fec"],"https://example.org/m",now=NOW)
        self.assertFalse(p["stale"]); self.assertEqual(p["sources"],["fec"])
    def test_stale_2024(self):
        self.assertTrue(freshness_payload(datetime(2024,8,2,tzinfo=timezone.utc),[],"",now=NOW)["stale"])
    def test_missing(self): self.assertTrue(freshness_payload(None,[],"",now=NOW)["stale"])
    def test_error(self): self.assertEqual(error_payload("boom",503),{"error":"boom","status":503})
if __name__=="__main__": unittest.main()
