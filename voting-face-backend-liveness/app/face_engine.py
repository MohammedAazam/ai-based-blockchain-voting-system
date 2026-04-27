import cv2
import numpy as np
from insightface.app import FaceAnalysis

face_app = FaceAnalysis(name="buffalo_l")
face_app.prepare(ctx_id=-1, det_size=(640, 640))

THRESHOLD = 0.35

def read_image_to_bgr(image_bytes: bytes) -> np.ndarray:
    img_array = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(img_array, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode image.")
    return img

def get_face_embedding(image_bytes, return_details=False):
    img = read_image_to_bgr(image_bytes)
    faces = face_app.get(img)

    if len(faces) == 0:
        raise Exception("No face detected.")

    face = faces[0]
    emb = face.normed_embedding

    if not return_details:
        return emb

    # Crop face region
    x1, y1, x2, y2 = face.bbox.astype(int)
    face_img = img[y1:y2, x1:x2]

    # 106 landmarks → convert to 68 approx (InsightFace gives 106)
    full = face.landmark_2d_106
    landmarks = full[:68]  # take first 68 points

    return emb, face_img, landmarks


def cosine_similarity(emb1: np.ndarray, emb2: np.ndarray) -> float:
    return float(np.dot(emb1, emb2))

def is_same_person(emb1: np.ndarray, emb2: np.ndarray, threshold: float = THRESHOLD) -> bool:
    sim = cosine_similarity(emb1, emb2)
    return sim >= threshold, sim