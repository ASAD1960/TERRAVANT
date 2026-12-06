# TERRAVANT

### Intelligence That Grows.

**AI-Powered Agricultural Intelligence & Farm Management Platform**

---

## 1. Introduction

TERRAVANT is an AI-powered agricultural intelligence and farm management platform developed to support farmers and agricultural businesses through modern digital tools, machine-learning capabilities, and structured agricultural data management.

Designed with agricultural workflows relevant to Punjab, Pakistan, TERRAVANT brings farm operations, field-level information, soil records, crop intelligence, plant-health monitoring, weather information, and agricultural decision support into a unified platform.

The project combines a modern web application, a modular backend, persistent database storage, and integrated machine-learning models to create a foundation for more informed and organized agricultural management.

Rather than treating agricultural activities as isolated tasks, TERRAVANT aims to connect farm management, soil information, crop conditions, and predictive intelligence within a single digital environment.

### Key Focus Areas

- Smart Farm and Field Management
- Agricultural Data Management
- Machine Learning and Predictive Analytics
- Plant Disease Detection
- Soil Measurement and Fertilizer Guidance
- Weather-Aware Agricultural Intelligence
- Data-Driven Decision Support

---

## 2. Technology Stack

TERRAVANT uses a modular technology stack designed to support maintainability, machine-learning integration, structured data management, and future expansion.

### Frontend Development

| Technology | Purpose |
|---|---|
| React | Component-based user interface |
| TypeScript | Static typing and maintainable frontend code |
| Vite | Development server and production build |
| Tailwind CSS | Interface styling and responsive layouts |
| TanStack Query | Server-state and API data management |
| React Router | Application navigation |
| Recharts | Agricultural analytics and data visualization |
| Zod | Frontend data validation |
| Vitest | Frontend testing |

### Backend Development

| Technology | Purpose |
|---|---|
| Python | Primary backend programming language |
| FastAPI | REST API and application services |
| Pydantic | Request and response validation |
| SQLAlchemy | Database ORM and data access |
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
| TorchScript | Model inference deployment |

### External Integrations

| Technology | Purpose |
|---|---|
| Open-Meteo API | Weather information and integration |

### DevOps and Development Tools

| Technology | Purpose |
|---|---|
| Git | Version control |
| GitHub | Source-code hosting |
| GitHub Actions | Continuous integration |
| Docker | Application containerization |
| Docker Compose | Multi-service development and deployment |
| Node.js and npm | Frontend tooling and dependency management |

---

## 3. Core Features

### 3.1 Farm and Field Management

TERRAVANT provides a centralized environment for organizing agricultural operations.

Features include:

- Register and manage farms.
- Organize farms into individual fields.
- Maintain field-level information.
- Record soil tests and agricultural activities.
- Associate soil information with individual fields.
- Monitor farm information through a centralized dashboard.

### 3.2 Crop Recommendation

The crop recommendation module accepts agricultural and environmental parameters and generates crop predictions using a machine-learning classifier.

Features include:

- Agricultural input processing.
- Machine-learning-based crop classification.
- Structured prediction results.
- Model metadata and version tracking.

**Data limitation:** The currently integrated production artifact was trained using synthetic demonstration data. Its predictions have not been independently validated against real Punjab field observations and should not be treated as locally validated agronomic recommendations.

The training pipeline requires an explicitly supplied CSV dataset. Experimental candidates are saved separately from production artifacts to prevent accidental replacement of the deployed model.

### 3.3 Yield Prediction

The yield prediction module estimates potential crop yield using agricultural and environmental inputs.

Features include:

- Crop and environmental input processing.
- Machine-learning-based yield estimation.
- Prediction result presentation.
- Model metadata integration.

**Data limitation:** The currently integrated production artifact uses synthetic demonstration data. It has not been validated against independent regional field observations.

A separate experimental district-level forecasting study was conducted using historical Punjab crop statistics obtained through Data Darbar, sourced from Pakistan Bureau of Statistics data.

The experiment covered wheat, rice, maize, sugarcane, and cotton, using historical district-level yield observations. Its 2022?2024 evaluation produced:

| Metric | Experimental Random Forest | Last-observed-yield baseline |
|---|---:|---:|
| MAE (t/ha) | 1.9218 | 1.7191 |
| RMSE (t/ha) | 4.5204 | 3.9615 |
| R? | 0.9722 | 0.9786 |

The experimental model did not outperform the baseline and has not been integrated into production.

This dataset represents aggregated district-level statistics, not individual farm or field measurements. The experiment does not establish field-level predictive accuracy.

The yield training pipeline also requires an explicitly supplied CSV dataset and saves experimental candidates separately from production artifacts.

### 3.4 Plant Disease Detection

TERRAVANT integrates an image-classification model trained using the PlantVillage dataset.

Features include:

- Image-based plant disease classification.
- Support for 38 classes.
- MobileNetV3-Small architecture.
- PyTorch and TorchVision inference.
- TorchScript model deployment.
- Confidence reporting.
- Image validation and uncertainty handling.
- Model version and metadata tracking.

**Held-out test accuracy: approximately 99.71%.**

This result represents evaluation on the model's held-out dataset. It should not be interpreted as independently established field accuracy.

### 3.5 Cotton Disease Detection

A separate cotton-focused classification model extends the platform's plant-health capabilities.

Features include:

- Seven supported classification categories.
- MobileNetV3-Small architecture.
- PyTorch TorchScript inference.
- Confidence-based prediction reporting.
- Dedicated model registry integration.

**Held-out test accuracy: approximately 98.74%.**

The model has not yet undergone independent field validation across Punjab. Some supported categories also represent pest-related or abiotic leaf conditions rather than infectious diseases.

### 3.6 Soil Records and Fertilizer Guidance

TERRAVANT includes an evidence-aware soil measurement and fertilizer guidance workflow.

**Soil record management**

- Record nitrogen, phosphorus, and potassium measurements.
- Capture nutrient-specific measurement units.
- Record the laboratory method used for each nutrient.
- Store soil pH measurements.
- Record electrical conductivity (EC), its unit, and its test method.
- Store laboratory name, report reference, overall test method, and test date.
- Associate soil records with individual fields.

**Evidence-aware fertilizer guidance**

- Use manually supplied measurements or the latest saved soil record.
- Give manually entered values priority over saved values.
- Preserve the source of each nutrient measurement.
- Retain measurement units and laboratory methods.
- Identify missing measurement information.
- Record crop growth stages.
- Provide preliminary pH screening context.
- Include electrical conductivity information when available.
- Maintain a versioned recommendation ruleset.

**Scientific limitations and safeguards**

TERRAVANT does not automatically classify nitrogen, phosphorus, or potassium measurements as deficient or sufficient.

Nutrient interpretation requires verified measurement units, nutrient-specific laboratory methods, and applicable Punjab calibration.

The current engine does not prescribe fertilizer application rates or claim to diagnose nutrient deficiencies. It directs users toward verified soil-test-based, crop-specific recommendations, including guidance from the Soil Fertility Research Institute (SFRI), Punjab.

The system is designed to avoid presenting unsupported fertilizer thresholds or application rates as scientifically established recommendations.

### 3.7 Weather Integration

- Weather information through Open-Meteo.
- Weather-related context for agricultural decision support.
- A foundation for future weather-aware recommendations.

### 3.8 Notifications and Analytics

- Centralized notifications.
- Farm-related analytics and summaries.
- Administrative visibility into platform activity.

### 3.9 Authentication and Administration

- User registration and authentication.
- Role-based access control.
- Protected application routes and API endpoints.
- Administrative user and model-management interfaces.
- Audit logging and session-management functionality.

---

## 4. Machine-Learning Architecture

Machine-learning components are maintained separately from the primary application logic to support independent development, testing, and deployment.

### 4.1 Model Overview

| Model | Architecture / Method | Classes or Purpose | Current Status |
|---|---|---|---|
| Crop Recommendation | Scikit-learn | Crop classification | Integrated; synthetic-data artifact; validation pending |
| Yield Prediction | Scikit-learn | Yield estimation | Integrated; synthetic-data artifact; validation pending |
| District Yield Forecast Experiment | Random Forest | Punjab district-level historical yield forecasting | Experimental; not approved for production |
| Plant Disease Detection | MobileNetV3-Small | 38 classes | Integrated |
| Cotton Disease Detection | MobileNetV3-Small | 7 classes | Integrated |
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

### 4.3 Model Inference Pipeline

```mermaid
flowchart TD
    INPUT["User Input"]
    TYPE{"Prediction Type"}

    INPUT --> TYPE

    TYPE -->|"Crop / Yield"| TABULAR["Tabular Preprocessing"]
    TYPE -->|"Plant Image"| IMAGE["Image Validation and Preprocessing"]
    TYPE -->|"Cotton Image"| COTTON["Cotton Image Preprocessing"]

    TABULAR --> SKLEARN["Scikit-learn / Joblib Model"]
    IMAGE --> PV["PlantVillage TorchScript Model"]
    COTTON --> SAR["Cotton TorchScript Model"]

    SKLEARN --> RESULT["Prediction Result"]
    PV --> RESULT
    SAR --> RESULT

    RESULT --> RESPONSE["Structured API Response"]
    RESPONSE --> UI["Frontend Result Display"]
```

### 4.4 Responsible Model Use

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

## 5. System Architecture

TERRAVANT follows a modular client-server architecture.

The frontend communicates with the FastAPI backend, which coordinates authentication, business logic, machine-learning inference, external integrations, and persistent storage.

### 5.1 High-Level Architecture

```mermaid
flowchart TB
    USER(["Farmer / Business / Advisor / Admin"])

    subgraph FRONTEND["Presentation Layer"]
        WEB["React + TypeScript + Vite"]
        UI["Dashboard and User Workspaces"]
        WEB --> UI
    end

    subgraph BACKEND["Application Layer — FastAPI"]
        API["REST API /api/v1"]
        AUTH["Authentication and RBAC"]
        VALIDATION["Pydantic Validation"]
        SERVICES["Business Services"]

        API --> AUTH
        API --> VALIDATION
        API --> SERVICES
    end

    subgraph INTELLIGENCE["Agricultural Intelligence"]
        CROP["Crop Recommendation"]
        YIELD["Yield Prediction"]
        DISEASE["Plant Disease Detection"]
        COTTON["Cotton Disease Detection"]
        FERT["Soil and Fertilizer Guidance"]
        WEATHER["Weather Integration"]
    end

    subgraph DATA["Persistence Layer"]
        DB[("PostgreSQL")]
        FILES[("Model Artifacts and Upload Storage")]
    end

    OPENMETEO["Open-Meteo API"]

    USER --> FRONTEND
    FRONTEND <-->|"HTTPS / REST / JSON"| API

    SERVICES --> CROP
    SERVICES --> YIELD
    SERVICES --> DISEASE
    SERVICES --> COTTON
    SERVICES --> FERT
    SERVICES --> WEATHER

    SERVICES <--> DB
    DISEASE --> FILES
    COTTON --> FILES
    WEATHER <-->|"Weather Data"| OPENMETEO
```

### 5.2 Prediction Request Flow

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
    ML-->>Service: Prediction result

    Service->>DB: Store prediction record
    DB-->>Service: Persistence result

    Service-->>API: Structured response
    API-->>UI: JSON response
    UI-->>User: Display results
```

*The sequence illustrates the general prediction workflow. Exact persistence behavior depends on the individual prediction endpoint.*

### 5.3 Deployment Architecture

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
    BACK --> HEALTH["/health"]
```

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
│   │   └── cotton_sar_disease/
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

*This is a simplified structural overview. Actual repository contents may include additional modules and development resources.*

---

## 7. Getting Started

### 7.1 Prerequisites

Install:

- Git
- Docker Desktop with Docker Compose
- Node.js 22 or compatible version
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

The backend Docker configuration should enable the optional deep-learning dependencies when both disease models are required. Check the Compose configuration and its `WITH_DL` setting before deployment.

Docker Compose starts the configured database, backend, and frontend services.

### 7.5 Access the Application

| Service | Address |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8000 |
| API Documentation | http://localhost:8000/docs |
| Health Check | http://localhost:8000/health |

The backend startup process is configured to apply database migrations before launching the API.

### 7.6 Administrator Setup

For a new deployment, use the administrator creation script included in the project.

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

### 9.4 Latest Verified Development Checks

| Check | Latest Result |
|---|---|
| Backend test suite | 113 passed |
| Frontend TypeScript typecheck | Passed |
| Frontend production build | Passed |
| Database migration | `0004 (head)` |
| Nutrient measurement metadata | Implemented |
| Electrical conductivity support | Implemented |
| Evidence-aware fertilizer guidance | Implemented |

The latest backend test run reported one non-blocking PyTorch TorchScript deprecation warning.

The frontend production build also reported non-blocking Zod/Rollup annotation warnings.

These results describe the tested development state, not a guarantee of production readiness.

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
| Nutrient-specific measurement metadata | Implemented |
| Electrical conductivity recording | Implemented |
| Evidence-aware fertilizer guidance | Implemented |
| Notifications | Implemented |
| Weather integration | Implemented |
| Crop recommendation | Integrated; synthetic demonstration model; CSV-only experimental training |
| Yield prediction | Integrated; synthetic demonstration model; CSV-only experimental training |
| Plant disease detection | Integrated; 38 classes |
| Cotton disease detection | Integrated; 7 classes |
| Automated backend tests | Implemented |
| Frontend validation and tests | Implemented |
| Docker configuration | Implemented |
| CI workflow | Configured |
| Independent regional ML validation | Pending |
| Public production deployment | Pending |

---

## 12. Roadmap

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
  <strong>TERRAVANT</strong><br>
  Intelligence That Grows.<br><br>
  Built with purpose by Asad Yar.
</p>