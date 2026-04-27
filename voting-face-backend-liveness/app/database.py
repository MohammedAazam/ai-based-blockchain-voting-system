import sqlite3
import json
from pathlib import Path
from typing import Optional

DB_PATH = Path("voters.db")

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        '''
        CREATE TABLE IF NOT EXISTS voters (
            voter_id TEXT PRIMARY KEY,
            name TEXT,
            embeddings TEXT
        )
        '''
    )
    conn.commit()
    conn.close()

def get_voter(voter_id: str) -> Optional[sqlite3.Row]:
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM voters WHERE voter_id = ?", (voter_id,))
    row = cur.fetchone()
    conn.close()
    return row

def upsert_voter(voter_id: str, name: str, embeddings):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        '''
        INSERT INTO voters (voter_id, name, embeddings)
        VALUES (?, ?, ?)
        ON CONFLICT(voter_id)
        DO UPDATE SET name = excluded.name,
                      embeddings = excluded.embeddings
        ''',
        (voter_id, name, json.dumps(embeddings)),
    )
    conn.commit()
    conn.close()

def get_all_voters():
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM voters")
    rows = cur.fetchall()
    conn.close()
    return rows
