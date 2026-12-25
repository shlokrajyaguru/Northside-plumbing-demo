# Northside Plumbing & Heating (demo)

A demo website for a fictional plumbing and HVAC company. "Talk to an agent" opens a chat with an AI agent that runs in n8n.

- `index.html`, `styles.css`: the page
- `chat.js`: the chat window. `CHAT_URL` at the top is the n8n chat address.

n8n folder "Website Chat Agent Demo":
- **Website Chat - Talk to an Agent**: the AI agent and its rules (open the agent node, edit the System Message)
- **Website Chat - Booking Tools**: open times, calendar booking and owner emails (owner email and hours are in the Settings node)

The chat only accepts requests from `https://shlokrajyaguru.github.io` and `http://localhost:8000`. To host it elsewhere, add the address under Allowed Origins in the Website Chat node.

To run locally: `python3 -m http.server 8000`, then open http://localhost:8000

Font: Overpass, SIL Open Font License (see `overpass-LICENSE.txt`).
