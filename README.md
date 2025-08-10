# 🗳️ ElectThemNOW! - Live Interactive U.S. Polls & Election Map

> **Real-time polling data visualization across all U.S. electoral geographies**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com)
[![Coverage](https://img.shields.io/badge/coverage-85%25-green)](https://github.com)

## 📋 Overview

ElectThemNOW! is a comprehensive, real-time polling aggregation and visualization platform that provides transparent, data-driven insights into U.S. electoral politics. The platform features an interactive map displaying polling averages from presidential races down to local elections, updated daily at 9 AM EST.

## ✨ Key Features

- **Interactive U.S. Map** - Zoom from state level to districts to counties/cities
- **Real-time Poll Aggregation** - Data from all major polling organizations
- **Multi-layer Election Views** - Presidential, Senate, House, and local races
- **Outcome Forecasting** - Live predictions and toss-up identification  
- **Historical Comparisons** - Track changes over election cycles
- **Full Transparency** - Open source methodology and poll metadata
- **Daily Auto-Updates** - Automated data refresh every morning

## 🏗️ Architecture

This monorepo contains four main components:

```
ElectThemNOW!/
├── frontend/          # React.js + TypeScript UI
├── backend/           # FastAPI server & APIs
├── scraper/           # Python data collection engine
├── admin/             # Admin dashboard
├── docker-compose.yml # Local development setup
└── docs/              # Documentation
```

### Technology Stack

| Component | Technologies |
|-----------|-------------|
| **Frontend** | React.js, TypeScript, TailwindCSS, D3.js, Mapbox GL |
| **Backend** | FastAPI, PostgreSQL, Redis, Celery |
| **Scraper** | Python, BeautifulSoup, Requests, Selenium |
| **Admin** | React.js, Authentication, Monitoring |
| **DevOps** | Docker, GitHub Actions, Railway/Render |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Docker & Docker Compose
- PostgreSQL 14+

### Development Setup

1. **Clone and setup the project:**
```bash
git clone https://github.com/your-username/ElectThemNOW.git
cd ElectThemNOW
```

2. **Start all services:**
```bash
docker-compose up -d
```

3. **Access the applications:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Admin Panel: http://localhost:3001
- API Docs: http://localhost:8000/docs

### Manual Setup (Alternative)

```bash
# Backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000

# Frontend  
cd ../frontend
npm install
npm start

# Scraper (for data collection)
cd ../scraper
pip install -r requirements.txt
python main.py
```

## 📊 Data Sources

We aggregate polling data from:
- **FiveThirtyEight** - High-quality weighted averages
- **RealClearPolitics** - Comprehensive race coverage
- **CNN/SSRS** - Breaking poll releases
- **AP VoteCast** - Election day insights
- **Local News Outlets** - Regional polling data

## 🔄 Update Schedule

- **Daily Updates**: 9:00 AM EST automated data refresh
- **Real-time Monitoring**: Continuous polling for breaking polls
- **Historical Archival**: Permanent storage of all poll data
- **Quality Assurance**: Automated data validation and alerts

## 🎯 Differentiation from Existing Tools

| Feature | ElectThemNOW! | 270toWin | FiveThirtyEight | Cook Political | NYT | CNN |
|---------|---------------|----------|-----------------|----------------|-----|-----|
| All Elections Layered | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Local-level Aggregation | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Open-source Weighted Aggregation | ✅ | ❌ | Partial | ❌ | ❌ | ❌ |
| Daily Poll Update (Auto) | ✅ | Manual | Partial | Manual | ? | ? |
| Forecast Visualization | ✅ | ❌ | ✅ | ✅ | ✅ | ✅ |

## 📖 Documentation

- [API Documentation](./docs/api.md)
- [Data Methodology](./docs/methodology.md) 
- [Deployment Guide](./docs/deployment.md)
- [Contributing Guidelines](./docs/contributing.md)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guidelines](./docs/contributing.md) for details.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Support

If you find this project helpful, please consider:
- ⭐ Starring the repository
- 🐛 Reporting bugs
- 📝 Contributing documentation
- 💡 Suggesting new features

---

**Built with ❤️ for transparent democracy and data-driven political analysis**
