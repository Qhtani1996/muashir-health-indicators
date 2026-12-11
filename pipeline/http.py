import time
import requests

SESSION = requests.Session()
SESSION.headers["User-Agent"] = "open-health-indicators-pipeline/0.1"


def get_json(url, params=None, retries=3):
    for attempt in range(retries):
        try:
            r = SESSION.get(url, params=params, timeout=60)
            r.raise_for_status()
            return r.json()
        except requests.RequestException:
            if attempt == retries - 1:
                raise
            time.sleep(2 ** attempt)
