# app/liveness.py
import cv2
import numpy as np

def detect_eye_blink(img_bgr):
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    face_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_frontalface_default.xml"
    )
    eyes_cascade = cv2.CascadeClassifier(
        cv2.data.haarcascades + "haarcascade_eye.xml"
    )

    faces = face_cascade.detectMultiScale(gray, 1.1, 4)
    if len(faces) == 0:
        return False, 0.0

    (x, y, w, h) = faces[0]
    roi_gray = gray[y:y+h, x:x+w]

    eyes = eyes_cascade.detectMultiScale(roi_gray, 1.1, 4)

    score = len(eyes) / 2.0  # 0 → spoof, 1 → real
    is_live = score >= 0.3

    return is_live, float(score)
