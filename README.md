# Family Locator Backend 🚀

A Node.js + TypeScript backend for location sharing, user management, and authentication.

## 📦 Requirements
- Node.js (v18+ recommended)
- npm (comes with Node)
- PostgreSQL (for database storage)

## ⚙️ Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/family-locator.git
   cd family-locator
Install dependencies:

bash
npm install
Copy the environment template and configure your secrets:

bash
cp .env.example .env
Edit .env with your own values.

🔑 Environment Variables
Variable	Description	Example
PORT	Port the server runs on	3000
DATABASE_URL	PostgreSQL connection string	postgres://user:pass@localhost:5432/familylocator
JWT_SECRET	Secret key for signing JWT tokens	supersecretkey
SOCKET_PORT	Port for Socket.IO (optional)	4000
LOG_LEVEL	Logging level	info
🛠️ Development
Start the server with hot reload:

bash
npm run dev
Run the test harness (clears port, starts server, runs health + location tests):

bash
npm run runall
🚀 Production
Build and start:

bash
npm run build
npm run start:prod
🧪 Testing
Run all tests:

bash
npm test
Run individual tests:

bash
npm run test:locations
npm run test:users
npm run test:auth
🗂️ Project Structure
Code
family-locator/
├── src/              # TypeScript source
│   ├── server.ts     # Express server entry
│   ├── runall.ts     # Test harness
│   └── routes/       # Route modules
├── dist/             # Compiled JS output
├── .env              # Local secrets (ignored by Git)
├── .env.example      # Template for required variables
├── .gitignore        # Ignore rules
├── package.json      # Dependencies & scripts
└── tsconfig.json     # TypeScript config
✅ This README gives you a clear setup guide, explains .env vs .env.example, and documents your scripts.
src/
├── data/                # In-memory stores (e.g. locationStore.ts)
├── routes/              # Express route handlers
├── types/               # Shared TypeScript interfaces
│   ├── userTypes.ts
│   ├── groupTypes.ts
│   ├── messageTypes.ts
│   ├── notificationTypes.ts
│   ├── locationTypes.ts
│   └── index.ts         # Barrel file re-exporting all types
├── tests/               # Automated test harnesses
│   ├── runall.ts        # Orchestrator to run all tests
│   ├── test_auth.ts
│   ├── test_users.ts
│   ├── test_locations.ts
│   ├── test_groups.ts
│   ├── test_group_members.ts
│   ├── test_messages.ts
│   └── test_notifications.ts
├── server.ts            # Express server setup
└── index.ts             # Entry point

⚙️ NPM Scripts
npm run build → Compile TypeScript into dist/

npm run dev → Run server with hot reload via nodemon

npm run start:dev → Start server directly with ts-node

npm run start:prod → Run compiled server from dist/

npm run startserver → Alias for prod start

npm run stopserver → Kill whatever is running on port 3000

npm run runall → Run orchestrator (src/tests/runall.ts)

npm run test:auth → Run authentication harness

npm run test:users → Run users harness

npm run test:locations → Run locations harness

npm run test:groups → Run groups harness

npm run test:group_members → Run group members harness

npm run test:messages → Run messages harness

npm run test:notifications → Run notifications harness

npm run test:all → Run all harnesses in sequence

npm test → Alias for test:all

npm run lint → Lint TypeScript and JS files

npm run format → Auto-format code with Prettier

npm run clean → Remove dist/ folder

npm run health → Quick curl check of /health endpoint

src/
  routes/
    locations.ts   <-- defines your /locations POST route
  tests/
    test_locations.ts   <-- harness that calls /locations and checks status
  orchestrator/
    runall.ts   <-- restarts server, runs health check, then calls test_locations

This is excellent info presentation....runall.ts (orchestrator)
   └── calls test_locations.ts
         └── sends POST /locations
               └── handled by locationRoutes.ts
                     └── res.status(201).json({ entry: newLoc })