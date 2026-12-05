# Clearance Online: Redesign Concept

A student HCI project (Cavite State University, Bacoor Campus, BSIT) that redesigns the online
NBI Clearance application flow using **Nielsen's 10 usability heuristics** and adds a
**responsible AI feature**.

> Not affiliated with the National Bureau of Investigation. This is a prototype for coursework:
> no data is sent anywhere, no real payments are made, and the "AI" is simulated locally.

## What's inside
- **3 core flows:** register → application (5-step wizard) → appointment and payment
- **AI pre-submission check:** flags likely mistakes before you certify your details, with confidence, an explanation, Apply fix / Edit / Keep, Undo, and loading, low-confidence, slow and failure states
- **AI branch suggestion:** nearest branches with the earliest open slots, with reasons and a manual fallback
- **What changed** page mapping every audit finding (F1–F21) to its fix
- **Demo controls** (bottom right): switch AI behaviour, show heuristic tags, jump to the AI screens

## Run locally
```bash
npm install
npm run dev
```
