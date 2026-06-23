# Forage

This repository contains Forage, a RAG based search for Cortico conversations.

## Overview

**Backend:**

- Built with Flask
- Uses Blueprints for modular structure
- Provides API endpoints and (in production) serves built React app

**Frontend:**

- Built using Vite
- Uses npm workspaces for dependency management

## Background

Sensemaking across large collections of community conversation data is challenging for researchers, journalists, and municipal staff who need to synthesize insights quickly. Forage addresses this by combining retrieval-augmented generation (RAG) with LLM-augmented search, enabling users to query and synthesize community conversation data through a natural language interface.

Forage was originally built by Doug Beeferman and Hope Schroeder at MIT's [Center for Constructive Communication (CCC)](https://www.media.mit.edu/groups/center-for-constructive-communication/overview/). Their paper [Forage: Understanding RAG-based Sensemaking for Community Conversations](https://dl.acm.org/doi/10.1145/3706599.3719756) explored how users leverage the tool for both synthesis and search,finding that users gravitate toward synthesis over pure retrieval. The CCC Translational Research team then adopted and iterated on the prototype through additional user studies and UI improvements.

This code was open sourced in May 2026 as part of a code-share agreement between CCC and [Cortico](https://cortico.ai/), a nonprofit amplifying underheard voices. The concept will become part of Cortico's product offering. **This repository will not be updated further.**

## Project Configuration

This project uses modern Python packaging with `pyproject.toml` for:

- Dependency management (production and development)
- Tool configuration (pytest, ruff, mypy, black, coverage)
- Build system configuration
- Project metadata

## Prerequisites

- Docker and Docker Compose
- Node.js 20+ (recommend using nvm)
- Python v3.11.9
- AWS Credentials at `~/.aws/credentials` (see documentation [here](https://aws.amazon.com/blogs/security/wheres-my-secret-access-key/))

## Local Development Setup

### Python Version Management and Virtual Environments

I recommend using `pyenv` to manage your Python versions. If you don't have Python 3.11.9 or greater, complete the following steps. You can check by running `python --version`

1. Install pyenv: `brew install pyenv` if you have homebrew, or `curl -fsSL https://pyenv.run | bash`
2. Install pyenv-virtualenv: `brew install pyenv-virtualenv`

Verify that both of the above are in your PATH before continuing.

3. Install Python 3.11.9 or greater: `pyenv install 3.11.9`
4. [Optional] Set the Python version for the current directory to the version you just installed: `pyenv local 3.11.9`
5. Create a virtual environment with the Python version you just installed and name it whatever you want: `pyenv virtualenv 3.11.9 forage-venv`
6. Enter the virtual environment: `pyenv activate forage-venv`

If you already have Python 3.11.9 or greater, you can create a virtual environment with `python3 -m venv venv` and activate it with `source venv/bin/activate`.

To exit your virtual environment, run `pyenv deactivate` if using pyenv or `deactivate` if not.

7. Finally, install development dependencies: `make install-dev`

This will install all Python dependencies from `pyproject.toml`, set up pre-commit hooksto run linting and formatting before a commit is made, and install frontend dependencies. You only need to run this once per environment.

**Alternative manual setup:**

```bash
cd backend
pip install .[dev]  # Install with development dependencies
pip install .       # Install production dependencies only
```

### Set Up the Backend

Start the backend services (PostgreSQL, Celery, Redis, and Flask app):

```bash
docker compose up --build
```

This will:

- Start a PostgreSQL database on port 5432 (`db`)
- Start the Flask app (dev) on port 5001 (`backend`)
- Start a Redis instance on port 6379 (`redis`)
- Start Celery workers for interactive and background queues (`celery-worker-interactive`, `celery-worker-background`)
- Start the Celery beat scheduler (`celery-beat`)

To stop the services:

```bash
docker compose down
```

### Set Up the Database

If you're starting from scratch, run `make setup-db`.

To initialize the database (e.g. first time, or you deleted the database), run:

```bash
docker compose exec backend flask init-db
```

If there are changes to the models, run:

```bash
docker compose exec backend flask db migrate -m "your migration message"
```

If there are new migrations, run:

```bash
docker compose exec backend flask db upgrade
```

### Access the Database

```bash
docker compose exec db psql -U user -d forage
```

### Set Up the Frontends

- Navigate to the frontend directory

```bash
cd frontend
```

- Install dependencies

```bash
npm install
```

- Run the development server

```bash
npm run start
```

The console will display the address for accessing the frontend apps.

### Build the Static Frontend Applications and Serve Them from the Backend

The backend will build the static frontend applications and serve them. To view the applications, go to: http://localhost:5001/.

Tip: These are the static built apps. For development, run `npm run start` in the frontend directory and develop the apps there. Alternatively, you can uncomment line 22 in the `docker-compose.yml` and comment out line 24, then copy the contents of the `dist` folders from each application into a folder with the application name in `backend/app/static/`. This will allow live development at http://localhost:5001/.

## Update the Database

If you need to make any changes to the data models, make sure to create an Alembic migration file:

```bash
docker compose exec backend flask db migrate -m "your migration message"
```

You will then need to upgrade the database with:

```bash
docker compose exec backend flask db upgrade
```

If you deploy these changes, you will need to upgrade in the ECS shell once the deploy finishes.

## Add a new micro-frontend

1. Create a new folder in `/frontend` named after your app and add your code there.
2. Run `npm run build` to generate the `/dist` folder.
3. In `/backend/app/frontend/routes.py`, add a `serve_{your_app_name}` function modeled after an existing one.
4. Test locally, then deploy using the steps below.

## Deploy the Backend to AWS

We use Celery for asychronous tasks, so we need to deploy the image to all services in ECS. To do so, run:

```bash
make build          # Build the production Docker image
make push           # Push the image to ECR
make deploy-all     # Deploy the service
```

There are other deploy commands to deploy just workers or the application.

The deployment process:

1. Builds the production Docker image using Gunicorn as the WSGI server
2. Pushes the image to the ECR repository
3. Updates the ECS service to use the new image (this may take a few minutes)

## Access the Production Server

```bash
make ecs-shell
```

From here, you can run flask commands like:

```bash
flask             # list available commands
flask db upgrade  # upgrade the database
```

If you updated the data models and added a new migration, don't forget to upgrade the DB in the ECS shell once it's deployed.

When setting up the project for the first time, run the following commands in the ECS shell:

```bash
flask db upgrade
flask init-db
```

## Creating Admins

For the admin commands, Cortico ID is optional.

To create a local super-admin user, run:

```bash
docker-compose exec backend flask create-super-admin admin@example.com 1234
```

You can now go to: http://localhost:5001/admin/. You will need to do this to process data for the applications by adding them to a Tool with the application's name or sync public conversations via the button. You need to do this before you can use Forage.

To create a production super-admin user, enter the ECS shell and run:

```bash
flask create-super-admin admin@example.com 1234
```
