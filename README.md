# TERRAVANT
### Intelligence That Grows.

**AI-Powered Agricultural Intelligence & Farm Management Platform**

<p align="center">
  <strong>Connecting farm operations, agricultural data, and machine-learning intelligence in one platform.</strong>
</p>

---

## Overview

TERRAVANT is an AI-powered agricultural intelligence and farm-management platform designed to help farmers and agricultural businesses organize farm information and explore data-informed decisions through a unified digital workspace.

The platform brings together farm and field management, soil records, weather information, plant-health classification, crop and yield prediction, fertilizer guidance, analytics, and administrative capabilities. Its workflows are designed with agricultural use cases relevant to Punjab, Pakistan.

TERRAVANT combines a React and TypeScript frontend, a FastAPI application backend, PostgreSQL persistence, and separately maintained machine-learning components. The architecture is modular: application services coordinate validation, authorization, data access, external integrations, and model inference.

> **Important:** TERRAVANT is a decision-support platform, not a substitute for local agronomic expertise. Model outputs and guidance must be interpreted in light of their documented data limitations.

## At a Glance

| Area | Technology / Implementation |
|---|---|
| Web application | React, TypeScript, Vite |
| API backend | Python, FastAPI, Pydantic |
| Database | PostgreSQL, SQLAlchemy, Alembic |
| Authentication | JWT, session management, RBAC |
| Computer vision | PyTorch, TorchVision, TorchScript |
| Tabular ML | Scikit-learn, Joblib |
| Weather | Open-Meteo API |
| Quality assurance | Pytest, Vitest, Ruff, TypeScript |
| Engineering | GitHub Actions, Docker, Docker Compose |

---

## 1. Core Platform Capabilities

### 1.1 Farm and Field Management

TERRAVANT provides a structured workspace for organizing agricultural operations.

- Register and manage farms.
- Organize farms into individual fields.
- Maintain field-level information.
- Record soil tests and agricultural activities.
- Associate soil information with individual fields.
- Review farm information through a centralized dashboard.

### 1.2 Crop Recommendation

The crop-recommendation module processes agricultural and environmental parameters and generates crop classifications using a Scikit-learn model.

**Current model limitation:** The integrated artifact was trained using synthetic demonstration data. It has not been independently validated against real Punjab field observations and must not be treated as a locally validated agronomic recommendation.

The training pipeline requires an explicitly supplied CSV dataset. Experimental candidates are stored separately from production artifacts to reduce the risk of unintentionally replacing the integrated model.

### 1.3 Yield Prediction

The yield-prediction module processes agricultural and environmental inputs to estimate potential crop yield.

**Current model limitation:** The integrated artifact also uses synthetic demonstration data and has not been validated against independent regional field observations.

#### District-Level Forecasting Experiment

A separate experimental study used historical Punjab crop statistics obtained through Data Darbar, sourced from Pakistan Bureau of Statistics data. It covered wheat, rice, maize, sugarcane, and cotton using aggregated district-level yield observations.

Reported 2022–2024 evaluation:

| Metric | Experimental Random Forest | Last-observed-yield baseline |
|---|---:|---:|
| MAE (t/ha) | 1.9218 | 1.7191 |
| RMSE (t/ha) | 4.5204 | 3.9615 |
| R² | 0.9722 | 0.9786 |

The experimental model did **not** outperform the baseline and has not been integrated into production.

These results concern aggregated district-level statistics. They do not establish predictive accuracy for an individual farm or field.

The yield training pipeline requires an explicitly supplied CSV dataset and keeps experimental candidates separate from production artifacts.

### 1.4 Plant Disease Detection

TERRAVANT includes an image-classification model trained using the PlantVillage dataset.

- 38 supported classification classes.
- MobileNetV3-Small architecture.
- PyTorch and TorchVision image processing.
- TorchScript inference artifact.
- Confidence reporting.
- Image validation and uncertainty handling.
- Model version and metadata tracking.

**Reported held-out test accuracy: approximately 99.71%.**

This is a dataset evaluation result, not independently established field accuracy. Performance on images captured in real farms may differ because of lighting, image quality, cultivar variation, disease stage, and environmental conditions.

### 1.5 Cotton Condition Classification

A separate cotton-focused image classifier extends TERRAVANT's plant-health capabilities.

- Seven supported classification categories.
- MobileNetV3-Small architecture.
- PyTorch and TorchScript inference.
- Confidence-based prediction reporting.
- Dedicated model-registry integration.

**Reported held-out test accuracy: approximately 98.74%.**

The model has not yet undergone independent field validation across Punjab. Some supported categories describe pest-related or abiotic leaf conditions rather than infectious diseases.

### 1.6 Soil Records and Evidence-Aware Fertilizer Guidance

TERRAVANT provides a structured workflow for recording soil measurements and presenting preliminary, evidence-aware fertilizer guidance.

**Soil record management**

- Record nitrogen, phosphorus, and potassium measurements.
- Capture nutrient-specific measurement units and laboratory methods.
- Record soil pH.
- Record electrical conductivity (EC), its unit, and test method.
- Store laboratory name, report reference, overall test method, and test date.
- Associate soil records with individual fields.

**Guidance workflow**

- Use manually supplied measurements or the latest saved soil record.
- Give manually entered values priority over saved values.
- Preserve the source, unit, and laboratory method for each measurement.
- Identify missing measurement information.
- Record crop growth stages.
- Provide preliminary pH screening context.
- Include electrical conductivity information when available.
- Maintain a versioned recommendation ruleset.

**Scientific safeguards**

TERRAVANT does not automatically classify nitrogen, phosphorus, or potassium measurements as deficient or sufficient. Interpretation requires verified units, nutrient-specific laboratory methods, and applicable Punjab calibration.

The current engine does not prescribe fertilizer application rates or claim to diagnose nutrient deficiencies. It directs users toward verified soil-test-based, crop-specific recommendations, including guidance from the Soil Fertility Research Institute (SFRI), Punjab.

Unsupported nutrient thresholds and application rates are not presented as established scientific recommendations.

### 1.7 Weather Intelligence

- Retrieves weather information through the Open-Meteo API.
- Supports weather context within agricultural workflows.
- Provides a foundation for future weather-aware recommendations.

### 1.8 Notifications, Analytics, and Administration

- Centralized notifications.
- Farm-related analytics and summaries.
- Administrative visibility into platform activity.
- Administrative user and model-management interfaces.
- Audit logging and session-management functionality.

---

## 2. System Architecture

TERRAVANT follows a modular client-server architecture. The frontend communicates with the FastAPI backend. Backend application services coordinate authorization, input validation, business workflows, persistence, external weather integration, and machine-learning inference.

### 2.1 High-Level Architecture

```mermaid
flowchart TB
    USER([Farmer / Business / Advisor / Admin])

    subgraph PRESENTATION["Presentation Layer"]
        WEB["React + TypeScript + Vite"]
        WORKSPACES["Dashboard and Application Workspaces"]
        WEB --> WORKSPACES
    end

    subgraph APPLICATION["Application Layer — FastAPI"]
        API["REST API — /api/v1"]
        AUTH["Authentication and Authorization"]
        VALIDATION["Pydantic Validation"]
        SERVICES["Application Services"]

        API --> AUTH
        API --> VALIDATION
        API --> SERVICES
    end

    subgraph INTELLIGENCE["Agricultural Intelligence"]
        CROP["Crop Recommendation"]
        YIELD["Yield Prediction"]
        PLANT["Plant Disease Classification"]
        COTTON["Cotton Condition Classification"]
        SOIL["Soil Records and Fertilizer Guidance"]
        WEATHER["Weather Integration"]
    end

    subgraph PERSISTENCE["Persistence and Model Assets"]
        DB[("PostgreSQL")]
        MODELS[("Model Artifacts")]
        UPLOADS[("Uploaded Image Storage")]
    end

    METEO["Open-Meteo API"]

    USER --> WEB
    WORKSPACES <-->|"HTTPS / REST / JSON"| API

    SERVICES --> CROP
    SERVICES --> YIELD
    SERVICES --> PLANT
    SERVICES --> COTTON
    SERVICES --> SOIL
    SERVICES --> WEATHER

    SERVICES <--> DB
    PLANT --> MODELS
    COTTON --> MODELS

    PLANT -.-> UPLOADS
    COTTON -.-> UPLOADS

    WEATHER <-->|"Weather Data"| METEO
```

*This diagram represents the logical platform architecture, not a claim that every module uses an identical persistence or upload path.*

### 2.2 Prediction Request Lifecycle

The following sequence illustrates the general request lifecycle. Exact persistence behavior and processing steps can vary by endpoint.

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React Frontend
    participant API as FastAPI Backend
    participant Security as Authentication / Authorization
    participant Service as Application Service
    participant Model as ML Model
    participant DB as PostgreSQL

    User->>UI: Submit prediction request
    UI->>API: Send HTTP request
    API->>Security: Validate identity and access
    Security-->>API: Authorization result
    API->>Service: Validate and process input
    Service->>Model: Execute inference when applicable
    Model-->>Service: Prediction output
    Service->>DB: Persist applicable record
    DB-->>Service: Persistence result
    Service-->>API: Structured result
    API-->>UI: JSON response
    UI-->>User: Display result
```

### 2.3 Machine-Learning Inference Pipeline

```mermaid
flowchart TD
    INPUT["Validated Request"]
    CHOICE{"Prediction Type"}

    TABULAR["Tabular Preprocessing"]
    IMAGE["Plant Image Validation and Preprocessing"]
    COTTON["Cotton Image Validation and Preprocessing"]

    SK["Scikit-learn Model"]
    PV["PlantVillage TorchScript Model"]
    CT["Cotton TorchScript Model"]

    OUTPUT["Prediction Output"]
    RESPONSE["Structured API Response"]
    UI["Frontend Result Display"]

    INPUT --> CHOICE

    CHOICE -->|"Crop / Yield"| TABULAR
    CHOICE -->|"Plant Image"| IMAGE
    CHOICE -->|"Cotton Image"| COTTON

    TABULAR --> SK
    IMAGE --> PV
    COTTON --> CT

    SK --> OUTPUT
    PV --> OUTPUT
    CT --> OUTPUT

    OUTPUT --> RESPONSE
    RESPONSE --> UI
```

---

## 3. Technology Stack

### Frontend Development

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Static typing and maintainable frontend code |
| Vite | Development server and production build tooling |
| Tailwind CSS | Interface styling and responsive layouts |
| TanStack Query | Server-state and API data management |
| React Router | Application navigation |
| Recharts | Analytics and data visualization |
| Zod | Data validation |
| Vitest | Frontend testing |

### Backend Development

| Technology | Purpose |
|---|---|
| Python | Primary backend language |
| FastAPI | REST API and application services |
| Pydantic | Request and response validation |
| SQLAlchemy | ORM and database access |
| Alembic | Database schema migrations |
| Pytest | Automated backend testing |
| Ruff | Python linting and code quality |

### Database and Authentication

| Technology | Purpose |
|---|---|
| PostgreSQL | Relational database |
| JWT | Token-based authentication |
| Session Management | User session lifecycle |
| Role-Based Access Control | Authorization and role permissions |

### Machine Learning and Deep Learning

| Technology | Purpose |
|---|---|
| Scikit-learn | Tabular machine-learning models |
| Joblib | Model serialization and loading |
| PyTorch | Deep-learning model development and inference |
| TorchVision | Image transformations and computer vision |
| MobileNetV3-Small | Lightweight image-classification architecture |
| TorchScript | Serialized model inference |

### External Integrations and Engineering Tools

| Technology | Purpose |
|---|---|
| Open-Meteo API | Weather integration |
| Git | Version control |
| GitHub | Source-code hosting |
| GitHub Actions | Continuous integration |
| Docker | Application containerization |
| Docker Compose | Multi-service configuration |
| Node.js and npm | Frontend tooling and dependency management |

---

## 4. Machine-Learning Architecture and Evaluation

Machine-learning components are maintained separately from the primary application logic to support independent development, testing, and deployment.

### 4.1 Model Overview

| Model | Architecture / Method | Classes or Purpose | Current Status |
|---|---|---|---|
| Crop Recommendation | Scikit-learn | Crop classification | Integrated; synthetic-data artifact; validation pending |
| Yield Prediction | Scikit-learn | Yield estimation | Integrated; synthetic-data artifact; validation pending |
| District Yield Forecast Experiment | Random Forest | Punjab district-level historical yield forecasting | Experimental; not approved for production |
| Plant Disease Detection | MobileNetV3-Small | 38 classes | Integrated |
| Cotton Condition Classification | MobileNetV3-Small | 7 classes | Integrated |
| Fertilizer Guidance | Evidence-aware rules | Soil measurement and preliminary guidance | Integrated |

### 4.2 Disease Model Evaluation

| Metric | PlantVillage Model | Cotton Model |
|---|---:|---:|
| Held-out test accuracy | 99.71% | 98.74% |
| Architecture | MobileNetV3-Small | MobileNetV3-Small |
| Classes | 38 | 7 |
| Inference format | TorchScript | TorchScript |
| Framework | PyTorch | PyTorch |

These are held-out dataset evaluation results, not guarantees of real-world performance.

### 4.3 Responsible Model Use

Before deploying agricultural models for operational decision-making, further work is necessary:

- Validate using representative regional agricultural datasets.
- Evaluate using independently collected field images.
- Assess different cultivars, lighting conditions, and image quality.
- Measure precision, recall, macro F1, and class-level performance.
- Evaluate model uncertainty and misclassification risks.
- Obtain agricultural and plant pathology expert review.
- Monitor model performance after deployment.

Disease classification should be treated as decision support, not a confirmed diagnosis. Farmers should seek expert assessment when important crop-health decisions depend on a prediction.

---

## 5. Security and Access Control

Security-related functionality includes:

- Password-based authentication.
- JWT-based access and refresh-token handling.
- Server-side session management.
- Role-based authorization.
- Protected application routes and API endpoints.
- Request and response validation.
- Resource-ownership checks for protected records.
- Session revocation and refresh-token lifecycle controls.
- Rate limiting and audit logging.
- Environment-based configuration.
- Database migrations.

### Production Security Considerations

Before public production deployment, complete a security review covering:

- Authentication and session lifecycle.
- Refresh-token rotation and reuse detection.
- Authorization boundaries and resource ownership.
- Database credentials, privileges, and network access.
- Secret management and environment configuration.
- CORS and trusted frontend origins.
- File-upload validation and storage controls.
- HTTPS and reverse-proxy configuration.
- Dependency vulnerabilities.
- Backup and recovery procedures.

Passing automated tests is not equivalent to a penetration test, security certification, or independent security audit.

---

## 6. Repository Structure

The following is a simplified structural overview. Actual repository contents may include additional modules and development resources.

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
│   ├── app/
│   │   ├── api/
│   │   │   └── v1/
│   │   ├── core/
│   │   ├── integrations/
│   │   ├── middleware/
│   │   ├── ml/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── tests/
│   ├── Dockerfile
│   └── requirements*.txt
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

### 7.1 Prerequisites

Install:

- Git
- Docker Desktop with Docker Compose
- Node.js (project-supported version)
- Python 3.12 for local backend development

### 7.2 Clone the Repository

```bash
git clone https://github.com/ASAD1960/TERRAVANT.git
cd TERRAVANT
```

### 7.3 Configure Environment Variables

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

### 7.4 Start with Docker Compose

From the project root:

```bash
docker compose up --build
```

The backend Docker configuration should enable optional deep-learning dependencies when both disease models are required. Check the Compose configuration and its `WITH_DL` setting before deployment.

Docker Compose starts the configured database, backend, and frontend services.

### 7.5 Access the Application

| Service | Address |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

The backend startup configuration is intended to apply database migrations before launching the API.

### 7.6 Administrator Setup

For a new deployment, use the administrator-creation script included in the project.

The script securely prompts for the administrator password. Follow its instructions and verify that the administrator can authenticate successfully.

---

## 8. Local Development

### 8.1 Backend Setup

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

Install optional deep-learning dependencies when working with disease inference:

```powershell
python -m pip install -r requirements-dl.txt --extra-index-url https://download.pytorch.org/whl/cpu
```

Start the backend:

```powershell
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 8.2 Frontend Setup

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

### 9.1 Backend Tests

From the backend directory:

```powershell
python -m pytest -q
```

### 9.2 Backend Code Quality

```powershell
ruff check app tests
```

### 9.3 Frontend Validation

From the frontend directory:

```powershell
npm run typecheck

npm test

npm run build
```

### 9.4 Reported Development Verification

| Check | Reported Result |
|---|---|
| Backend test suite | 113 passed |
| Frontend TypeScript typecheck | Passed |
| Frontend production build | Passed |
| Database migration | `0004 (head)` |
| Nutrient measurement metadata | Implemented |
| Electrical conductivity support | Implemented |
| Evidence-aware fertilizer guidance | Implemented |

The recorded backend test run included one non-blocking PyTorch TorchScript deprecation warning. The frontend build also reported non-blocking Zod/Rollup annotation warnings.

These results describe a tested development checkpoint, not a guarantee that every later revision has been tested or that the system is production-ready.

### 9.5 Continuous Integration

GitHub Actions is configured to support:

- Backend dependency installation.
- Backend linting.
- Automated backend tests.
- Frontend dependency installation.
- TypeScript validation.
- Frontend tests and production build.
- Dependency auditing.
- Backend and frontend Docker image builds.

The backend Docker CI build enables `WITH_DL=true` to include deep-learning inference dependencies.

---

## 10. Current Development Status

| Area | Status |
|---|---|
| Frontend application | Implemented |
| Backend REST API | Implemented |
| Authentication | Implemented |
| Role-based access control | Implemented |
| Farm and field management | Implemented |
| Soil records and activities | Implemented |
| Nutrient measurement metadata | Implemented |
| Electrical conductivity recording | Implemented |
| Evidence-aware fertilizer guidance | Implemented |
| Notifications | Implemented |
| Weather integration | Implemented |
| Crop recommendation | Integrated; synthetic demonstration model; validation pending |
| Yield prediction | Integrated; synthetic demonstration model; validation pending |
| Plant disease detection | Integrated; 38 classes |
| Cotton condition classification | Integrated; 7 classes |
| Automated backend tests | Implemented |
| Frontend validation and tests | Implemented |
| Docker configuration | Implemented |
| CI workflow | Configured |
| Independent regional ML validation | Pending |
| Public production deployment | Pending |

---

## 11. Development Roadmap

### Agricultural Intelligence

- [ ] Validate crop recommendation using real regional agricultural datasets.
- [ ] Improve yield prediction using field observations.
- [ ] Improve district-level yield forecasting beyond the historical baseline.
- [ ] Obtain and validate real field-level crop recommendation and yield datasets.
- [ ] Integrate verified Punjab soil-test interpretation and crop-specific fertilizer recommendations.
- [ ] Expand weather-driven agricultural intelligence.
- [ ] Add regional crop calendars and agricultural guidance.

### Machine Learning

- [ ] Independently validate PlantVillage and cotton models on Punjab field images.
- [ ] Expand cotton disease datasets and improve regional generalization.
- [ ] Improve class-level evaluation and uncertainty handling.
- [ ] Explore explainable machine-learning methods for agricultural predictions.

### Platform Development

- [ ] Expand farm analytics and reporting.
- [ ] Improve multilingual accessibility, including Urdu.
- [ ] Improve field-level historical insights.
- [ ] Complete comprehensive security and deployment reviews.
- [ ] Deploy a stable, publicly accessible demonstration.

---

## 12. Additional Documentation

Additional technical documentation is maintained in the `docs/` directory.

| Document | Description |
|---|---|
| `architecture.md` | System architecture |
| `deployment.md` | Deployment configuration and considerations |
| `ml-validation.md` | Machine-learning validation |
| `traceability.md` | Requirements and implementation traceability |

---

## 13. Contributing

Contributions, suggestions, and technical feedback are welcome.

For substantial changes:

1. Create a separate branch.
2. Keep changes focused and documented.
3. Add or update automated tests.
4. Verify backend and frontend checks.
5. Submit a pull request with a clear description.

---

## 14. Author

**Asad Yar**

Computer Science Graduate · Software Developer · AI & Machine Learning Enthusiast

- GitHub: [@ASAD1960](https://github.com/ASAD1960)
- LinkedIn: [Asad Yar](https://www.linkedin.com/in/asad-yar-692862339/)

---

## 15. License

No open-source license has been declared yet. All rights are reserved by the author unless a license is added to this repository.

---

<p align="center">
  <strong>TERRAVANT</strong><br>
  <em>Intelligence That Grows.</em><br><br>
  Built with purpose by Asad Yar.
</p>