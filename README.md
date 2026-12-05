# TERRAVANT

### Intelligence That Grows.

**AI-Powered Agricultural Intelligence & Decision Support Platform**

TERRAVANT is an AI-powered agricultural intelligence and farm management platform designed to support farmers and agricultural businesses with organized farm operations, field-level insights, machine-learning predictions, disease detection, weather information, and data-driven decision support.

Built with a focus on agricultural workflows relevant to Punjab, Pakistan, TERRAVANT combines a modern web application, a structured backend, persistent data storage, and integrated machine-learning models in a unified platform.

**Farm Management · Agricultural Intelligence · Machine Learning · Crop Health · Decision Support**

---

## 1. Overview

Agricultural decisions depend on interconnected factors such as soil conditions, weather, crop selection, plant health, field activities, and seasonal changes.

TERRAVANT brings these workflows together through a centralized digital workspace.

The platform provides:

- Farm and field management.
- Soil records and agricultural activity tracking.
- Machine-learning-based crop recommendations.
- Yield estimation.
- Plant disease image classification.
- Cotton disease classification.
- Weather information through Open-Meteo.
- Fertilizer guidance.
- Notifications and farm analytics.
- Role-based access and administration.
- Model metadata and management.

TERRAVANT is designed to evolve with additional regional datasets, agricultural research, and independently validated machine-learning models.

## 2. Core Capabilities

### Farm and Field Management

- Register and manage farms.
- Organize farms into individual fields.
- Maintain field-level information.
- Record soil tests and agricultural activities.
- Monitor farm information through a centralized dashboard.

### Crop Recommendation

- Accept agricultural and environmental parameters.
- Generate crop recommendations using a machine-learning model.
- Present prediction results through the application.
- Maintain model metadata for traceability.

**Data limitation:** The currently included crop recommendation model uses synthetic demonstration data. Its predictions are not yet validated for real-world agricultural recommendations.

### Yield Prediction

- Accept relevant crop and environmental information.
- Estimate potential crop yield.
- Present prediction results through the dashboard.
- Integrate model metadata into the prediction workflow.

**Data limitation:** The current yield prediction artifact also uses synthetic demonstration data and requires validation against real regional agricultural observations.

### Plant Disease Detection

TERRAVANT integrates an image-classification model trained using the PlantVillage dataset.

- Image-based plant disease classification.
- Support for 38 classes.
- Backend inference using PyTorch and TorchVision.
- Confidence reporting.
- Model version and metadata tracking.
- Image validation and uncertainty handling.

**Held-out test accuracy:** Approximately 99.71%.

This result represents evaluation on the model's held-out dataset. It should not be interpreted as independently established field accuracy.

### Cotton Disease Detection

A separate cotton-focused classification model extends disease detection toward cotton leaf conditions.

- Seven supported classification categories.
- MobileNetV3-Small architecture.
- PyTorch TorchScript inference.
- Confidence-based prediction reporting.
- Dedicated model registry integration.

**Held-out test accuracy:** Approximately 98.74%.

The model has not yet undergone independent field validation across Punjab. Some supported categories also represent pest-related or abiotic leaf conditions rather than infectious diseases.

### Fertilizer Guidance

- Agricultural input guidance based on available field information.
- Support for crop growth stages.
- A foundation for future soil-aware recommendations.

**Current limitation:** Fertilizer guidance uses preliminary qualitative rules, not a scientifically validated fertilizer optimization model.

### Weather Integration

- Weather information through Open-Meteo.
- Weather-related information for agricultural decision support.
- A foundation for future weather-aware recommendations.

### Notifications and Analytics

- Centralized notifications.
- Farm-related analytics and summaries.
- Administrative visibility into platform activity.

### Authentication and Administration

- User registration and authentication.
- Role-based access control.
- Protected application routes and API endpoints.
- Administrative user and model-management interfaces.
- Audit logging and session-management functionality.

---

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| UI and Styling | Tailwind CSS |
| Data Visualization | Recharts |
| API | Python, FastAPI |
| Data Validation | Pydantic |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database Migrations | Alembic |
| Authentication | JWT, session management |
| Machine Learning | Scikit-learn, Joblib |
| Deep Learning | PyTorch, TorchVision |
| Model Deployment | TorchScript |
| Weather Integration | Open-Meteo API |
| Backend Testing | Pytest |
| Frontend Testing | Vitest |
| Code Quality | Ruff, TypeScript |
| Containerization | Docker, Docker Compose |
| CI/CD | GitHub Actions |

---

## 4. System Architecture

TERRAVANT follows a modular client-server architecture. The frontend communicates with the FastAPI backend, which coordinates authentication, business logic, machine-learning inference, external integrations, and persistent storage.

### High-Level Architecture

```mermaid
flowchart TB
    USER(["Farmer / Business / Advisor / Admin"])

    subgraph FRONTEND["Presentation Layer"]
        WEB["React + TypeScript + Vite"]
        UI["Dashboard and User Workspaces"]
        WEB --> UI
    end

    subgraph BACKEND["Application Layer — FastAPI"]
        API["REST API · /api/v1"]
        AUTH["Authentication & RBAC"]
        SERVICES["Business Services"]
        VALIDATION["Pydantic Validation"]
        API --> AUTH
        API --> VALIDATION
        API --> SERVICES
    end

    subgraph INTELLIGENCE["Agricultural Intelligence"]
        CROP["Crop Recommendation"]
        YIELD["Yield Prediction"]
        DISEASE["Plant Disease Detection"]
        COTTON["Cotton Disease Detection"]
        FERT["Fertilizer Guidance"]
        WEATHER["Weather Integration"]
    end

    subgraph DATA["Persistence Layer"]
        DB[("PostgreSQL")]
        FILES[("Model Artifacts & Upload Storage")]
    end

    OPENMETEO["Open-Meteo API"]

    USER --> FRONTEND
    FRONTEND <-->|HTTPS / REST / JSON| API

    SERVICES --> CROP
    SERVICES --> YIELD
    SERVICES --> DISEASE
    SERVICES --> COTTON
    SERVICES --> FERT
    SERVICES --> WEATHER

    SERVICES <--> DB
    DISEASE --> FILES
    COTTON --> FILES
    WEATHER <-->|Weather Data| OPENMETEO
```

### Request and Data Flow

The following diagram illustrates a typical prediction workflow.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React Frontend
    participant API as FastAPI Backend
    participant Auth as Authentication
    participant Service as Prediction Service
    participant ML as ML Model
    participant DB as PostgreSQL

    User->>UI: Submit prediction request
    UI->>API: HTTP request
    API->>Auth: Validate access
    Auth-->>API: Authorization result

    API->>Service: Validate and process input
    Service->>ML: Execute prediction
    ML-->>Service: Prediction and confidence

    Service->>DB: Store prediction record
    DB-->>Service: Persistence result

    Service-->>API: Structured response
    API-->>UI: JSON response
    UI-->>User: Display results
```

*The sequence illustrates the general prediction workflow. Exact persistence behavior depends on the individual prediction endpoint.*

---

## 5. Machine-Learning Architecture

Machine-learning components are maintained separately from the primary application logic to support independent development, testing, and deployment.

### Model Inference Pipeline

```mermaid
flowchart TD
    INPUT["User Input"]
    TYPE{"Prediction Type"}

    INPUT --> TYPE

    TYPE -->|"Crop / Yield"| TABULAR["Tabular Preprocessing"]
    TYPE -->|"Plant Image"| IMAGE["Image Validation & Preprocessing"]
    TYPE -->|"Cotton Image"| COTTON["Cotton Image Preprocessing"]

    TABULAR --> SKLEARN["Scikit-learn / Joblib Model"]
    IMAGE --> PV["PlantVillage TorchScript Model"]
    COTTON --> SAR["Cotton SAR TorchScript Model"]

    SKLEARN --> RESULT["Prediction Result"]
    PV --> RESULT
    SAR --> RESULT

    RESULT --> RESPONSE["Structured API Response"]
    RESPONSE --> UI["Frontend Result Display"]
```

### Included Model Artifacts

| Model | Architecture / Method | Classes or Purpose | Status |
|---|---|---|---|
| Crop Recommendation | Scikit-learn | Crop classification | Integrated; synthetic demonstration data |
| Yield Prediction | Scikit-learn | Yield estimation | Integrated; synthetic demonstration data |
| Plant Disease Detection | MobileNetV3-Small | 38 classes | Integrated |
| Cotton Disease Detection | MobileNetV3-Small | 7 classes | Integrated |
| Fertilizer Guidance | Preliminary rules | Agricultural input guidance | Preliminary |

### Disease Model Evaluation

| Metric | PlantVillage | Cotton SAR |
|---|---:|---:|
| Test accuracy | 99.71% | 98.74% |
| Architecture | MobileNetV3-Small | MobileNetV3-Small |
| Classes | 38 | 7 |
| Inference format | TorchScript | TorchScript |

These are held-out dataset evaluation results, not guarantees of real-world performance.

### Responsible Model Use

Before deploying agricultural models for operational decision-making, further work is necessary:

- Validate using representative regional agricultural datasets.
- Evaluate performance on independently collected field images.
- Assess different cultivars, lighting conditions, and image quality.
- Measure precision, recall, macro F1, and class-level performance.
- Evaluate model uncertainty and misclassification risks.
- Obtain agricultural and plant pathology expert review.
- Monitor model performance after deployment.

Disease classification should be treated as decision support, not a confirmed diagnosis. Farmers should seek expert assessment when important crop-health decisions depend on a prediction.

---

## 6. Project Structure

```text
TERRAVANT/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── alembic/
│   │   └── versions/
│   │
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── core/
│   │   ├── integrations/
│   │   ├── middleware/
│   │   ├── ml/
│   │   │   ├── cotton_disease.py
│   │   │   ├── disease.py
│   │   │   ├── fertilizer.py
│   │   │   └── registry.py
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   │
│   ├── tests/
│   ├── Dockerfile
│   ├── requirements.txt
│   ├── requirements-dev.txt
│   └── requirements-dl.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── types/
│   │   └── utils/
│   ├── Dockerfile
│   └── package.json
│
├── ml/
│   ├── artifacts/
│   │   ├── disease_detection/
│   │   ├── cotton_sar_disease/
│   │   └── ...
│   ├── crop_recommendation/
│   ├── disease_detection/
│   ├── fertilizer_recommendation/
│   ├── shared/
│   └── yield_prediction/
│
├── datasets/
├── docs/
├── scripts/
├── tests/
│
├── docker-compose.yml
├── .dockerignore
├── .env.example
├── Makefile
└── README.md
```

---

## 7. Getting Started

### Prerequisites

Install:

- Git
- Docker Desktop with Docker Compose
- Node.js 22 or compatible version
- Python 3.12 for local backend development

### Step 1 — Clone the Repository

```bash
git clone https://github.com/ASAD1960/TERRAVANT.git
cd TERRAVANT
```

### Step 2 — Configure Environment Variables

Create a local environment file.

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**Linux / macOS**

```bash
cp .env.example .env
```

Configure the environment variables before starting the application.

At minimum, verify:

- A strong, unique `SECRET_KEY`.
- A secure database password.
- Correct database connection settings.
- Appropriate frontend origins in `CORS_ORIGINS`.
- Any additional required application settings.

Never commit `.env` files, passwords, API credentials, or production secrets.

### Step 3 — Start with Docker Compose

From the project root:

```bash
docker compose up --build
```

The backend Docker configuration enables the optional PyTorch CPU dependencies so that both disease-classification models can be loaded.

Docker Compose starts the configured database, backend, and frontend services.

### Deployment Architecture

```mermaid
flowchart TB
    CLIENT["Browser / User"]

    subgraph HOST["Docker Host"]
        FRONT["Frontend Container"]
        BACK["FastAPI Container"]
        DB[("PostgreSQL Container")]
        STORAGE[("Persistent Upload Storage")]
    end

    CLIENT -->|"HTTP :8080"| FRONT
    FRONT -->|"API Requests :8000"| BACK
    BACK -->|"SQLAlchemy"| DB
    BACK --> STORAGE
    BACK -->|"Health Check"| HEALTH["/health"]
```

### Step 4 — Access the Application

| Service | Address |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

The backend startup process applies database migrations before launching the API.

### Step 5 — Create an Administrator

For a new deployment, use the administrator creation script included in the project.

The script securely prompts for the administrator password. Follow its instructions and verify that the administrator can authenticate successfully.

---

## 8. Local Development

### Backend

Create and activate a virtual environment:

```powershell
cd backend

py -3.12 -m venv .venv

.\.venv\Scripts\Activate.ps1
```

Install development requirements:

```powershell
python -m pip install -r requirements-dev.txt
```

Install the optional deep-learning dependencies when working with disease inference:

```powershell
python -m pip install -r requirements-dl.txt --extra-index-url https://download.pytorch.org/whl/cpu
```

Start the backend:

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

Open another terminal:

```powershell
cd frontend

npm ci
npm run dev
```

Use the development URL reported by Vite.

---

## 9. Testing and Quality Assurance

TERRAVANT includes automated backend and frontend tests.

### Backend Tests

```powershell
cd backend
python -m pytest -q
```

### Backend Code Quality

```powershell
ruff check app tests
```

### Frontend Validation

```powershell
cd frontend

npm run typecheck
npm test
npm run build
```

### Continuous Integration

GitHub Actions is configured to run:

- Backend dependency installation.
- Backend linting.
- Automated backend tests.
- Frontend dependency installation.
- TypeScript validation.
- Frontend tests and production build.
- Dependency auditing.
- Backend and frontend Docker image builds.

The backend Docker CI build enables `WITH_DL=true` to include the deep-learning inference dependencies.

---

## 10. Security

Security-related functionality includes:

- Password-based authentication.
- Protected API routes.
- Role-based authorization.
- Session management.
- Request validation.
- Rate limiting.
- Audit logging.
- Environment-based configuration.
- Database migrations.

### Production Security Considerations

Before public production deployment, complete a security review covering:

- Authentication and session lifecycle.
- Refresh-token rotation and reuse detection.
- Authorization boundaries.
- Database access and permissions.
- Secret management.
- CORS configuration.
- File upload validation and storage.
- HTTPS and reverse-proxy configuration.
- Dependency vulnerabilities.
- Backup and recovery procedures.

Never use demonstration credentials or development secrets in production.

---

## 11. Current Development Status

| Area | Status |
|---|---|
| Frontend application | Implemented |
| Backend REST API | Implemented |
| Authentication | Implemented |
| Role-based access control | Implemented |
| Farm and field management | Implemented |
| Soil records and activities | Implemented |
| Notifications | Implemented |
| Weather integration | Implemented |
| Crop recommendation | Integrated; synthetic demonstration data |
| Yield prediction | Integrated; synthetic demonstration data |
| Plant disease detection | Integrated; 38 classes |
| Cotton disease detection | Integrated; 7 classes |
| Fertilizer guidance | Preliminary rules |
| Automated backend tests | Implemented |
| Frontend validation and tests | Implemented |
| Docker configuration | Implemented |
| CI workflow | Configured |
| Public production deployment | Pending |

The backend test suite currently passes **110 tests** in the development environment.

---

## 12. Roadmap

Future development priorities include:

- [ ] Validate crop recommendation using real regional agricultural datasets.
- [ ] Improve yield prediction using field observations.
- [ ] Independently validate PlantVillage and Cotton SAR models on Punjab field images.
- [ ] Expand cotton disease datasets and improve regional generalization.
- [ ] Develop scientifically grounded, soil-aware fertilizer recommendations.
- [ ] Expand weather-driven agricultural intelligence.
- [ ] Introduce more detailed farm analytics and reporting.
- [ ] Add regional crop calendars and agricultural guidance.
- [ ] Improve multilingual accessibility, including Urdu.
- [ ] Complete comprehensive security and deployment reviews.
- [ ] Deploy a stable, publicly accessible demonstration.

---

## 13. Documentation

Additional technical documentation is maintained in the `docs/` directory.

| Document | Description |
|---|---|
| `architecture.md` | System architecture |
| `deployment.md` | Deployment configuration and considerations |
| `ml-validation.md` | Machine-learning validation |
| `traceability.md` | Requirements and implementation traceability |

---

## 14. Contributing

Contributions, suggestions, and technical feedback are welcome.

For substantial changes:

1. Create a separate branch.
2. Keep changes focused and documented.
3. Add or update automated tests.
4. Verify backend and frontend checks.
5. Submit a pull request with a clear description.

---

## 15. Author

**Asad Yar**

Computer Science Graduate · Software Developer · AI & Machine Learning Enthusiast

- GitHub: [@ASAD1960](https://github.com/ASAD1960)
- LinkedIn: [Asad Yar](https://www.linkedin.com/in/asad-yar-692862339/)

---

## 16. License

No open-source license has been declared yet. All rights are reserved by the author unless a license is added to this repository.

---

<p align="center">
  <strong>TERRAVANT</strong><br/>
  Intelligence That Grows.<br/><br/>
  Built with purpose by Asad Yar.
</p>
