# Clearance Online: Redesign Concept

Live prototype: https://cvsu-hci-nbi-redesign.vercel.app

A student HCI project (Cavite State University, Bacoor City Campus, BSCS 4-2) that redesigns the online
NBI Clearance application flow using **Nielsen's 10 usability heuristics** and adds a
**responsible AI feature**.

> Not affiliated with the National Bureau of Investigation. This is a prototype for coursework:
> no data is sent anywhere, no real payments are made, and the "AI" is simulated locally.

## What's inside
- **3 core flows:** register → application (5-step wizard) → appointment and payment
- **AI pre-submission check:** flags likely mistakes before you certify your details, with confidence, an explanation, Apply fix / Edit / Keep, Undo, and loading, low-confidence, slow and failure states
- **AI branch suggestion:** nearest branches with the earliest open slots, with reasons and a manual fallback
- **What changed** page mapping every audit finding (F1–F21) to its fix
- **English / Filipino** switch for the whole applicant journey
- **Satisfaction rating** at the end of the online part, button loading states, and browser Back/Forward between form steps
- **Demo controls** (bottom right): switch AI behaviour, show heuristic tags, jump to the AI screens
- **Usability test recorder** (in Demo controls): sets up each test task, times it, counts validation errors and AI actions, then a SUS + AI-trust questionnaire and a results page with CSV export. Results stay in the test browser and use participant codes (P1, P2…), not names.

## Run locally
```bash
npm install
npm run dev
```
