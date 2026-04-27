🌐 **Secure Voter Verification Portal (Frontend)**
==================================================

This frontend is built using:

*   **Next.js 14**
    
*   **TailwindCSS**
    
*   **ShadCN UI**
    
*   **Sonner notifications**
    
*   **Webcam live feed**
    

It connects to the backend to authenticate voters using:

✔ **ArcFace facial recognition**✔ **Liveness detection**

Before allowing them to proceed to the **blockchain voting interface**.

📁 1. Folder Structure
======================

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   voting-frontend-next/  │── app/  │   ├── page.tsx          # Landing page  │   ├── verify/page.tsx   # Face verification screen  │   └── vote/page.tsx     # Redirect after successful verification  │── components/  │   ├── VerifyForm.tsx    # Live webcam + backend ArcFace calls  │   ├── ui/               # ShadCN components  │── package.json  │── tailwind.config.ts  │── next.config.mjs   `

🔌 2. Environment Setup
=======================

Create .env.local:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   NEXT_PUBLIC_API_BASE=http://127.0.0.1:8000   `

Install dependencies:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   npm install   `

Run:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   npm run dev   `

🧠 3. How Frontend Uses ArcFace (Explained Clearly)
===================================================

The frontend does **NOT** handle ArcFace or liveness.

Instead, it sends a **single JPEG frame** to:

Plain textANTLR4BashCC#CSSCoffeeScriptCMakeDartDjangoDockerEJSErlangGitGoGraphQLGroovyHTMLJavaJavaScriptJSONJSXKotlinLaTeXLessLuaMakefileMarkdownMATLABMarkupObjective-CPerlPHPPowerShell.propertiesProtocol BuffersPythonRRubySass (Sass)Sass (Scss)SchemeSQLShellSwiftSVGTSXTypeScriptWebAssemblyYAMLXML`   POST /verify   `

The backend does:

*   ArcFace embedding extraction
    
*   Cosine similarity matching
    
*   Liveness scoring
    

Frontend only displays:

*   Similarity score
    
*   Liveness score
    
*   Status result
    

And auto-redirects upon success.

📸 4. Live Verification Flow
============================

1️⃣ Camera starts automatically2️⃣ Officer clicks **Capture & Verify**3️⃣ Frame sent → backend generates **ArcFace embeddings**4️⃣ Backend returns:

*   similarity (ArcFace score)
    
*   liveness\_score
    
*   verified = true/false
    

5️⃣ If verified → redirect to /vote (blockchain panel)

🎨 5. UI Features
=================

*   Clean, official, polling-friendly layout
    
*   ShadCN alerts & badges
    
*   Government-style look (blue/white minimal theme)
    
*   Works on laptop + kiosk devices
    

🛡️ 6. Security Notes
=====================

*   No image stored
    
*   HTTPS recommended
    
*   Designed for controlled booth environment
    
*   Frontend never exposes ArcFace logic
    

🎯 7. Purpose
=============

This system ensures only **live, legitimate, pre-enrolled voters** access the blockchain-based secure voting panel.

ArcFace provides industry-grade face matching accuracy suitable for public-sector use.