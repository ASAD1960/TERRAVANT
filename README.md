# TERRAVANT
### Intelligence That Grows

TERRAVANT is an AI-powered agricultural intelligence platform designed to support farmers and agricultural stakeholders with data-driven insights. It brings crop recommendations, disease detection, yield prediction, fertilizer guidance, farm management, and weather intelligence together in one integrated application.

## Key Features

- **Crop Recommendation:** Intelligent crop selection using agricultural data.
- **Plant Disease Detection:** AI-powered identification across 38 plant disease and healthy classes.
- **Cotton Disease Detection:** Specialized deep learning analysis for seven cotton disease classes.
- **Yield Prediction:** Machine learning-based agricultural yield estimation.
- **Fertilizer Guidance:** Data-driven fertilizer and nutrient recommendations.
- **Farm Management:** Centralized farm and field organization.
- **Weather Intelligence:** Integrated weather forecasts and field-specific insights.
- **Analytics and Administration:** Prediction monitoring, notifications, and administrative management.

## Technology Stack

TERRAVANT combines modern web technologies, backend services, machine learning frameworks, and external data integrations.

| Category | Technology | Purpose |
|---|---|---|
| Frontend | React 18 | Interactive user interface |
| Language | TypeScript | Type-safe frontend development |
| Build Tool | Vite | Development and production builds |
| Routing | React Router | Application navigation |
| Data Management | TanStack Query | API data fetching and synchronization |
| Visualization | Recharts | Charts and analytical visualizations |
| Icons | Lucide | Interface iconography |
| Backend | Python | Backend and ML integration |
| API Framework | FastAPI | REST API and application services |
| Database | PostgreSQL | Persistent application data |
| Machine Learning | Scikit-learn | Traditional machine learning |
| Deep Learning | PyTorch | Neural network development and inference |
| Model Format | ONNX | Model interoperability and inference |
| Weather API | Open-Meteo | Weather forecasts and meteorological data |
| Version Control | Git and GitHub | Source control and collaboration |
| Deployment | Vercel | Application hosting and deployment |

## Platform Screenshots

Explore the TERRAVANT interface and its major application workspaces.

### 1. Login

The login interface provides secure account access to the TERRAVANT platform.

![TERRAVANT Login](Screenshots/Login%20in.png)

### 2. Create Account

A registration interface that allows new users to create their TERRAVANT accounts.

![TERRAVANT Create Account](Screenshots/Create%20Account.png)

### 3. Home Dashboard

The central dashboard provides an overview of agricultural intelligence, weather information, and prediction activity.

![TERRAVANT Dashboard](Screenshots/Home%20Screen.png)

### 4. Cotton Disease Detection

A specialized workspace for analyzing cotton crop images and identifying disease categories through deep learning.

![Cotton Disease Detection](Screenshots/Cotton%20Diease%20Detection.png)

### 5. Plant Health Detection

An AI-powered image analysis interface for identifying plant diseases and healthy plant conditions.

![Plant Health Detection](Screenshots/Plant%20Health%20Detection.png)

### 6. Crop Recommendation

An intelligent workspace that helps users explore suitable crop recommendations using agricultural input data.

![Crop Recommendation](Screenshots/Crop%20Recmendtion.png)

### 7. Fertilizer Guidance

A dedicated interface for accessing fertilizer recommendations and nutrient-related agricultural guidance.

![Fertilizer Guidance](Screenshots/Fertilizer%20Guidance.png)

### 8. Yield Prediction

A machine learning workspace for estimating agricultural yield and presenting prediction results.

![Yield Prediction](Screenshots/Yield%20Preiduction.png)

### 9. Farm and Field Management

A centralized interface for organizing farms, managing fields, and accessing field-related information.

![Farm and Field Management](Screenshots/Farm%20%26%20Feild.png)

### 10. Weather Intelligence

An integrated weather workspace that presents forecast information to support agricultural planning.

![Weather Intelligence](Screenshots/Weather%20Inteligance.png)

### 11. Notifications

A dedicated notification workspace for keeping users informed about relevant platform activities and updates.

![Notifications](Screenshots/Notifiction.png)

### 12. Administration Dashboard

The administration workspace provides platform-level management and monitoring capabilities.

![Admin Dashboard](Screenshots/Admin%20Dashboard.png)

## Detailed Platform Features

### 1. Intelligent Crop Recommendation

TERRAVANT provides a machine learning-based crop recommendation workflow to support agricultural planning.

- Processes agricultural input parameters.
- Uses trained machine learning models to generate recommendations.
- Presents suitable crop suggestions through a structured interface.
- Helps users make informed crop-selection decisions.

### 2. AI Plant Disease Detection

The Plant Health workspace uses a deep learning model based on the PlantVillage dataset.

- Supports 38 plant disease and healthy-plant classes.
- Accepts plant images for analysis.
- Processes images through the trained classification model.
- Presents predicted disease categories and confidence information.
- Provides a dedicated interface for plant health assessment.

### 3. Cotton Disease Intelligence

The cotton disease workspace provides specialized AI-based analysis for cotton crop health.

- Uses a MobileNetV3-Small deep learning architecture.
- Supports seven cotton disease classes.
- Processes uploaded cotton crop images.
- Generates model-based disease predictions.
- Provides a dedicated workflow for cotton disease analysis.

### 4. Agricultural Yield Prediction

The yield prediction module applies machine learning to agricultural data to estimate crop production.

- Accepts relevant agricultural input parameters.
- Processes inputs through the trained prediction model.
- Generates estimated yield results.
- Presents prediction information in a structured format.
- Supports agricultural production planning.

### 5. Fertilizer Guidance

The fertilizer guidance module helps users explore nutrient-related recommendations.

- Provides fertilizer recommendation workflows.
- Organizes nutrient information for easier interpretation.
- Presents guidance through a dedicated interface.
- Supports more informed fertilizer planning.

### 6. Farm and Field Management

The farm management workspace centralizes agricultural property and field information.

- Organizes farm records.
- Supports field creation and management.
- Provides access to field-specific information.
- Connects field information with relevant agricultural services.
- Supports a structured farm management workflow.

### 7. Weather Intelligence

TERRAVANT integrates Open-Meteo weather data into its agricultural workflow.

- Provides weather forecast information.
- Supports field-specific weather queries.
- Presents temperature, humidity, wind, and precipitation information.
- Integrates weather insights into the platform dashboard.
- Helps users consider weather conditions during agricultural planning.

### 8. Dashboard and Analytics

The dashboard brings important platform information into a centralized workspace.

- Displays weather information.
- Presents prediction activity.
- Organizes agricultural intelligence services.
- Provides activity monitoring across prediction categories.
- Offers a unified starting point for platform navigation.

### 9. Notifications and Administration

The platform includes account and administration workflows.

- User registration and authentication.
- Role-based application access.
- Notification management.
- Dedicated administration workspace.
- Centralized access to platform management features.

## System Architecture

TERRAVANT uses a modular architecture that separates frontend presentation, backend application services, machine learning workflows, and persistent data storage.

```mermaid
flowchart TB
    USER["Farmers and Administrators"]

    subgraph FRONTEND["Frontend Application"]
        UI["React + TypeScript"]
        DASH["Dashboard and Analytics"]
        WORK["Agricultural Workspaces"]
        AUTH["Authentication and Access"]
    end

    subgraph BACKEND["Backend Services"]
        API["FastAPI REST API"]
        USERS["User and Farm Services"]
        AGRI["Agricultural Intelligence Services"]
        WEATHER["Weather Integration"]
    end

    subgraph ML["Machine Learning Layer"]
        CROP["Crop Recommendation"]
        PLANT["Plant Disease Detection"]
        COTTON["Cotton Disease Detection"]
        YIELD["Yield Prediction"]
        FERT["Fertilizer Guidance"]
    end

    DB[("PostgreSQL Database")]
    EXT["Open-Meteo API"]

    USER --> UI
    UI --> DASH
    UI --> WORK
    UI --> AUTH

    DASH --> API
    WORK --> API
    AUTH --> API

    API --> USERS
    API --> AGRI
    API --> WEATHER

    AGRI --> CROP
    AGRI --> PLANT
    AGRI --> COTTON
    AGRI --> YIELD
    AGRI --> FERT

    USERS --> DB
    AGRI --> DB
    WEATHER --> EXT
```

## Project Data Flow

The platform follows a structured workflow from user input to backend processing, model inference, and result presentation.

```mermaid
flowchart TD
    A["User Input"] --> B["React Frontend"]
    B --> C["FastAPI Backend"]
    C --> D{"Requested Service"}

    D --> E["Crop Recommendation"]
    D --> F["Plant Disease Analysis"]
    D --> G["Cotton Disease Analysis"]
    D --> H["Yield Prediction"]
    D --> I["Fertilizer Guidance"]
    D --> J["Weather Forecast"]

    E --> K["Machine Learning Processing"]
    F --> K
    G --> K
    H --> K
    I --> K

    J --> L["Open-Meteo Integration"]

    K --> M["Prediction Results"]
    L --> N["Weather Results"]

    M --> O["Structured API Response"]
    N --> O

    O --> P["Frontend Visualization"]
    P --> Q["User Insights"]
```

## Project Achievements

TERRAVANT brings together full-stack application development, agricultural machine learning, deep learning, database integration, and external weather data into one unified platform. It includes a 38-class plant disease classification workflow, a seven-class cotton disease model, crop recommendation, yield prediction, fertilizer guidance, farm management, and weather intelligence. The project demonstrates how modern software engineering and AI technologies can be applied to practical agricultural decision support.

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js and npm
- PostgreSQL
- Git

### Clone the Repository

```bash
git clone https://github.com/ASAD1960/TERRAVANT.git
cd TERRAVANT
```

### Backend Setup

```powershell
cd backend

python -m venv .venv
.\.venv\Scripts\Activate.ps1

pip install -r requirements.txt
```

Configure the required environment variables and PostgreSQL connection, then start the backend:

```powershell
uvicorn app.main:app --reload --port 8000
```

### Frontend Setup

Open another terminal:

```powershell
cd frontend

npm install
npm run dev
```

The Vite development server will display the local frontend address in the terminal.

## Repository Structure

```text
TERRAVANT/
│
├── backend/
│   ├── app/
│   ├── ml/
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── datasets/
├── docs/
│   └── diagrams/
├── ml/
├── Screenshots/
├── README.md
└── .gitignore
```

## Project Information

| Field | Details |
|---|---|
| Project | TERRAVANT |
| Tagline | Intelligence That Grows |
| Category | Agricultural Technology, AI and Machine Learning |
| Developer | Asad Yar |
| GitHub | [ASAD1960](https://github.com/ASAD1960) |
| Repository | [ASAD1960/TERRAVANT](https://github.com/ASAD1960/TERRAVANT) |
