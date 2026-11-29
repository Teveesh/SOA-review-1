# Load Balancing Dashboard (PS008)

## Run on Windows
1. Open Command Prompt in this folder: `cd path\to\load-balancing-dashboard`
2. Start a local server (Python installed): `python -m http.server 5500`
3. Open http://localhost:5500 in Chrome or Edge.
   (Double-clicking index.html also works for the simulation.)

## Modes
- **Demo simulation** (default): numbers are generated in the browser. A banner and tag always say so. Use it only as a preview and say so when presenting.
- **Real backend**: disabled until you fill `config.js` with your real gateway URL, the instance identifier location, and Eureka application names. It needs two ProductService instances registered in Eureka to show real balancing; otherwise it shows a limitation warning.

Simulation and real metrics are stored separately and never mixed.

## Real mode notes
- Browsers may block calls to the gateway or Eureka (CORS). If so, tell me and we will decide on a small CORS config together; no backend is changed without your approval.
