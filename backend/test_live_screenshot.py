import urllib.request
import io
import json
from PIL import Image

BASE_URL = "http://127.0.0.1:8000"

def test_screenshot_upload():
    print("Testing POST /api/analyze/screenshot ...")
    # Generate image in memory
    img = Image.new("RGB", (300, 150), color=(20, 20, 30))
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    img_bytes = buf.getvalue()

    boundary = "----WebKitFormBoundary7MA4YWxkTrZu0gW"
    body = []
    body.append(f"--{boundary}".encode("utf-8"))
    body.append(b'Content-Disposition: form-data; name="file"; filename="test_urgent_phish.png"')
    body.append(b'Content-Type: image/png\r\n')
    body.append(img_bytes)
    body.append(f"--{boundary}--\r\n".encode("utf-8"))
    payload = b"\r\n".join(body)

    req = urllib.request.Request(
        f"{BASE_URL}/api/analyze/screenshot",
        data=payload,
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "Content-Length": str(len(payload))
        }
    )

    with urllib.request.urlopen(req) as resp:
        assert resp.status == 200
        data = json.loads(resp.read().decode())
        assert data["type"] == "screenshot"
        assert "risk_score" in data
        assert "indicators" in data
        print(f"[PASS] Screenshot Upload & Analysis: Risk={data['risk_score']}, Level={data['risk_level']}")

if __name__ == "__main__":
    test_screenshot_upload()
