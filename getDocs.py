import requests
from bs4 import BeautifulSoup
import re


def getDocs(module_path: str) -> str:
    """
    Fetches official documentation for a given MediaPipe module/class path.

    Args:
        module_path: The full path like "mediapipe.tasks.vision.GestureRecognizer"

    Returns:
        A string containing the documentation extract.
    """
    # Parse the module path
    parts = module_path.split('.')

    # Build the documentation URL for MediaPipe
    # MediaPipe docs are hosted on Google's developer site
    if parts[0] == 'mediapipe':
        # Convert to documentation URL format
        # e.g., mediapipe.tasks.vision.GestureRecognizer ->
        # https://developers.google.com/mediapipe/api/solutions/python/mp/tasks/vision/GestureRecognizer

        class_name = parts[-1]
        path_parts = parts[1:-1]  # Remove 'mediapipe' and class name

        # Try the Python API reference URL
        url_path = '/'.join(path_parts)
        base_url = "https://developers.google.com/mediapipe/api/solutions/python/mp"
        doc_url = f"{base_url}/{url_path}/{class_name}"

        try:
            response = requests.get(doc_url, timeout=10)

            if response.status_code == 200:
                soup = BeautifulSoup(response.text, 'html.parser')

                # Extract the main content
                content = soup.find('article') or soup.find('main') or soup.find('body')

                if content:
                    # Get text and clean it up
                    text = content.get_text(separator='\n', strip=True)
                    # Remove excessive newlines
                    text = re.sub(r'\n{3,}', '\n\n', text)
                    return text[:5000]  # Limit output length
                # Try alternative URL format
            alt_url = f"https://developers.google.com/mediapipe/api/solutions/python/mp/{'/'.join(parts[1:])}"
            response = requests.get(alt_url, timeout=10)

            if response.status_code == 200:
                soup = BeautifulSoup(response.text, 'html.parser')
                content = soup.find('article') or soup.find('main')
                if content:
                    text = content.get_text(separator='\n', strip=True)
                    return re.sub(r'\n{3,}', '\n\n', text)

        except requests.RequestException as e:
            return f"Error fetching documentation: {e}"

    return f"Documentation not found for: {module_path}"


# Usage example
if __name__ == "__main__":
    docs = getDocs("mediapipe.tasks.vision.GestureRecognizer")
    print(docs)