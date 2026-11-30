# Inventory Manager

A full-stack inventory application built with React, Express, and PostgreSQL. Users can register, log in, and manage their own items.

## Requirements

- Node.js and npm
- PostgreSQL

## Setup

### 1. Create the database and tables

From the project root, create a PostgreSQL database:

```bash
createdb inventory_app_database
```

Then create the application tables:

```bash
psql -d inventory_app_database -f database/schema.sql
```

If your PostgreSQL username or password differs from the values configured in `database/db.js`, update that file to match your local PostgreSQL setup.

#### Note for windows users:
On windows it may be easiest to just use Postgres' GUI app pgAdmin to initialize the database in the proper state. In pgAdmin you can initialize the `inventory_app_database` db under `postgres` user. Then run the create table sql from `database/schema.sql` as a script in pgAdmin under the newly created db. 

### 2. Install dependencies

In one terminal, install the backend dependencies:

```bash
cd backend
npm install
```

In a second terminal, install the frontend dependencies:

```bash
cd frontend
npm install
```

### 3. Start the application

In the backend terminal:

```bash
cd backend
npm run dev
```

In the frontend terminal:

```bash
cd frontend
npm run dev
```

Open the frontend URL printed by Vite:

[http://localhost:5173](http://localhost:5173)

The Express API runs at `http://localhost:5005`.

## Try the app

1. Open the frontend in your browser.
2. Select **Register** and create an account.
3. Log in if you aren’t already signed in.
4. Use **View My Items** to create, edit, and delete items.
5. Use **View All Items** to view the inventory.

## Important Note

As this is just a test application, the environment variables, passwords and secrets for the backend auth and database are hardcoded. This is incredibly bad practice for actual production code.
