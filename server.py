#!/usr/bin/env python3
"""
Simple local server for Tikam Makan.
Serves the web app on http://localhost:8000, fetches Singapore's official
2-hour weather forecast from data.gov.sg, and calls Gemini (gemini-4-hydrogen)
for wheel weights and 3 mood-matched dish suggestions.
"""

import json
import math
import os
import re
import ssl
import urllib.error
import urllib.parse
import urllib.request
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

APP_DIR = Path(__file__).resolve().parent
ENV_FILE = APP_DIR / ".env"
PORT = int(os.environ.get("PORT", "8000"))
HOST = os.environ.get("HOST", "0.0.0.0" if os.environ.get("PORT") else "127.0.0.1")
GEMINI_MODEL = "gemini-4-hydrogen"

CUISINE_NAMES = [
    "Chinese",
    "Malay",
    "Indian",
    "Western",
    "Japanese",
    "Korean",
    "Thai",
    "Vietnamese",
    "Indonesian",
    "Peranakan",
    "Dim Sum",
    "Mala",
]


def get_ssl_context() -> ssl.SSLContext:
    return ssl.create_default_context()


def load_api_key() -> str:
    """Read GEMINI_API_KEY from environment or local .env file."""
    for env_name in ("GEMINI_API_KEY", "GOOGLE_API_KEY"):
        val = os.environ.get(env_name, "").strip()
        if val:
            return val

    if ENV_FILE.exists():
        try:
            for raw_line in ENV_FILE.read_text(encoding="utf-8").splitlines():
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                k = k.strip()
                v = v.strip().strip('"').strip("'")
                if k in ("GEMINI_API_KEY", "GOOGLE_API_KEY") and v:
                    return v
        except OSError:
            pass

    return ""


def save_api_key(api_key: str) -> None:
    """Save GEMINI_API_KEY into local .env with user-only permissions."""
    cleaned = api_key.strip()
    ENV_FILE.write_text(f"GEMINI_API_KEY={cleaned}\n", encoding="utf-8")
    try:
        os.chmod(ENV_FILE, 0o600)
    except OSError:
        pass


def extract_json_object(text: str):
    """Extract a JSON object from model text."""
    if not text:
        return None
    cleaned = text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        obj = json.loads(cleaned)
        if isinstance(obj, dict):
            return obj
    except json.JSONDecodeError:
        pass

    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1 and end > start:
        try:
            obj = json.loads(cleaned[start : end + 1])
            if isinstance(obj, dict):
                return obj
        except json.JSONDecodeError:
            pass
    return None


def geocode_singapore_area(query: str):
    """Best-effort lookup of a Singapore area or 6-digit postal code to (lat, lng)."""
    q = (query or "").strip()
    if not q:
        return None
    params = urllib.parse.urlencode({
        "format": "json",
        "countrycodes": "sg",
        "limit": "1",
        "q": q,
    })
    url = f"https://nominatim.openstreetmap.org/search?{params}"
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X) TikamMakan/1.0"},
        method="GET",
    )
    try:
        with urllib.request.urlopen(req, timeout=2.5, context=get_ssl_context()) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            if isinstance(data, list) and data:
                lat = float(data[0]["lat"])
                lon = float(data[0]["lon"])
                if 1.15 <= lat <= 1.48 and 103.58 <= lon <= 104.12:
                    return (lat, lon)
    except Exception:
        pass
    return None


def fetch_sg_weather(lat=None, lng=None, area_query: str = "") -> dict:
    """
    Fetch Singapore's official 2-hour weather forecast from data.gov.sg
    and pick the forecast closest to the user's coordinates or area.
    """
    endpoints = [
        "https://api-open.data.gov.sg/v2/real-time/api/two-hr-forecast",
        "https://api.data.gov.sg/v1/environment/2-hour-weather-forecast",
    ]
    headers = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X) TikamMakan/1.0",
        "Accept": "application/json",
    }

    raw_data = None
    for url in endpoints:
        try:
            req = urllib.request.Request(url, headers=headers, method="GET")
            with urllib.request.urlopen(req, timeout=6, context=get_ssl_context()) as resp:
                parsed = json.loads(resp.read().decode("utf-8"))
                # v2 wraps inside "data", v1 puts fields at top level
                container = parsed.get("data") if isinstance(parsed.get("data"), dict) else parsed
                if container.get("area_metadata") and container.get("items"):
                    raw_data = container
                    break
        except Exception:
            continue

    if not raw_data:
        return {"ok": False}

    area_metadata = raw_data.get("area_metadata") or []
    items = raw_data.get("items") or []
    if not items or not items[0].get("forecasts"):
        return {"ok": False}

    forecasts_by_area = {
        str(entry.get("area", "")): str(entry.get("forecast", ""))
        for entry in items[0].get("forecasts", [])
        if entry.get("area") and entry.get("forecast")
    }
    if not forecasts_by_area:
        return {"ok": False}

    chosen_area = None

    # 1. If user typed an area name, check for direct match against the 47 SG weather areas
    clean_query = (area_query or "").strip().lower()
    if clean_query and lat is None:
        for area_name in forecasts_by_area:
            a_low = area_name.lower()
            if clean_query == a_low or clean_query in a_low or a_low in clean_query:
                chosen_area = area_name
                break
        # If it's a postal code or sub-area like Bugis, resolve lat/lng to find nearest weather area
        if not chosen_area:
            resolved = geocode_singapore_area(area_query)
            if resolved:
                lat, lng = resolved

    # 2. If coordinates are known, pick the closest official forecast area
    if not chosen_area and lat is not None and lng is not None:
        best_dist = float("inf")
        for meta in area_metadata:
            name = meta.get("name")
            loc = meta.get("label_location") or {}
            if name not in forecasts_by_area:
                continue
            try:
                mlat = float(loc["latitude"])
                mlng = float(loc["longitude"])
                dist = math.hypot(lat - mlat, lng - mlng)
                if dist < best_dist:
                    best_dist = dist
                    chosen_area = name
            except Exception:
                continue

    # 3. Default to City / Central Singapore before location is shared
    if not chosen_area:
        for fallback_name in ("City", "Novena", "Toa Payoh"):
            if fallback_name in forecasts_by_area:
                chosen_area = fallback_name
                break
        if not chosen_area:
            chosen_area = next(iter(forecasts_by_area.keys()))

    forecast = forecasts_by_area[chosen_area]
    return {
        "ok": True,
        "area": chosen_area,
        "forecast": forecast,
        "source": "data.gov.sg",
    }


def call_gemini_json(api_key: str, prompt: str, temperature: float = 0.6):
    """Helper to call Gemini (gemini-4-hydrogen) expecting JSON output."""
    payload = {
        "contents": [
            {
                "role": "user",
                "parts": [{"text": prompt}],
            }
        ],
        "generationConfig": {
            "temperature": temperature,
            "responseMimeType": "application/json",
        },
    }

    endpoint = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{urllib.parse.quote(GEMINI_MODEL)}:generateContent"
    )
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "x-goog-api-key": api_key,
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=20, context=get_ssl_context()) as resp:
            gemini_data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        err_body = ""
        try:
            err_body = exc.read().decode("utf-8", errors="replace")
            err_json = json.loads(err_body)
            err_msg = err_json.get("error", {}).get("message", "")
        except Exception:
            err_msg = err_body or str(exc)

        if exc.code in (400, 401, 403) and (
            "api key" in err_msg.lower() or "api_key" in err_msg.lower() or exc.code in (401, 403)
        ):
            return None, {
                "error": "invalid_api_key",
                "message": "Your Gemini API key wasn't accepted. Please check it and try saving it again.",
            }
        return None, {
            "error": "gemini_api_error",
            "message": f"Gemini couldn't respond right now ({exc.code}): {err_msg[:180]}",
        }
    except Exception as exc:
        return None, {
            "error": "network_error",
            "message": f"Couldn't reach Gemini right now ({exc}). Please check your internet connection.",
        }

    candidates = gemini_data.get("candidates") or []
    if not candidates:
        return None, None

    parts = (candidates[0].get("content") or {}).get("parts") or []
    model_text = "\n".join(str(p.get("text", "")) for p in parts if isinstance(p, dict)).strip()
    return extract_json_object(model_text), None


def get_wheel_weights(api_key: str, mood: str, weather: str) -> dict:
    """
    Use Gemini (gemini-4-hydrogen) to give each of the 12 cuisines a weight from 1 to 3
    based on mood and weather, plus one short plain-English explanation line.
    """
    cuisines_csv = ", ".join(CUISINE_NAMES)
    prompt = (
        f"You are weighting a 12-cuisine meal spinning wheel for someone in Singapore.\n"
        f"Mood: {mood}\n"
        f"Current weather: {weather}\n"
        f"Cuisines: {cuisines_csv}\n\n"
        f"Give EVERY one of the 12 cuisines an integer weight from 1 to 3:\n"
        f"- 3 = best match for this mood and weather (biggest slices)\n"
        f"- 2 = good match (medium slices)\n"
        f"- 1 = less suited right now (smaller slices)\n"
        f"Make sure there is a clear visible mix of 1s, 2s, and 3s (at least 3 cuisines with weight 3 and at least 3 with weight 1).\n"
        f"Also write ONE short, plain-English explanation line (under 14 words), like: "
        f"\"Rainy and tired: warm soups and comfort food get bigger slices.\"\n\n"
        f"Return ONLY valid JSON in this exact shape:\n"
        f'{{\n  "weights": {{\n    "Chinese": 2, "Malay": 2, "Indian": 1, "Western": 1, '
        f'"Japanese": 3, "Korean": 3, "Thai": 2, "Vietnamese": 3, '
        f'"Indonesian": 1, "Peranakan": 2, "Dim Sum": 3, "Mala": 2\n  }},\n'
        f'  "explanation": "One short line explaining the tilt."\n}}'
    )

    parsed, err = call_gemini_json(api_key, prompt, temperature=0.4)
    if err:
        return err

    raw_weights = parsed.get("weights") if isinstance(parsed, dict) else {}
    if not isinstance(raw_weights, dict):
        raw_weights = {}

    # Case-insensitive lookup + strict 1..3 clamping for every cuisine
    lower_map = {str(k).strip().lower(): v for k, v in raw_weights.items()}
    clean_weights = {}
    for name in CUISINE_NAMES:
        val = lower_map.get(name.lower(), 1)
        try:
            w = int(round(float(val)))
        except Exception:
            w = 1
        clean_weights[name] = max(1, min(3, w))

    explanation = ""
    if isinstance(parsed, dict):
        explanation = str(parsed.get("explanation", "")).strip()
    if not explanation:
        explanation = f"{weather} and {mood.lower()}: matching cuisines get bigger slices."

    return {
        "weights": clean_weights,
        "explanation": explanation,
    }


def suggest_dishes(api_key: str, cuisine: str, mood: str) -> dict:
    """
    Call Gemini (gemini-4-hydrogen) to suggest 3 dishes from the winning cuisine
    that suit the user's mood. Dishes only — never restaurants or stalls.
    """
    prompt = (
        f"You are helping someone in Singapore decide what to eat.\n"
        f"Their mood is: {mood}.\n"
        f"The winning cuisine is: {cuisine}.\n\n"
        f"Suggest exactly 3 specific dishes to try from {cuisine} cuisine that suit someone feeling {mood}.\n\n"
        f"Strict rules:\n"
        f"1. ONLY suggest dishes/food items. NEVER mention any restaurant name, stall name, cafe, hawker centre, mall, brand, or street.\n"
        f"2. For each dish, write one short, friendly, plain-English line (around 8 to 15 words) explaining why it hits the spot for a {mood.lower()} mood.\n"
        f"3. Return ONLY valid JSON in this exact shape:\n"
        f'{{\n  "dishes": [\n    {{"name": "Dish Name", "line": "One short line about this dish."}}\n  ]\n}}'
    )

    parsed, err = call_gemini_json(api_key, prompt, temperature=0.7)
    if err:
        return err

    dishes = []
    if isinstance(parsed, dict) and isinstance(parsed.get("dishes"), list):
        for item in parsed["dishes"]:
            if not isinstance(item, dict):
                continue
            name = str(item.get("name", "")).strip()
            line = str(item.get("line") or item.get("description") or "").strip()
            if name and line:
                dishes.append({"name": name, "line": line})
            if len(dishes) >= 3:
                break

    return {"dishes": dishes}


class TikamMakanHandler(SimpleHTTPRequestHandler):
    """Serves static app files and JSON endpoints."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(APP_DIR), **kwargs)

    def _send_json(self, status_code: int, payload: dict):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status_code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        length = int(self.headers.get("Content-Length", "0"))
        if length <= 0 or length > 65536:
            return None
        raw = self.rfile.read(length)
        return json.loads(raw.decode("utf-8"))

    def do_GET(self):
        parsed_url = urllib.parse.urlparse(self.path)
        parsed_path = parsed_url.path

        if parsed_path == "/api/key-status":
            has_key = bool(load_api_key())
            self._send_json(HTTPStatus.OK, {"configured": has_key})
            return

        if parsed_path == "/api/weather":
            qs = urllib.parse.parse_qs(parsed_url.query)
            lat = None
            lng = None
            try:
                if "lat" in qs and "lng" in qs:
                    lat = float(qs["lat"][0])
                    lng = float(qs["lng"][0])
            except Exception:
                lat = None
                lng = None
            area_query = qs.get("area", [""])[0]
            result = fetch_sg_weather(lat=lat, lng=lng, area_query=area_query)
            self._send_json(HTTPStatus.OK, result)
            return

        # Never expose dotfiles (.env) or backend Python scripts over HTTP
        unquoted = urllib.parse.unquote(parsed_path)
        parts = [p for p in unquoted.split("/") if p]
        if any(p.startswith(".") or p.endswith(".py") for p in parts):
            self.send_error(HTTPStatus.NOT_FOUND, "Not Found")
            return

        super().do_GET()

    def do_POST(self):
        parsed_path = urllib.parse.urlparse(self.path).path

        if parsed_path == "/api/save-key":
            try:
                data = self._read_json_body() or {}
            except Exception:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid JSON body."})
                return

            api_key = str(data.get("apiKey", "")).strip()
            if len(api_key) < 15:
                self._send_json(
                    HTTPStatus.BAD_REQUEST,
                    {"error": "Please paste a valid Gemini API key."},
                )
                return

            save_api_key(api_key)
            self._send_json(HTTPStatus.OK, {"ok": True, "configured": True})
            return

        if parsed_path == "/api/wheel-weights":
            api_key = load_api_key()
            if not api_key:
                self._send_json(
                    HTTPStatus.OK,
                    {
                        "error": "missing_api_key",
                        "message": "Paste your Gemini API key once to weight the wheel by mood and weather.",
                    },
                )
                return

            try:
                data = self._read_json_body() or {}
            except Exception:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "bad_request", "message": "Invalid request."})
                return

            mood = str(data.get("mood", "Happy")).strip() or "Happy"
            weather = str(data.get("weather", "Sunny")).strip() or "Sunny"
            result = get_wheel_weights(api_key, mood, weather)
            self._send_json(HTTPStatus.OK, result)
            return

        if parsed_path == "/api/dish-suggestions":
            api_key = load_api_key()
            if not api_key:
                self._send_json(
                    HTTPStatus.OK,
                    {
                        "error": "missing_api_key",
                        "message": "Paste your Gemini API key once to get 3 mood-matched dish ideas.",
                    },
                )
                return

            try:
                data = self._read_json_body() or {}
            except Exception:
                self._send_json(HTTPStatus.BAD_REQUEST, {"error": "bad_request", "message": "Invalid request."})
                return

            cuisine = str(data.get("cuisine", "")).strip()
            mood = str(data.get("mood", "Happy")).strip() or "Happy"
            if not cuisine:
                self._send_json(
                    HTTPStatus.BAD_REQUEST,
                    {"error": "bad_request", "message": "Missing cuisine."},
                )
                return

            result = suggest_dishes(api_key, cuisine, mood)
            self._send_json(HTTPStatus.OK, result)
            return

        self.send_error(HTTPStatus.NOT_FOUND, "Not Found")


class ReusableThreadingHTTPServer(ThreadingHTTPServer):
    allow_reuse_address = True


def main():
    server = ReusableThreadingHTTPServer((HOST, PORT), TikamMakanHandler)
    print(f"Tikam Makan server running at http://localhost:{PORT}/", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
