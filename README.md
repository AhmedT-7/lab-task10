# Bookcase · CSE343 Lab 10

[Open the React app](https://lab-task10-client-production.up.railway.app) · [API health](https://lab-task10-production.up.railway.app/api/health) · [Books JSON](https://lab-task10-production.up.railway.app/books) · [CI runs](https://github.com/AhmedT-7/lab-task10/actions/workflows/ci.yml)

The Books API from Lab 8 now connects to MongoDB through Mongoose. React uses the same API to list, search, add and remove books. Anyone with the public URL can edit the demonstration collection. Use sample data only.

## Run all three services

Open Docker Desktop, then run the following in this folder.

```sh
docker compose up --build
```

Open [Bookcase](http://localhost:5173). Add **The Hobbit** by **J.R.R. Tolkien**, refresh, and check [the saved books](http://localhost:5000/books). Search for Tolkien, then remove the book. The [health route](http://localhost:5000/api/health) returns `{"status":"ok"}`.

MongoDB starts automatically. Compose uses the service name `mongo` in the connection string. If you want to inspect the data, connect Compass to `mongodb://localhost:27017` and open `lab10.books`. Run `docker compose down` when finished. The named volume keeps your books.

## Run the backend image separately

Use a separate run after stopping the full stack. These commands work in Windows PowerShell with Docker Desktop.

```powershell
docker compose up -d --wait mongo
Copy-Item .env.example .env
docker build -t lab10-api .
docker run --rm --env-file .env -p 5000:5000 lab10-api
```

The example uses `host.docker.internal` to reach MongoDB through the host. Press Ctrl+C to stop the API, then run `docker compose down`.

## Test without starting a database

Use Node.js 22 and run the following in the repository root.

```sh
npm install --package-lock-only
npm ci
npm test
```

The tests import the Express app directly. Only server.js opens a MongoDB connection and listens on the configured port. The Actions workflow also builds and runs the image, starts Compose, and exercises the database on a disposable runner.

## Railway setup

1. Deploy the root Dockerfile as the backend. Add MongoDB in the same project and set the backend variable `MONGO_URI=${{MongoDB.MONGO_URL}}`. Railway supplies the port. Generate the API domain and check `/api/health`.
2. Deploy the same repository as a second app service. Set the root directory to `/client` and `VITE_API_URL` to the full HTTPS API origin, with no path. Vite uses it while building. Generate the frontend domain.
3. Set `CLIENT_URL` on the API to the HTTPS frontend origin without a trailing slash. Redeploy after changing variables. Never commit secrets or put the MongoDB URL in the client.
4. Enable **Wait for CI** in service settings on the main branch. To demonstrate a failure, change only the health test's expected status from 200 to 201, commit and push. Check the failed run and skipped deployment, restore 200, push again and verify the successful run.

Submit the Railway URL and screenshots of the failed and successful CI runs. The frontend URL demonstrates the bonus.
