import os
from flask import Flask, jsonify, request
import face_recognition
import urllib.request
import cv2
import numpy as np
import warnings

from test import test, checking
warnings.filterwarnings('ignore')

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "resources", "anti_spoof_models")

app = Flask(__name__)


@app.route('/')
def hello():
    checking("hello checking")
    return jsonify({"result": True})


@app.route('/check', methods=['POST', 'GET'])
def thisone():
    data = request.get_json(silent=True) or {}
    url1 = data.get('url1')
    url2 = data.get('url2')
    if not url1 or not url2:
        return jsonify({"result": False, "message": "Missing url1 or url2"}), 400

    try:
        img1_bytes = urllib.request.urlopen(url1, timeout=10).read()
        img2_bytes = urllib.request.urlopen(url2, timeout=10).read()
    except Exception as e:
        return jsonify({"result": False, "message": f"Failed to fetch images: {e}"}), 400

    npimg1 = np.frombuffer(img1_bytes, np.uint8)
    npimg2 = np.frombuffer(img2_bytes, np.uint8)

    img1 = cv2.imdecode(npimg1, cv2.IMREAD_COLOR)
    img2 = cv2.imdecode(npimg2, cv2.IMREAD_COLOR)

    if img1 is None or img2 is None:
        return jsonify({"result": False, "message": "Invalid image data"}), 400

    gspoof = test(img1, MODEL_DIR, 0)
    print("spoof result:", gspoof)
    if gspoof == 0:
        return jsonify({"result": False, "message": "Fake face detected, try again.", "spoof": 0})

    encodings1 = face_recognition.face_encodings(img1)
    encodings2 = face_recognition.face_encodings(img2)

    if len(encodings1) == 0:
        print("No face found in image 1")
        return jsonify({"result": False, "message": "No face found. Bring your face a bit closer to the camera."})
    if len(encodings2) == 0:
        print("No face found in image 2")
        return jsonify({"result": False, "message": "No face found in profile image."})

    encoding1 = encodings1[0]
    encoding2 = encodings2[0]
    results = face_recognition.compare_faces([encoding1], encoding2, tolerance=0.4)
    result_number = face_recognition.face_distance([encoding1], encoding2)
    print((1 - result_number) * 100)
    if results[0]:
        return jsonify({"result": True, "message": "Success, Face Matched", "spoof": gspoof if gspoof is not None else 1})
    return jsonify({"result": False, "message": "Faces are not matched", "spoof": gspoof if gspoof is not None else 1})


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8085))
    app.run(host="0.0.0.0", port=port, debug=False)