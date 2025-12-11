# 🚀 TaskFlow: Project Management System (Django/React Full-Stack)

This repository contains the solution for the full-stack project management system task, built using Django (for the backend and GraphQL API) and React/TypeScript (for the frontend client).

## 🛠️ Tech Stack

| Component    | Technology         | Notes                      |
| :----------- | :----------------- | :------------------------- |
| **Backend**  | Django & Graphene  | GraphQL API                |
| **Frontend** | React & TypeScript | Vite for bundling          |
| **State**    | Apollo Client      | Optimized cache management |
| **Styling**  | Tailwind CSS       | Custom theme applied       |
| **Database** | PostgreSQL         | Required for Django models |

## ⚙️ Local Setup Instructions

### Prerequisites

1.  Python 3.10+ and pip
2.  Node.js (LTS) and npm/yarn/pnpm
3.  A **PostgreSQL** database instance running locally.

### Step 1: Backend Setup (Django)

1.  **Clone the Repository & Navigate to Root:**
    ```bash
    git clone [YOUR_REPO_URL]
    cd PM-TOOL
    ```
2.  **Setup Python Environment:**
    ```bash
    # Activate your virtual environment (or create one if needed)
    source venv/bin/activate
    # Install dependencies from requirements.txt:
    pip install -r requirements.txt
    ```
3.  **Configure Database:**

    - **CRITICAL:** Update the `DATABASES` settings in `config/settings.py` with your PostgreSQL username and password.

4.  **Run Migrations:**
    ```bash
    python manage.py migrate
    ```
5.  **Run the Server:**
    ```bash
    python manage.py runserver
    ```
    _The GraphQL API and Django Admin will be available at `http://127.0.0.1:8000/`._

### Step 2: Frontend Setup (React/TypeScript)

1.  **Navigate to Frontend Directory:**
    ```bash
    cd frontend
    ```
2.  **Install Dependencies:**
    ```bash
    npm install
    ```
3.  **Start the React Development Server:**
    ```bash
    npm run dev
    ```
    _The application will be running at `http://localhost:5173/`._

### Initial Data Note

The application fetches data for the organization slug **`test-corp`**. To see projects on first run, please create an `Organization` with the slug **`test-corp`** in the Django Admin (`http://127.0.0.1:8000/admin/`).
