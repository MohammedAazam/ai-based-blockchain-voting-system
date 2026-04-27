🔐 **Secure Voting Face Verification Backend**
==============================================

This backend provides **government-grade face recognition** using the **ArcFace model (InsightFace – buffalo\_l)** along with a **basic liveness detection module**.

It ensures that only a **real, live, and registered voter** can access the blockchain-powered secure voting system.

🧠 **Core Technology**
======================

### ✔ **ArcFace — State-of-the-art Face Recognition**

This system uses **ArcFace embeddings** generated from the **InsightFace “buffalo\_l” model**.ArcFace provides:

*   512-D normalized embeddings
    
*   Very high accuracy (≈ 99.83% LFW)
    
*   Robustness to pose & lighting
    
*   Cosine-similarity based face matching
    

### ✔ **Similarity Matching**

Two embeddings are compared using:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   similarity = dot(emb1, emb2)   `

A score **≥ 0.35** = same voter(Threshold chosen for high sensitivity at polling booths)

### ✔ **Basic Liveness Detection**

A custom scoring system checks:

*   Eye openness changes (blink check)
    
*   Small natural head movements
    
*   Landmark variations
    

Output is **liveness\_score (0 → fake, 1 → real)**.

Thresholds:

*   < **0.30** → Spoof attempt
    
*   0.30 – 1.0 → Acceptable
    

📦 **1\. Project Structure**
============================

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   voting-face-backend-liveness/  │── app/  │   ├── face_engine.py   # ArcFace embedding extractor (InsightFace)  │   ├── liveness.py      # Basic blink/head-motion liveness scoring  │   ├── main.py          # API routes (/enroll, /verify)  │   ├── database.py      # Voter DB using SQLite  │   ├── models.py        # Response schemas  │   ├── utils.py         # Embedding helpers  │── voters.db            # Auto-created SQLite DB  │── requirements.txt  │── env/   `

🛠️ **2\. Setup**
=================

### Create & activate virtual environment:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   python -m venv env  env\Scripts\activate      # Windows  source env/bin/activate   # macOS/Linux   `

### Install dependencies:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   pip install -r requirements.txt   `

▶️ **3\. Run Backend**
======================

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   uvicorn app.main:app --reload   `

Available at:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   http://127.0.0.1:8000   `

Docs:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   http://127.0.0.1:8000/docs   `

🔌 **4\. API Overview**
=======================

**/enroll** → Stores voter’s face embedding
-------------------------------------------

Uses:✔ ArcFace embedding from InsightFace✔ Saves 1–3 embeddings per voter✔ Stores in SQLite

**/verify** → Performs:
-----------------------

CheckDescription**Face Detection**InsightFace detection model**ArcFace Embedding**512-D normalized vector**Cosine Similarity**Score compared with all voters**Liveness Detection**Motion/blink-based**Final Decision**Both must pass

📌 Example Response (Success)
=============================

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   {    "success": true,    "verified": true,    "voter_id": "A001",    "name": "Mohammed Azam",    "similarity": 0.812,    "liveness_score": 0.742,    "message": "Voter verified successfully."  }   `

❌ Example Response (Spoof)
==========================

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   {    "success": true,    "verified": false,    "liveness_score": 0.04,    "message": "Liveness check failed (possible spoof)."  }   `

🔒 Security Highlights
======================

*   Raw images are **never stored**
    
*   Only **encrypted ArcFace embeddings** saved
    
*   Liveness prevents printed-photo and mobile-screen spoofing
    
*   Designed for secure government polling booths