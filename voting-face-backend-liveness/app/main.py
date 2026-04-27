from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import json

from . database import init_db, get_all_voters, upsert_voter
from .face_engine import (
    get_face_embedding,
    cosine_similarity,
    read_image_to_bgr
)
from .liveness import detect_eye_blink
from .models import VerifyResponse, EnrollResponse


THRESHOLD = 0.35

app = FastAPI()

# -----------------------------------------------------------
# CORS SETTINGS
# -----------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------------------------------------
# STARTUP: Initialize DB
# -----------------------------------------------------------
@app.on_event("startup")
def startup_event():
    init_db()


# -----------------------------------------------------------
# VERIFY API
# -----------------------------------------------------------
@app.post("/verify", response_model=VerifyResponse)
async def verify_voter(image: UploadFile = File(...)):
    # Validate image
    if not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image.")

    image_bytes = await image.read()

    # Convert to BGR image
    try:
        img_bgr = read_image_to_bgr(image_bytes)
    except:
        raise HTTPException(status_code=400, detail="Invalid image")

    # -------------------------------------------------------
    # 1️⃣ LIVENESS DETECTION
    # -------------------------------------------------------
    is_live, live_score = detect_eye_blink(img_bgr)
    if not is_live:
        return VerifyResponse(
            success=True,
            verified=False,
            voter_id=None,
            name=None,
            similarity=None,
            liveness_score=live_score,
            message="Spoof detected (eye blink failed)."
        )

    # -------------------------------------------------------
    # 2️⃣ FACE EMBEDDING EXTRACTION
    # -------------------------------------------------------
    try:
        live_emb = get_face_embedding(image_bytes)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Face processing failed: {e}")

    voters = get_all_voters()

    best_voter = None
    best_similarity = -1

    # -------------------------------------------------------
    # 3️⃣ COMPARE WITH DATABASE EMBEDDINGS
    # -------------------------------------------------------
    for v in voters:
        stored_list = json.loads(v["embeddings"])

        for emb in stored_list:
            sim = cosine_similarity(live_emb, np.array(emb, dtype=np.float32))
            if sim > best_similarity:
                best_similarity = sim
                best_voter = v

    # No match found / below threshold
    if best_voter is None or best_similarity < THRESHOLD:
        return VerifyResponse(
            success=True,
            verified=False,
            voter_id=None,
            name=None,
            similarity=best_similarity,
            liveness_score=live_score,
            message="Face not verified."
        )

    # SUCCESS
    return VerifyResponse(
        success=True,
        verified=True,
        voter_id=best_voter["voter_id"],
        name=best_voter["name"],
        similarity=best_similarity,
        liveness_score=live_score,
        message="Voter verified successfully!"
    )
0
0
# -----------------------------------------------------------
# ENROLL API
# -----------------------------------------------------------
@app.post("/enroll", response_model=EnrollResponse)
async def enroll_voter(
    voter_id: str,
    name: str,
    image: UploadFile = File(...)
):
    # Validate image file
    if not image.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image.")

    image_bytes = await image.read()

    # Extract embedding
    try:
        emb = get_face_embedding(image_bytes)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Face processing failed: {e}")

    emb_list = emb.tolist()

    # Save as list → allows multi-image enrollment later
    embeddings_json = [emb_list]

    # Insert or update voter
    try:
        upsert_voter(voter_id, name, embeddings_json)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database Error: {e}")

    return EnrollResponse(
        success=True,
        voter_id=voter_id,
        name=name,
        num_embeddings=1,
        message="Voter enrolled successfully!"
    )
0