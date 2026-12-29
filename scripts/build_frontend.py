import json
import os
import shutil
from pathlib import Path
from urllib.parse import SplitResult, urlsplit

ROOT_DIR = Path(__file__).resolve().parents[1]
FRONTEND_DIR = ROOT_DIR / "frontend"
OUTPUT_DIR = ROOT_DIR / "dist"


def validate_port(parsed_url: SplitResult) -> int | None:
    try:
        return parsed_url.port
    except ValueError as exc:
        raise SystemExit(
            "API_BASE_URL contains an invalid port."
        ) from exc


def main() -> None:
    api_base_url = os.environ.get("API_BASE_URL", "").strip()

    if not api_base_url:
        raise SystemExit("API_BASE_URL environment variable is required.")

    parsed_url = urlsplit(api_base_url)
    validate_port(parsed_url)

    if (
        parsed_url.scheme != "https"
        or not parsed_url.hostname
        or parsed_url.username
        or parsed_url.password
        or parsed_url.query
        or parsed_url.fragment
        or parsed_url.path not in ("", "/")
    ):
        raise SystemExit(
            "API_BASE_URL must be a valid HTTPS origin without credentials or a path."
        )

    config_source = FRONTEND_DIR / "js" / "config.js"

    if not config_source.is_file():
        raise SystemExit("Frontend configuration file was not found.")

    api_base_url = api_base_url.rstrip("/")

    if OUTPUT_DIR.exists():
        shutil.rmtree(OUTPUT_DIR)

    shutil.copytree(FRONTEND_DIR, OUTPUT_DIR)

    config_path = OUTPUT_DIR / "js" / "config.js"
    config_path.write_text(
        f"export const API_BASE_URL = {json.dumps(api_base_url)};\n",
        encoding="utf-8",
    )

    print(f"Frontend built successfully: {OUTPUT_DIR}")
    print(f"API endpoint configured: {api_base_url}")


if __name__ == "__main__":
    main()
