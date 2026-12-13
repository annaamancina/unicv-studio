# UniCV Studio — Faculty-Guided CV Builder

A zero-dependency web application that guides university students and graduates through building a clean, ATS-friendly CV tailored to their degree — with automatic mandatory exam pre-loading, PDF transcript import, skill extraction, and English polishing.

## Features
- **Parallel Bachelor's & Master's Setup**: Enter your Bachelor's and Master's degrees separately (including two different universities). Automatically detects your academic field and pre-loads the core mandatory exams for your program.
- **Full Manual Control**: Edit, delete (`×`), or add any exam or skill at any time — changes stay synced across all steps and update your CV live.
- **PDF Transcript Import & Exam-to-Skill Extractor (EN + IT)**: Upload or drag-and-drop your university PDF transcript (Italian ESSE3 / English transcripts) or paste your exam list to extract categorized **Core/Technical Skills**, **Tools & Methods**, and **Soft Skills** with hover tooltips showing which exam each skill came from.
- **Profile Summary + "Improve English" Button**: Generate a starter summary from your degree and top skills, or write your own rough draft and polish it into professional CV English (with one-click Undo).
- **Guided Experience Builder**: Field-specific action verbs and STAR bullet-point templates tailored to your discipline.
- **Live A4 Preview & PDF Export**: Switch between 3 ATS-friendly templates (*Modern Minimal*, *Academic Classic*, *Tech Compact*), customize accent colors, save/load drafts as JSON, and export cleanly to PDF via your browser's Print-to-PDF.

## How to Run
- **Direct (No Server Required):** Open `index.html` directly in Chrome, Edge, Firefox, or Safari (or double-click `Open_UniCV.bat` on Windows).
- **Optional Local Server:** Run `python run.py` to launch at `http://127.0.0.1:8080/index.html` (also enables the offline Python PDF parser fallback).
