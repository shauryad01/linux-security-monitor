# Linux Security Monitor

A lightweight Linux host monitoring and security compliance system built using Go, FastAPI, React, and AWS.

The project collects Linux host information, installed package inventory, and CIS-style security checks from monitored machines using a Go-based agent. The collected data is sent to a backend service hosted on AWS EC2 and visualized through a frontend dashboard.

---

# Architecture

The system is divided into 3 components:

1. Go Agent
2. FastAPI Backend
3. React Frontend Dashboard

## High-Level Flow

```text
Linux Host
   ↓
Go Agent
   ↓ HTTP POST (JSON)
FastAPI Backend (AWS EC2)
   ↓ REST APIs
React Frontend Dashboard
```

---

# Features

## Host Inventory

* Collects hostname
* Collects Linux OS information
* Displays monitored hosts on dashboard

## Package Inventory

* Extracts installed packages from Linux system
* Sends package inventory to backend
* Displays package list in frontend dashboard

## CIS-Style Security Checks

Implemented checks:

* SSH Root Login status
* UFW Firewall status
* auditd service status

Each check includes:

* Check name
* PASS/FAIL status
* Evidence/details

## Backend APIs

* REST APIs for retrieving hosts, packages, and CIS checks
* JSON-based ingestion pipeline

## Frontend Dashboard

Displays:

* Host details
* OS version
* Installed packages
* CIS compliance results

---

# Tech Stack

## Agent

* Go

## Backend

* Python
* FastAPI

## Frontend

* React
* TypeScript
* Vite

## Infrastructure

* AWS EC2
* REST APIs
* JSON

---

# Project Structure

```text
linux-security-monitor/
├── agent/
│   └── main.go
│
├── backend/
│   ├── main.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── screenshots/
│
└── README.md
```

---

# Data Flow

## 1. Agent Collection

The Go agent runs on a Linux machine and collects:

* hostname
* OS details
* installed packages
* CIS-style security checks

## 2. JSON Transmission

The agent serializes collected data into JSON and sends it to the backend using HTTP POST requests.

## 3. Backend Ingestion

The FastAPI backend receives and stores the incoming host data.

## 4. REST APIs

The backend exposes REST APIs for frontend consumption.

## 5. Frontend Visualization

The React frontend fetches API data and renders the dashboard.

---

# API Endpoints

## POST /ingest

Receives agent payload.

### Example Request

```json
{
  "Hostname": "ip-172-31-46-31",
  "OSInfo": "Ubuntu 22.04.5 LTS",
  "Packages": [
    {
      "Name": "apt",
      "Version": "2.4.14"
    }
  ],
  "Checks": [
    {
      "Name": "UFW Running",
      "Status": "PASS",
      "Evidence": "UFW service is active"
    }
  ]
}
```

---

## GET /hosts

Returns monitored hosts.

---

## GET /packages

Returns installed package inventory.

---

## GET /checks

Returns CIS/security check results.

---

# Setup Instructions

## Backend Setup

```bash
cd backend

python3 -m venv venv
source venv/bin/activate

pip install -r requirements.txt

uvicorn main:app --host 0.0.0.0 --port 8000
```

Backend runs on:

```text
http://<EC2-IP>:8000
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev -- --host
```

Frontend runs on:

```text
http://<EC2-IP>:5173
```

---

## Agent Setup

```bash
cd agent

sudo go run main.go
```

The agent collects host data and sends JSON payloads to the backend ingestion endpoint.

---

# Example Dashboard Output

## Hosts

* Hostname
* Ubuntu version

## CIS Checks

* SSH Root Login Disabled
* UFW Running
* Auditd Running

## Installed Packages

* Package name
* Package version

---

# Screenshots

Add screenshots here:

```text
screenshots/dashboard.png
screenshots/apis.png
screenshots/agent-output.png
```

---

# Security Checks Implemented

## SSH Root Login

Checks whether root login through SSH is disabled.

## UFW Firewall

Checks whether the UFW firewall service is active.

## auditd Service

Checks whether the Linux audit daemon is active.

---

# Future Improvements

Possible future improvements:

* HTTPS/TLS communication
* Authentication tokens for agents
* Persistent database storage
* API Gateway + Lambda architecture
* Additional CIS checks
* Historical scan tracking
* Docker deployment
* Kubernetes deployment
* Multi-host scalability
* Search and filtering in frontend

---

# Key Learning Outcomes

This project helped strengthen understanding of:

* Linux system interaction
* Go system programming
* REST API development
* JSON serialization
* Backend/frontend integration
* Cloud deployment on AWS EC2
* Security monitoring concepts
* CIS compliance basics
* Distributed system communication

---

# Notes

The project currently uses a simple REST ingestion architecture hosted on AWS EC2 for easier deployment and debugging. In a production-grade environment, communication would typically be secured using HTTPS and authentication mechanisms.
