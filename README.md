# InsightPilot AI 🤖
### AI-Powered Business Intelligence Agent

InsightPilot AI is an intelligent business analytics platform that allows users to interact with business data using natural language. Instead of manually writing SQL queries, users can ask questions in plain English and receive data-driven answers, analysis, and visualizations.

Built using **Python, LangGraph, LangChain, Grok, FastAPI, SQLite, React and Plotly**, the project demonstrates how AI agents can connect language models with real database operations and analytical tools.

## ✨ Key Features

- **Natural Language to Data Insights:** Ask business questions in plain English.
- **AI Agent Workflow:** Uses LangGraph to coordinate tasks and tool execution.
- **Database Exploration:** Inspects database schemas and retrieves relevant information.
- **SQL Query Execution:** Executes SELECT queries to retrieve business data.
- **Data Analysis:** Uses Pandas to analyse query results and calculate insights.
- **Interactive Visualizations:** Generates charts using Plotly.
- **Controlled Database Operations:** Supports proposed INSERT, UPDATE and DELETE operations with user confirmation.
- **Conversation History:** Maintains multiple conversations with the ability to switch, rename and delete chats.
- **Execution Visibility:** Displays the steps performed by the AI agent.

## 🛠️ Tech Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| AI & Agent Frameworks | Grok, LangChain, LangGraph |
| Database | SQLite, SQL |
| Data Analysis | Pandas |
| Visualization | Plotly |
| Validation | Pydantic |
| Version Control | Git, GitHub |

## 🏗️ Architecture

```text
             User
               |
               v
        React Frontend
               |
               v
           FastAPI
               |
               v
          LangGraph
          Agent Workflow
               |
               v
          Grok LLM
               |
               v
        Agent Tools
        /    |     \
       /     |      \
   Schema   SQL   Analysis
   Tool     Tool    Tool
       \     |      /
        \    |     /
          SQLite
               |
               v
       Pandas Analysis
               |
               v
       Plotly Visualization
               |
               v
        AI Response
               |
               v
         React UI
```

## 📊 Example Use Cases

Users can ask questions such as:

- Which region has the highest revenue?
- Compare total revenue between Mumbai and Pune.
- What products are available in the database?
- Show the sales performance by region.
- Analyse the revenue distribution across categories.

## 🖥️ Application Modules

- **Dashboard:** Displays business statistics and key metrics.
- **AI Assistant:** Interacts with the AI agent using natural language.
- **Data Explorer:** Provides access to business data.
- **Query History:** Tracks previous queries.
- **Settings:** Application settings interface.

## 🔐 Controlled Database Operations

InsightPilot AI includes a confirmation-based workflow for proposed database modifications.

1. The agent prepares a database change proposal.
2. The user reviews the proposed operation.
3. The user confirms or cancels the operation.
4. The backend processes the approved action.

This helps keep database modifications under user control.

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git
- Groq API key

### 1. Clone the Repository

```bash
git clone https://github.com/webritgithub/InsightPilot-AI.git

cd InsightPilot-AI
```

### 2. Backend Setup

```bash
cd backend

python -m venv venv
```

Activate the virtual environment.

**Windows:**
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file and configure your API key and model settings according to the backend configuration.

Example:

```env
GROQ_API_KEY=your_api_key
```

Start the backend using your configured FastAPI entry point. For example, if your application is exposed as `app.main:app`:

```bash
uvicorn app.main:app --reload
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Configure the frontend API URL in `.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 🎯 Project Objective

The objective of InsightPilot AI is to simplify business data analysis by combining large language models, AI agent workflows, database operations and data visualization into a single interactive platform.

It explores how AI agents can move beyond simple text generation and perform practical, tool-based analytical tasks.

## Developed By

**Ritika Poojary**

[GitHub](https://github.com/webritgithub)

---

*InsightPilot AI — Turning business questions into actionable data insights.*
