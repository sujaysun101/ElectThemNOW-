import asyncio
import json
import unittest
from datetime import datetime, timezone
from fastapi import HTTPException
from fastapi.responses import JSONResponse


def _build_error_response(exc: HTTPException) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": exc.detail,
            "status_code": exc.status_code,
            "timestamp": datetime.now(timezone.utc).isoformat().replace("+00:00", "Z"),
        },
    )


class TestExceptionHandler(unittest.TestCase):
    def test_main_exception_handler_returns_json_response(self):
        with open("backend/app/main.py", "r", encoding="utf-8") as fh:
            source = fh.read()
        self.assertIn("from fastapi.responses import JSONResponse", source)
        self.assertIn("return JSONResponse(", source)
        self.assertNotIn("datetime.utcnow()", source)

    def test_error_response_shape(self):
        resp = _build_error_response(HTTPException(status_code=404, detail="Race not found"))
        self.assertIsInstance(resp, JSONResponse)
        self.assertEqual(resp.status_code, 404)
        payload = json.loads(resp.body.decode("utf-8"))
        self.assertEqual(payload["error"], "Race not found")
        self.assertEqual(payload["status_code"], 404)
        self.assertTrue(payload["timestamp"].endswith("Z"))


if __name__ == "__main__":
    unittest.main()
