from typing import List
import numpy as np

def append_embedding_list(existing_embeddings: List[List[float]], new_embedding: np.ndarray):
    emb_list = existing_embeddings.copy()
    emb_list.append(new_embedding.tolist())
    MAX_EMBS = 10
    if len(emb_list) > MAX_EMBS:
        emb_list = emb_list[-MAX_EMBS:]
    return emb_list