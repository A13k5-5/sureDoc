import requests
from bs4 import BeautifulSoup
import re


def getDocs(module_path: str) -> str:
    parts = module_path.split(".")

    if parts[0] == "mediapipe":
        try:
            base_url = "https://developers.google.com/mediapipe/api/solutions/python/mp"
            alt_url = f"{base_url}/{'/'.join(parts[1:])}"
            response = requests.get(alt_url, timeout=10)

            if response.status_code == 200:
                soup = BeautifulSoup(response.text, "html.parser")
                content = soup.find("article") or soup.find("main")
                if content:
                    text = content.get_text(separator="\n", strip=True)
                    return re.sub(r"\n{3,}", "\n\n", text)

        except requests.RequestException as e:
            return f"Error fetching documentation: {e}"

    return f"Documentation not found for: {module_path}"


# Usage example
if __name__ == "__main__":
    docs = getDocs("mediapipe.tasks.vision.GestureRecognizer")
    print(docs)
