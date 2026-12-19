# Smart-Notes

Smart Notes is a full-stack application for organizing and sharing notes, with collaboration, reminders, and file attachments. It uses React and Vite for the frontend, Express and Node.js for the API, and MongoDB for storage.

## Quick start

You’ll need Git, Node.js 24 with npm, and a running [MongoDB Community Server](https://www.mongodb.com/docs/manual/installation/) or a MongoDB Atlas database you can connect to.

### 1. Clone the repository and install dependencies

```sh
git clone https://github.com/Mantillnow/Smart-Notes.git
cd Smart-Notes
npm ci
npm ci --prefix backend
npm ci --prefix frontend
```

Run these commands from the repository root. The root install provides the launcher, and the backend and frontend each have a separate lockfile.

### 2. Configure the API

Generate a signing secret for local development.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Create `backend/.env` with the following contents and replace the `JWT_SECRET` placeholder with the generated value.

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/smart_notes
JWT_SECRET=replace-with-your-generated-secret
```

For local MongoDB, start the server on port `27017` before launching the app. For Atlas, use your database-user connection string as `MONGO_URI`, specify a database name, and make sure Atlas allows connections from your current IP. Keep `backend/.env` local. Git ignores it.

### 3. Start and verify the app

From the repository root, run:

```sh
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). The React development server forwards `/api` requests to Express on port `5000`. Keep both ports available, since the proxy and the API’s development origin use these defaults.

Open [http://localhost:5173/api/health](http://localhost:5173/api/health) to check that the frontend proxy reaches the API. The response should include `"status":"ok"`. Then register a test account, create a note, and reload the page to confirm it persists.

If the app loads but the health check fails, inspect the backend output for a MongoDB connection error and check that `MONGO_URI` is in `backend/.env`.
