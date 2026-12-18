# TERRAVANT
### Intelligence That Grows.

**AI-Powered Agricultural Intelligence & Farm Management Platform**

<p align="center">
  <strong>Bringing farm operations, agricultural data, and machine-learning intelligence together.</strong>
</p>

<p align="center">
  <a href="https://terravant.vercel.app">Live Platform</a> ·
  <a href="https://github.com/ASAD1960/TERRAVANT">GitHub Repository</a> ·
  <a href="https://terravant-api.vercel.app/docs">API Documentation</a>
</p>

---

## The Platform

TERRAVANT is an agricultural intelligence and farm-management platform designed around the needs of farmers and agricultural businesses, with an initial focus on Punjab, Pakistan.

It connects farm management, field-level information, weather intelligence, plant-health classification, crop and yield prediction, soil records, and fertilizer guidance through one integrated workspace.

Rather than treating agricultural AI as an isolated prediction tool, TERRAVANT brings operational data and analytical capabilities into a unified platform.

<p align="center">
  <img src="docs/images/terravant-dashboard.png" alt="TERRAVANT application dashboard" width="100%">
</p>

<p align="center">
  <em>Application dashboard — replace this placeholder with an actual product screenshot.</em>
</p>

## Explore the Platform

| Module | What it does |
|---|---|
| **Farm Management** | Organizes farms, fields, soil records, and agricultural activities. |
| **Crop Intelligence** | Provides machine-learning-based crop classification. |
| **Plant Health** | Classifies plant images across 38 PlantVillage categories. |
| **Cotton Intelligence** | Identifies seven cotton leaf-condition categories. |
| **Yield Intelligence** | Estimates potential yield using agricultural inputs. |
| **Soil Intelligence** | Records soil measurements and provides evidence-aware guidance. |
| **Weather Intelligence** | Integrates weather information into agricultural workflows. |
| **Analytics** | Presents farm information, prediction activity, and operational summaries. |

---

## Visual Product Tour

The platform is organized around agricultural workflows rather than disconnected AI demonstrations.

### 01 — Farm Management

Organize farms and individual fields in a centralized workspace.

- Register and manage farms.
- Maintain field-level information.
- Record soil tests and agricultural activities.
- Associate soil information with individual fields.
- Review farm information through a centralized dashboard.

<p align="center">
  <img src="docs/images/farm-management.png" alt="Farm and field management interface" width="100%">
</p>

### 02 — Plant Disease Intelligence

Analyze plant images using an image-classification model trained on the PlantVillage dataset.

- 38 supported classification classes.
- MobileNetV3-Small model architecture.
- Image validation and preprocessing.
- Confidence-based prediction reporting.
- Model metadata and version tracking.

**Reported held-out test accuracy: 99.71%.**

This is a dataset evaluation result, not independently established field accuracy.

<p align="center">
  <img src="docs/images/plant-disease.png" alt="Plant disease classification interface" width="100%">
</p>

### 03 — Cotton Condition Intelligence

A dedicated image-classification workflow for cotton leaf conditions.

- Seven classification categories.
- MobileNetV3-Small architecture.
- Confidence-based predictions.
- Dedicated model integration.

**Reported held-out test accuracy: 98.74%.**

The supported categories include disease, pest-related, and abiotic leaf conditions. Independent validation across Punjab farms remains necessary.

<p align="center">
  <img src="docs/images/cotton-intelligence.png" alt="Cotton condition classification interface" width="100%">
</p>

### 04 — Crop and Yield Intelligence

TERRAVANT integrates tabular machine-learning workflows for crop classification and yield estimation.

**Crop Recommendation**
- Processes agricultural and environmental parameters.
- Generates crop classifications.
- Uses a Scikit-learn model.

**Yield Prediction**
- Processes agricultural inputs.
- Estimates potential crop yield.
- Uses a separate Scikit-learn model.

**Important model limitation:** The integrated crop and yield artifacts were trained using synthetic demonstration data. They have not been independently validated against real Punjab field observations. Their outputs should not be interpreted as validated agronomic recommendations.

<p align="center">
  <img src="docs/images/crop-yield-intelligence.png" alt="Crop and yield intelligence interface" width="100%">
</p>

### 05 — Soil Intelligence and Fertilizer Guidance

A structured workflow for recording soil measurements and presenting preliminary, evidence-aware guidance.

**Supported measurements**
- Nitrogen, phosphorus, and potassium.
- Soil pH.
- Electrical conductivity (EC).
- Measurement units and laboratory methods.
- Laboratory references and test dates.
- Crop growth stages.

**Scientific safeguards**

TERRAVANT does not automatically classify NPK measurements as deficient or sufficient. Interpretation requires verified measurement units, nutrient-specific laboratory methods, and applicable regional calibration.

The current guidance engine does not prescribe fertilizer application rates or claim to diagnose nutrient deficiencies. It directs users toward verified soil-test-based recommendations, including guidance from Punjab's Soil Fertility Research Institute (SFRI).

<p align="center">
  <img src="docs/images/soil-intelligence.png" alt="Soil records and fertilizer guidance interface" width="100%">
</p>

### 06 — Weather and Analytics

Weather information is retrieved through the Open-Meteo API and incorporated into agricultural workflows.

The analytics workspace provides operational summaries and prediction activity.

<p align="center">
  <img src="docs/images/weather-analytics.png" alt="Weather and analytics interface" width="100%">
</p>

---

## System Architecture

TERRAVANT uses a modular client-server architecture. The frontend communicates with a FastAPI backend, which coordinates application services, authorization, persistence, external integrations, and model inference.

### High-Level Architecture

```mermaid
flowchart TB
    USER(["Farmer / Business / Advisor / Admin"])

    subgraph FRONTEND["Presentation Layer"]
        WEB["React + TypeScript + Vite"]
        UI["Dashboard and Agricultural Workspaces"]
        WEB --> UI
    end

    subgraph BACKEND["Application Layer"]
        API["FastAPI REST API"]
        AUTH["Authentication and RBAC"]
        SERVICES["Application Services"]
        API --> AUTH
        API --> SERVICES
    end

    subgraph INTELLIGENCE["Agricultural Intelligence"]
        FARM["Farm Management"]
        CROP["Crop Recommendation"]
        YIELD["Yield Prediction"]
        DISEASE["Plant Health Classification"]
        COTTON["Cotton Classification"]
        SOIL["Soil and Fertilizer Guidance"]
        WEATHER["Weather Integration"]
    end

    subgraph DATA["Data and Model Layer"]
        DB[("PostgreSQL")]
        ML[("ML Artifacts")]
    end

    METEO["Open-Meteo API"]

    USER --> WEB
    UI <-->|HTTPS / REST / JSON| API
    SERVICES --> FARM
    SERVICES --> CROP
    SERVICES --> YIELD
    SERVICES --> DISEASE
    SERVICES --> COTTON
    SERVICES --> SOIL
    SERVICES --> WEATHER
    SERVICES <--> DB
    CROP --> ML
    YIELD --> ML
    DISEASE --> ML
    COTTON --> ML
    WEATHER <--> METEO
```

### Prediction Lifecycle

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as React Frontend
    participant API as FastAPI Backend
    participant Auth as Security Layer
    participant Service as Application Service
    participant Model as ML Runtime
    participant DB as PostgreSQL

    User->>UI: Submit prediction
    UI->>API: HTTP request
    API->>Auth: Authenticate and authorize
    Auth-->>API: Access decision
    API->>Service: Validate and process input
    Service->>Model: Run inference when applicable
    Model-->>Service: Prediction output
    Service->>DB: Persist applicable result
    DB-->>Service: Persistence result
    Service-->>API: Structured response
    API-->>UI: JSON response
    UI-->>User: Display result
```

*The diagrams represent logical platform workflows. Individual endpoints may differ in persistence and inference behavior.*

---

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| API | Python, FastAPI, Pydantic |
| Database | PostgreSQL, SQLAlchemy |
| Migrations | Alembic |
| Authentication | JWT, session management, RBAC |
| Tabular ML | Scikit-learn, Joblib |
| Deep Learning | PyTorch, TorchVision, MobileNetV3-Small |
| Inference | ONNX Runtime for supported exported models |
| Weather | Open-Meteo API |
| Testing | Pytest, Vitest, Ruff, TypeScript |
| Deployment | Vercel, Docker, GitHub Actions |

---

## Machine Learning and Evaluation

TERRAVANT separates model development and evaluation from application-level business logic.

### Model Overview

| Model | Architecture | Classes | Status |
|---|---|---:|---|
| Crop Recommendation | Scikit-learn | Crop classification | Integrated; synthetic-data artifact |
| Yield Prediction | Scikit-learn | Yield estimation | Integrated; synthetic-data artifact |
| Plant Disease | MobileNetV3-Small | 38 | Integrated |
| Cotton Condition | MobileNetV3-Small | 7 | Integrated |
| District Yield Experiment | Random Forest | 5 crops | Experimental |
| Fertilizer Guidance | Evidence-aware rules | Soil measurements | Integrated |

### Held-Out Model Evaluation

| Metric | PlantVillage | Cotton |
|---|---:|---:|
| Test accuracy | 99.71% | 98.74% |
| Architecture | MobileNetV3-Small | MobileNetV3-Small |
| Classification classes | 38 | 7 |

These results describe held-out dataset evaluations. They are not guarantees of real-world performance.

### District-Level Yield Forecasting Experiment

A separate experiment used historical Punjab crop statistics sourced through Data Darbar from Pakistan Bureau of Statistics data.

The study covered wheat, rice, maize, sugarcane, and cotton.

| Metric | Random Forest | Baseline |
|---|---:|---:|
| MAE (t/ha) | 1.9218 | 1.7191 |
| RMSE (t/ha) | 4.5204 | 3.9615 |
| R² | 0.9722 | 0.9786 |

The experimental Random Forest did not outperform the last-observed-yield baseline. It remains outside production.

### Responsible AI

Further validation is necessary before using model outputs for operational agricultural decisions.

- Independent regional dataset validation.
- Field-image evaluation across different conditions.
- Class-level precision, recall, and F1 analysis.
- Uncertainty and misclassification assessment.
- Agricultural and plant pathology expert review.
- Ongoing model-performance monitoring.

---

## Security and Access Control

TERRAVANT includes:

- Password-based authentication.
- JWT access and refresh-token handling.
- Server-side session management.
- Role-based access control.
- Protected frontend routes and backend endpoints.
- Request and response validation.
- Resource-ownership checks.
- Session revocation and refresh-token lifecycle controls.
- Rate limiting and audit logging.
- Environment-based configuration.

Automated testing does not replace an independent security audit or penetration test.

---

## Getting Started

### Prerequisites

- Git
- Docker Desktop with Docker Compose
- Node.js (supported project version)
- Python 3.12 for local backend development

### 1. Clone the repository

```bash
git clone https://github.com/ASAD1960/TERRAVANT.git
cd TERRAVANT
```

### 2. Configure environment variables

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux/macOS:

```bash
cp .env.example .env
```

Configure the required database connection, a strong unique `SECRET_KEY`, and the appropriate frontend origins.

Never commit environment files, passwords, API credentials, or production secrets.

### 3. Start with Docker Compose

```bash
docker compose up --build
```

Check the Compose configuration and its `WITH_DL` setting when disease-classification dependencies are required.

### 4. Access the application

| Service | Local address |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:8000 |
| API documentation | http://localhost:8000/docs |
| Health check | http://localhost:8000/health |

Follow the repository's administrator-creation instructions when initializing a new deployment.

---

## Local Development

### Backend

```powershell
cd backend

py -3.12 -m venv .venv

.\.venv\Scripts\Activate.ps1

python -m pip install -r requirements-dev.txt

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Install optional deep-learning dependencies when required:

```powershell
python -m pip install -r requirements-dl.txt --extra-index-url https://download.pytorch.org/whl/cpu
```

### Frontend

Open another terminal:

```powershell
cd frontend

npm ci

npm run dev
```

### Testing

Backend:

```powershell
cd backend
python -m pytest -q
ruff check app tests
```

Frontend:

```powershell
cd frontend
npm run typecheck
npm test
npm run build
```

---

## Repository Structure

```text
TERRAVANT/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   ├── alembic/
│   ├── app/
│   │   ├── api/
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
│   └── Dockerfile
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── types/
│       └── utils/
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
│   └── images/
├── scripts/
├── tests/
│
├── docker-compose.yml
├── .dockerignore
├── .env.example
└── README.md
```

---

## Development Status

| Component | Status |
|---|---|
| Frontend application | Implemented |
| Backend REST API | Implemented |
| Authentication and RBAC | Implemented |
| Farm and field management | Implemented |
| Soil records and activities | Implemented |
| Fertilizer guidance | Implemented |
| Weather integration | Implemented |
| Notifications and analytics | Implemented |
| Crop recommendation | Integrated; validation pending |
| Yield prediction | Integrated; validation pending |
| Plant disease classification | Integrated |
| Cotton classification | Integrated |
| Automated testing | Configured |
| Docker | Configured |
| GitHub Actions CI | Passing |
| Independent regional ML validation | Pending |

**Live platform:** https://terravant.vercel.app

---

## Roadmap

### Agricultural Intelligence
- [ ] Validate crop recommendation with real regional datasets.
- [ ] Improve yield prediction using field observations.
- [ ] Improve district-level forecasting beyond the historical baseline.
- [ ] Integrate verified Punjab soil-test interpretation.
- [ ] Expand weather-aware agricultural intelligence.
- [ ] Add regional crop calendars and agricultural guidance.

### Machine Learning
- [ ] Validate disease models using independently collected Punjab field images.
- [ ] Improve regional generalization.
- [ ] Expand class-level evaluation.
- [ ] Improve uncertainty handling.
- [ ] Explore explainable AI for agricultural predictions.

### Platform
- [ ] Expand farm analytics and reporting.
- [ ] Improve Urdu and multilingual accessibility.
- [ ] Improve historical field-level insights.
- [ ] Complete comprehensive security and deployment reviews.

---

## Documentation

| Document | Description |
|---|---|
| `docs/architecture.md` | Technical architecture |
| `docs/deployment.md` | Deployment configuration |
| `docs/ml-validation.md` | Machine-learning validation |
| `docs/traceability.md` | Requirements and implementation traceability |

---

## Author

**Asad Yar**

Computer Science Graduate · Software Developer · AI & Machine Learning Enthusiast

- GitHub: [@ASAD1960](https://github.com/ASAD1960)
- LinkedIn: [Asad Yar](https://www.linkedin.com/in/asad-yar-692862339/)

---

## License

No open-source license has been declared. All rights are reserved by the author unless a license is added to this repository.

---

<p align="center">
  <strong>TERRAVANT</strong><br>
  <em>Intelligence That Grows.</em><br><br>
  Built with purpose by Asad Yar.
</p>