# ☁️ OneView AI Monitor

> **AI-Powered Cloud FinOps Intelligence, Monitoring & Cost Optimization Platform**

OneView AI Monitor is a **Cloud FinOps platform** designed to give engineering and finance teams a unified view of cloud costs, applications, teams, resources, optimization opportunities, anomalies, and future spending.

The platform transforms raw cloud billing data into actionable financial intelligence through a modular data pipeline and an interactive dashboard.

**One Platform • One View • Smarter Cloud Spending**

---

## 🚀 Overview

Managing cloud infrastructure becomes difficult as organizations scale across services, applications, teams, and environments.

OneView AI Monitor helps answer questions such as:

- 💰 How much are we spending?
- 📈 How is cloud spending changing?
- 👥 Which teams generate the highest costs?
- 🧩 Which applications drive spending?
- 🖥️ Which resources are expensive or underutilized?
- 💡 Where can we reduce cloud costs?
- 🚨 Are there unusual cost spikes?
- 🔮 What could future cloud spending look like?

---

## ✨ Key Features

### 📊 Executive Overview
Centralized visibility into overall cloud financial performance.

- Total cloud spend
- Cost trends
- Savings opportunities
- Team-level spending
- Application-level spending
- Resource utilization
- Provider distribution
- Cost changes over time

### 👥 Team Explorer
Analyze cloud spending and ownership across teams.

- Team spending
- Applications owned by each team
- Resource distribution
- Cost trends
- Optimization opportunities

### 🧩 Application Dashboard
Drill down into individual applications.

- Application costs
- Usage patterns
- Associated resources
- Environment distribution
- Service-level spending
- Cost trends

### 🖥️ Resource Explorer
Investigate individual cloud resources and determine whether they are:

- Properly utilized
- Cost efficient
- Over-provisioned
- Idle
- Candidates for optimization

### 💡 Optimization Center
Identify potential cloud savings from:

- Idle resources
- Underutilized infrastructure
- Oversized resources
- Unnecessary spending
- Rightsizing opportunities

### 🚨 Anomaly Detection
Detect unusual cloud spending patterns such as:

- Sudden cost spikes
- Unexpected resource consumption
- Abnormal application spending
- Unusual team-level usage

### 🔮 Cost Forecasting
Analyze historical spending patterns for:

- Daily forecasts
- Weekly forecasts
- Monthly forecasts
- Yearly forecasts
- Budget planning

---

## 🏗️ Architecture

```text
┌───────────────────────────────┐
│     Cloud Billing Sources     │
│                               │
│    AWS CUR • CloudHealth      │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│          Connectors           │
│     Billing Data Ingestion    │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│       Raw Billing Data        │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│       Transformation          │
│ Cleaning • Mapping • Enrich   │
│       • Normalization         │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│       Validation Layer        │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│          Data Storage         │
│ Cost Records • Runs • Rejects │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│       Analytics / APIs        │
└───────────────┬───────────────┘
                │
                ▼
┌───────────────────────────────┐
│      OneView AI Monitor       │
│                               │
│ Overview • Teams • Apps       │
│ Resources • Optimization      │
│ Forecasts • Anomalies         │
└───────────────────────────────┘
```

---

## 🔄 Data Pipeline

```text
Cloud Billing Data
        │
        ▼
     Extract
        │
        ▼
   Raw Records
        │
        ▼
    Normalize
        │
        ▼
  FinOps Records
        │
        ▼
     Validate
       / \
      /   \
   Valid  Invalid
     │       │
     ▼       ▼
 Storage   Rejection Store
     │
     ▼
Analytics / Dashboard
```

The pipeline is designed around:

1. Source extraction
2. Provider normalization
3. Data validation
4. Batch processing
5. Duplicate handling
6. Rejected-record tracking
7. Data persistence
8. Ingestion auditing

---

## 🧱 Backend Architecture

```text
main.py
  │
  └── FinOpsPipeline
        │
        ├── ConnectorRegistry
        │     ├── AWS CUR Connector
        │     └── CloudHealth Connector
        │
        ├── CostNormalizer
        ├── CostRecordValidator
        └── Storage Layer
```

The modular architecture separates ingestion, transformation, validation, models, storage, configuration, and utility concerns.

---

## 📦 FinOps Data Model

Cloud billing information is normalized into a common model with dimensions such as:

```text
provider
account_id
usage_date
service_name
resource_id
team_name
application_name
environment
usage_quantity
cost_amount
currency_code
cost_type
pricing_model
tags
deduplication_key
run_id
```

This enables consistent analytics across billing sources.

---

## 📂 Project Structure

```text
OneView-Ai-Monitor/
│
├── backend/
├── config/
├── connectors/
├── frontend/
├── models/
├── storage/
├── transforms/
├── utils/
│
├── architecture.md
├── main.py
├── pipeline.py
├── finops.db
├── cloud_finops_dataset.xlsx
└── README.md
```

| Directory | Responsibility |
|---|---|
| `backend/` | Backend application components |
| `config/` | Application and pipeline configuration |
| `connectors/` | Cloud billing source connectors |
| `frontend/` | Interactive FinOps dashboard |
| `models/` | Shared FinOps data models |
| `storage/` | Data persistence and database operations |
| `transforms/` | Cleaning, mapping and normalization |
| `utils/` | Shared utilities and helpers |

---

## 🛠️ Tech Stack

### Frontend
- React
- Modern JavaScript/TypeScript ecosystem
- Dashboard UI
- Data visualization

### Backend
- Python
- Modular ETL pipeline
- Typed data models
- Batch processing
- Validation pipeline

### Data & FinOps
- AWS Cost & Usage Report (CUR)
- CloudHealth billing data
- CSV / structured billing ingestion
- FinOps data normalization
- Cost analytics
- Deduplication
- Rejection tracking

---

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/YaseenBepari/OneView-Ai-Monitor.git
cd OneView-Ai-Monitor
```

### 2. Create a Python virtual environment

```bash
python -m venv venv
```

**Linux/macOS**

```bash
source venv/bin/activate
```

**Windows**

```bash
venv\Scripts\activate
```

### 3. Install project dependencies

Install the dependencies required by the backend based on the current project configuration.

### 4. Configure the application

Review the files inside:

```text
config/
```

Configure the required database, billing source, and application settings for your environment.

---

## 📥 Data Ingestion

The project includes connectors and a pipeline for processing cloud billing information.

Typical processing flow:

```text
Billing Source
      ↓
Connector
      ↓
Raw Records
      ↓
Normalization
      ↓
Validation
      ↓
Deduplication
      ↓
Storage
      ↓
Analytics
```

Use `main.py` and the project configuration for pipeline execution.

---

## 🖥️ Dashboard Modules

The dashboard is organized around core FinOps workflows:

```text
Executive Overview
       │
       ├── Teams
       ├── Applications
       ├── Resources
       ├── Optimization
       ├── Forecasts
       └── Anomalies
```

### Executive Overview
High-level cloud cost and optimization KPIs.

### Teams
Understand cost ownership across teams.

### Applications
Analyze application-level cloud expenditure.

### Resources
Inspect resource-level costs and utilization.

### Optimization
Discover cost-saving opportunities.

### Forecasts
Understand future cloud spending trends.

### Anomalies
Identify unusual or unexpected cloud costs.

---

## 🤖 AI Vision

OneView AI Monitor aims to evolve from traditional cost monitoring into an intelligent FinOps platform.

```text
Cloud Billing
     ↓
Cost Analytics
     ↓
Anomaly Detection
     ↓
Optimization Engine
     ↓
AI FinOps Intelligence
     ↓
Recommended Actions
```

Potential AI-generated insights include:

> EC2 spending increased significantly compared with the previous period.

> A resource has consistently low utilization and may be a candidate for rightsizing.

> An application contains multiple resources with potential optimization opportunities.

> Current spending trends indicate that monthly cloud costs may exceed the planned budget.

---

## 🗺️ Roadmap

### Core Platform
- [x] Modular FinOps data pipeline
- [x] Billing source connectors
- [x] Data normalization
- [x] Validation architecture
- [x] Cost data models
- [x] Frontend dashboard foundation

### Analytics
- [ ] Advanced cost analytics
- [ ] Real-time dashboard APIs
- [ ] Automated anomaly detection
- [ ] Cost forecasting
- [ ] Optimization scoring

### Cloud Integrations
- [ ] Additional AWS integrations
- [ ] Azure Cost Management
- [ ] Google Cloud Billing
- [ ] Multi-cloud normalization

### AI & Automation
- [ ] AI-generated FinOps insights
- [ ] Intelligent recommendations
- [ ] Automated alerts
- [ ] AI-powered root-cause analysis
- [ ] Automated remediation workflows

### Platform Engineering
- [ ] Containerized deployment
- [ ] CI/CD
- [ ] Infrastructure as Code
- [ ] Role-based access control
- [ ] Production observability

---

## 🎯 Project Goal

OneView AI Monitor combines:

**Cloud Engineering + FinOps + Data Engineering + Observability + AI**

to transform raw cloud billing information into actionable intelligence.

```text
Raw Cloud Data
      ↓
Cost Visibility
      ↓
Financial Intelligence
      ↓
Optimization Insights
      ↓
Action
```

---

## 🔐 Security

Never commit sensitive information such as:

```text
.env
API keys
AWS credentials
Cloud secrets
Database passwords
Access tokens
Private configuration
```

Use environment variables or an appropriate secrets-management solution.

---

## 🤝 Contributing

Contributions and suggestions are welcome.

```bash
git checkout -b feature/your-feature

git add .
git commit -m "Add new feature"

git push origin feature/your-feature
```

Then open a Pull Request.

---

## 👨‍💻 Author

**Yaseen Bepari**

- GitHub: [@YaseenBepari](https://github.com/YaseenBepari)
- Repository: [OneView-Ai-Monitor](https://github.com/YaseenBepari/OneView-Ai-Monitor)

---

## ⭐ Support

If you find **OneView AI Monitor** useful, consider giving the repository a ⭐.

---

<div align="center">

## ☁️ OneView AI Monitor

### From Cloud Spending → Intelligence → Optimization

**Built for Cloud • DevOps • FinOps • Data • AI**

</div>
