# TERRAVANT

### Intelligence That Grows

TERRAVANT is an AI-powered agricultural intelligence platform designed to support farmers and agricultural stakeholders with data-driven insights. It combines machine learning, agricultural analytics, weather intelligence, and farm management in one integrated platform.

<p align="center">
  <a href="https://terravant.vercel.app">
    <strong>🌱 Explore Live Application ↗</strong>
  </a>
</p>

## Key Features

- **Crop Recommendation** — Intelligent crop selection based on agricultural conditions.
- **Plant Disease Detection** — AI-powered identification across 38 disease classes.
- **Cotton Disease Detection** — Specialized detection across 7 cotton disease classes.
- **Yield Prediction** — Machine learning-based agricultural yield forecasting.
- **Fertilizer Guidance** — Data-driven fertilizer recommendations.
- **Farm Management** — Centralized farm and field management.
- **Weather Intelligence** — Weather forecasts and field-level insights.
- **Analytics & Administration** — Activity monitoring and platform management.

## Technology Stack

TERRAVANT combines modern frontend engineering, modular backend services, machine learning, and cloud deployment technologies.

| Layer | Technologies | Purpose |
|---|---|---|
| **Frontend** | React 18, TypeScript | Responsive, component-based interface |
| **Build & Tooling** | Vite | Development and production builds |
| **Routing** | React Router | Application navigation |
| **Server State** | TanStack Query | API data fetching and caching |
| **Visualization** | Recharts | Charts and analytics |
| **UI Icons** | Lucide | Interface iconography |
| **Backend** | Python, FastAPI | REST APIs and application services |
| **Database** | PostgreSQL | Relational data persistence |
| **Machine Learning** | Scikit-learn | Agricultural prediction models |
| **Deep Learning** | PyTorch | Image classification models |
| **Model Runtime** | ONNX Runtime, Joblib, TorchScript | Model serialization and inference |
| **Weather Integration** | Open-Meteo API | Weather forecasts and field-level data |
| **Version Control** | Git, GitHub | Source control and collaboration |
| **Deployment** | Vercel | Frontend hosting and deployment |

### Architecture Highlights

- **Modern frontend:** React and TypeScript with reusable components.
- **API-driven backend:** FastAPI with modular application services.
- **Machine learning:** Dedicated models for crop recommendation, disease detection, and yield prediction.
- **Data persistence:** PostgreSQL-backed application data management.
- **External integration:** Open-Meteo weather data.
- **Production deployment:** GitHub source control and Vercel hosting.
## Application Screenshots

### 1. Login

The authentication interface provides users with a clean entry point to the TERRAVANT platform.

![TERRAVANT Login](Screenshots/Login%20in.png)

### 2. Create Account

The registration interface allows new users to create an account and access the platform.

![TERRAVANT Create Account](Screenshots/Create%20Account.png)

### 3. Home Dashboard

The main dashboard brings together weather information, prediction activity, and essential agricultural insights.

![TERRAVANT Home Dashboard](Screenshots/Home%20Screen.png)

### 4. Cotton Disease Detection

The cotton disease workspace provides AI-powered analysis to identify cotton-related diseases.

![Cotton Disease Detection](Screenshots/Cotton%20Diease%20Detection.png)

### 5. Plant Health Detection

The plant health workspace analyzes uploaded plant images to identify potential diseases using the 38-class classification model.

![Plant Health Detection](Screenshots/Plant%20Health%20Detection.png)

### 6. Crop Recommendation

The crop recommendation workspace evaluates agricultural input data to generate suitable crop recommendations.

![Crop Recommendation](Screenshots/Crop%20Recmendtion.png)

### 7. Fertilizer Guidance

The fertilizer workspace provides recommendations to support informed fertilizer selection and agricultural planning.

![Fertilizer Guidance](Screenshots/Fertilizer%20Guidance.png)

### 8. Yield Prediction

The yield prediction workspace uses machine learning to estimate agricultural production based on submitted field information.

![Yield Prediction](Screenshots/Yield%20Preiduction.png)

### 9. Farm and Field Management

The farm management workspace provides tools to organize farms, manage fields, and maintain agricultural records.

![Farm and Field Management](Screenshots/Farm%20%26%20Feild.png)

### 10. Weather Intelligence

The weather workspace presents weather conditions and forecast information to support field-level decisions.

![Weather Intelligence](Screenshots/Weather%20Inteligance.png)

### 11. Notifications

The notification interface helps users stay informed about platform updates and relevant activities.

![Notifications](Screenshots/Notifiction.png)

### 12. Administration Dashboard

The administration dashboard provides administrative visibility and management capabilities across the platform.

![Administration Dashboard](Screenshots/Admin%20Dashboard.png)

## Platform Features

### Intelligent Crop Recommendation

- Machine learning-based crop recommendation.
- Agricultural input processing.
- Data-driven crop selection.
- Results presented through an accessible interface.

### AI Plant Disease Detection

- Image-based plant disease classification.
- 38-class PlantVillage model.
- Image upload and prediction workflow.
- Classification results presented to the user.

### Cotton Disease Intelligence

- Specialized cotton disease classification.
- Seven-class detection model.
- MobileNetV3-Small architecture.
- Dedicated cotton disease analysis workspace.

### Agricultural Yield Prediction

- Machine learning-based yield estimation.
- Agricultural input processing.
- Prediction results for agricultural planning.

### Fertilizer Guidance

- Fertilizer recommendation workflow.
- Crop and agricultural input processing.
- Structured recommendation results.

### Farm and Field Management

- Farm and field organization.
- Field-specific information.
- Centralized agricultural records.
- Integration with field-level weather information.

### Weather Intelligence

- Open-Meteo weather integration.
- Weather forecasts.
- Field-specific weather information.
- Weather conditions presented through dedicated visual components.

### Dashboard and Analytics

- Centralized dashboard.
- Prediction activity monitoring.
- Activity filtering across different time periods.
- Agricultural information visualization.

### Notifications and Administration

- User notification interface.
- Administrative dashboard.
- Role-based platform access.
- Centralized administration capabilities.

## System Architecture

TERRAVANT follows a modular architecture that separates the frontend, backend services, machine learning components, database, and external integrations.

```mermaid
flowchart TD
    U["Farmers and Administrators"]

    subgraph FRONTEND["Frontend — React and TypeScript"]
        UI["Application Interface"]
        AUTH["Authentication"]
        DASH["Dashboard and Workspaces"]
    end

    subgraph BACKEND["Backend — FastAPI"]
        API["REST API"]
        SERVICES["Application Services"]
        VALIDATION["Data Validation"]
    end

    subgraph ML["Machine Learning Layer"]
        CROP["Crop Recommendation"]
        PLANT["Plant Disease Detection"]
        COTTON["Cotton Disease Detection"]
        YIELD["Yield Prediction"]
        FERT["Fertilizer Recommendation"]
    end

    DB[("PostgreSQL Database")]
    WEATHER["Open-Meteo Weather API"]

    U --> UI
    UI --> AUTH
    UI --> DASH
    AUTH --> API
    DASH --> API
    API --> VALIDATION
    VALIDATION --> SERVICES

    SERVICES --> CROP
    SERVICES --> PLANT
    SERVICES --> COTTON
    SERVICES --> YIELD
    SERVICES --> FERT

    SERVICES <--> DB
    SERVICES <--> WEATHER

    CROP --> SERVICES
    PLANT --> SERVICES
    COTTON --> SERVICES
    YIELD --> SERVICES
    FERT --> SERVICES

    SERVICES --> API
    API --> UI
```

## Project Data Flow

The following diagram illustrates how user input moves through the application and how results are processed and returned.

```mermaid
flowchart TD
    A["User Input"] --> B["React Frontend"]
    B --> C["FastAPI Backend"]
    C --> D["Input Validation"]
    D --> E{"Select Service"}

    E --> F["Machine Learning Model"]
    E --> G["Weather Integration"]
    E --> H["Database Operations"]

    F --> I["Prediction Results"]
    G --> J["Weather Data"]
    H --> K["Stored or Retrieved Data"]

    I --> L["API Response"]
    J --> L
    K --> L

    L --> M["Frontend Visualization"]
    M --> N["Agricultural Insights"]
```

## Project Achievements

TERRAVANT brings multiple agricultural intelligence capabilities together in one integrated platform. It combines a modern React and TypeScript frontend, a FastAPI backend, PostgreSQL data management, machine learning models for agricultural predictions, specialized cotton disease analysis, and external weather integration. The result is a unified platform designed to make agricultural information more accessible and support data-driven decision-making.

## Project Structure

```text
TERRAVANT/
│
├── .github/
│   └── workflows/
│
├── api/
│
├── backend/
│   ├── alembic/
│   │   └── versions/
│   ├── api/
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
│   │   └── utils/
│   ├── storage/
│   │   └── uploads/
│   ├── tests/
│   └── requirements.txt
│
├── datasets/
│   ├── external/
│   ├── processed/
│   └── raw/
│
├── docs/
│   ├── api/
│   ├── diagrams/
│   ├── sdd/
│   ├── srs/
│   └── thesis/
│
├── frontend/
│   ├── public/
│   │   └── images/
│   │       ├── Brand Identity/
│   │       ├── Field weather icon/
│   │       ├── Fun BG/
│   │       └── ICON/
│   ├── src/
│   │   ├── components/
│   │   │   ├── charts/
│   │   │   └── common/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── auth/
│   │   │   └── farmer/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── test/
│   │   ├── types/
│   │   └── utils/
│   └── package.json
│
├── infrastructure/
│   ├── deployment/
│   ├── docker/
│   └── monitoring/
│
├── ml/
│   ├── artifacts/
│   │   ├── cotton_sar_disease/
│   │   ├── crop_recommendation/
│   │   ├── disease_detection/
│   │   ├── leaf_screening/
│   │   └── yield_prediction/
│   ├── crop_recommendation/
│   ├── disease_detection/
│   ├── fertilizer_recommendation/
│   ├── multi_crop_disease/
│   ├── shared/
│   ├── yield_prediction/
│   ├── experiments/
│   └── external_validation/
│
├── Screenshots/
├── scripts/
├── test_images/
├── tests/
├── .gitignore
├── .vercelignore
└── README.md
```

## Getting Started

### Prerequisites

Make sure the following tools are installed:

- Python 3.12 or later
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/ASAD1960/TERRAVANT.git
cd TERRAVANT
```

### 2. Configure the Backend

```bash
cd backend

python -m venv .venv
```

Activate the virtual environment.

**Windows PowerShell**

```powershell
.\.venv\Scripts\Activate.ps1
```

**Linux / macOS**

```bash
source .venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Configure the required environment variables and PostgreSQL connection, then start the backend:

```bash
uvicorn app.main:app --reload --port 8000
```

### 3. Configure the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend development server will start using Vite.

## Project Information

| Detail | Information |
|---|---|
| Project | TERRAVANT |
| Tagline | Intelligence That Grows |
| Category | AI-Powered Agricultural Intelligence |
| Developer | Asad Yar |
| Frontend | React and TypeScript |
| Backend | Python and FastAPI |
| Repository | [ASAD1960/TERRAVANT](https://github.com/ASAD1960/TERRAVANT) |
| Developer Profile | [ASAD1960](https://github.com/ASAD1960) |