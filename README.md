# InsightPilot AI 🤖
### An AI-Powered Business Intelligence Agent

**Ask business questions in natural language. Get data-driven answers, analytical insights, and visualizations.**

InsightPilot AI is an intelligent business analytics application that connects a conversational AI interface with a structured database. It allows users to explore business data using natural-language questions instead of manually writing SQL queries.

Built with **Python, FastAPI, LangGraph, LangChain, SQLite, Pandas, Plotly, and React**, the application uses an AI-driven workflow to understand user queries, inspect database schemas, execute relevant tools, analyze results, and generate visual insights.

<img width="452" height="439" alt="image" src="https://github.com/user-attachments/assets/eddbeb36-6652-40db-ab08-6ca37578a573" /><img width="459" height="437" alt="image" src="https://github.com/user-attachments/assets/224faa74-da3d-4a13-9300-078c3867d7ec" /><img width="455" height="315" alt="image" src="https://github.com/user-attachments/assets/3950c7b7-fd24-49e2-b5d1-bc6465d0d867" />
<img width="251" height="440" alt="image" src="https://github.com/user-attachments/assets/c47a5a69-c0d6-46b8-a5d2-4dab6441bf2a" />




---

## ✨ Key Features

### 🧠 AI-Powered Business Intelligence
- Ask business-related questions using natural language.
- Convert user intent into database operations and analytical workflows.
- Generate contextual responses based on actual database results.

### ⚙️ Agentic Workflow with LangGraph
- Organizes the analysis process into structured workflow steps.
- Uses specialized tools to inspect schemas, retrieve data, analyze results, and create visualizations.
- Supports multi-step execution instead of relying on a single LLM response.

### 🗄️ Database Intelligence
- Automatically inspects database schema before working with data.
- Executes SQL SELECT queries to retrieve relevant records.
- Uses SQLite for structured business data storage.

### 📊 Data Analysis & Visualization
- Uses Pandas for processing and analyzing query results.
- Generates interactive charts using Plotly.
- Presents analytical findings through conversational responses.

### 🔐 Human-in-the-Loop Database Operations
- Supports proposed INSERT, UPDATE, and DELETE operations.
- Displays proposed database changes for user review.
- Requires explicit user confirmation before executing a proposed change.
- Supports cancellation and proposal expiry.

### 💬 Persistent Conversation Management
- Stores conversations and messages in a separate SQLite database.
- Supports creating and switching between conversations.
- Supports conversation renaming and deletion.
- Maintains conversation history across sessions.

### 🔍 Agent Execution Visibility
- Displays execution steps so users can understand how the agent processes a query.
- Provides visibility into the tools used during analysis.

---

## 🏗️ System Architecture

```text
                 USER
                   |
                   v
          React + Vite Frontend
                   |
                   v
             FastAPI Backend
                   |
                   v
          LangGraph Agent Workflow
                   |
                   v
              LLM Model
                   |
                   v
           Agent Tool Execution
                   |
       +-----------+-----------+
       |           |           |
       v           v           v
   Schema       SQL Query    Analysis
 Inspection     Execution    with Pandas
       |           |           |
       +-----------+-----------+
                   |
                   v
             SQLite Database
                   |
                   v
          Plotly Visualization
                   |
                   v
          AI-Generated Insights
                   |
                   v
            Frontend Response
```

---

## 🛠️ Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React.js, Vite, JavaScript |
| Backend | Python, FastAPI |
| AI Agent | LangGraph, LangChain |
| LLM Integration | Groq API, configured LLM model |
| Database | SQLite, SQL |
| Data Analysis | Pandas |
| Visualization | Plotly |
| Data Validation | Pydantic |
| Version Control | Git, GitHub |

---

## 💡 Example Questions

Users can interact with the agent using questions such as:

- What is the total revenue?
- Compare the revenue of Mumbai and Pune.
- Which product category contributes the most revenue?
- Show the revenue distribution across regions.
- Analyze the sales performance for each month.
- Add a new sales record.
- Update the quantity of a particular sales record.
- Delete a sales record.

The agent determines the relevant workflow and uses the available tools to process the request.

---

## 🔄 How the Agent Works

1. **Receives the query:** The user submits a business question through the React interface.
2. **Understands the intent:** The AI model interprets the user's request.
3. **Inspects the database:** The agent retrieves the relevant database schema.
4. **Executes tools:** It uses the appropriate SQL or analysis tools.
5. **Analyzes results:** Pandas processes the retrieved data when required.
6. **Creates visualizations:** Plotly generates charts for supported analytical requests.
7. **Generates the response:** The agent returns findings and relevant visual insights to the frontend.

For database modification requests, the application presents a proposed change and waits for user confirmation before execution.

---

## 📁 Project Structure

```text
InsightPilot-AI/
│
├── backend/
│   ├── app/
│   │   ├── database/
│   │   ├── tools/
│   │   ├── agents/
│   │   ├── routes/
│   │   └── main.py
│   │
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.jsx
│   │
│   ├── package.json
│   └── .env
│
└── README.md
```

*Note: This is a high-level structure. Update folder names to match the actual repository.*

---

## 🚀 Getting Started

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

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file and configure the API credentials required by your LLM integration.

Start the FastAPI server using the actual application entry point:

```bash
uvicorn app.main:app --reload
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend

npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

---

## 🎯 Engineering Highlights

InsightPilot AI demonstrates practical implementation of:

- Building an AI agent that uses tools to perform real operations.
- Orchestrating multi-step workflows with LangGraph.
- Integrating LLM capabilities with backend APIs.
- Inspecting database schemas and executing SQL queries.
- Performing data analysis using Pandas.
- Generating interactive data visualizations with Plotly.
- Implementing human approval for database modifications.
- Managing persistent conversations using SQLite.
- Connecting a React frontend with a Python-based backend.

---

## 🚧 Currently in Development
- **Security & Authorization:** Working on authentication, access control, and secure database operations.

---

## 👩‍💻 Developed By

**Ritika Poojary**

GitHub: [@webritgithub](https://github.com/webritgithub)

Project Repository: [InsightPilot-AI](https://github.com/webritgithub/InsightPilot-AI)

---

*InsightPilot AI — Turning natural-language business questions into actionable data insights.*
