.

 Agentic Marine Orchestration Platform

An autonomous, AI-driven marine supply chain intelligence system integrating catch management, cold storage monitoring, auction optimization, and economic decision orchestration.

 Overview

The Agentic Marine Orchestration Platform is a modular, economically optimized, multi-agent system designed to manage marine operations end-to-end:

Vessel registration

Catch tracking

Cold storage monitoring

Auction management

Spoilage prediction

Price forecasting

Autonomous economic decision-making

Event-driven automation

Explainable AI reasoning

This system moves beyond traditional inventory software by introducing:

Multi-step orchestration

Economic objective functions

Background autonomous monitoring

Transparent planning traces in UI

Cross-module reasoning

System Architecture
Frontend (React + 3D UI)
        ↓
FastAPI Backend
        ↓
Orchestration Layer
        ↓
Domain Services
        ↓
PostgreSQL (asyncpg)
        ↓
ML Models
 Core Modules
1 Vessel Management

Register vessels

Track ownership

Monitor operational metadata

2 Species Intelligence

Shelf-life modeling

Temperature tolerance

Category classification

3 Catch Management

Catch batch registration

Quality tracking

Status updates

4 Cold Storage Monitoring

Capacity tracking

Temperature logging

Threshold alerts

5 Auction System

Auction creation

Bidding system

Price recommendation engine

6 Spoilage Prediction (ML)

Risk probability modeling

Confidence scoring

Risk-based override rules

7 Price Forecasting (ML)

Time-series modeling

Seasonal adjustments

Catch-volume elasticity

8 Economic Decision Engine

Formal objective:

Maximize Expected Profit

Immediate_Value =
    Current_Auction_Price × Weight

Delayed_Value =
    Predicted_Price × Survival_Probability × Weight
    - Storage_Cost

Decision:
    If Delayed_Value > Immediate_Value → Store
    Else → Auction Now
 Agentic Orchestration

The system includes:

Multi-step reasoning chain

Tool orchestration

Retry with backoff (max 3 attempts)

Event-driven automation

Background monitoring

Cross-module optimization

Structured reasoning output

When a user asks:

"Should I store or auction this batch?"

The system:

Fetches spoilage prediction

Forecasts price

Checks storage capacity

Computes expected profit

Applies risk override

Generates explainable reasoning

 Background Automation

Runs continuously:

Storage overload detection (>95%)

Temperature breach detection (> threshold)

High spoilage risk detection

Notification escalation

System-wide scans

Automation is observable via:

GET /orchestrate/status
GET /system/health
🖥 Frontend

Modern Gen-Z themed 3D UI:

React + Vite

TailwindCSS

Framer Motion

React Three Fiber (Three.js)

Glassmorphism design

Real-time automation visibility panel

Structured reasoning display in chat

Chat interface renders:

[PLAN]

[DATA FETCH]

[CALCULATIONS]

[VALIDATION]

[DECISION]

[CONFIDENCE]

API Endpoints
Vessels
GET    /vessels/
POST   /vessels/
DELETE /vessels/{vessel_id}
Species
GET  /species/
POST /species/
Catch
GET    /catch/
POST   /catch/
PATCH  /catch/{batch_id}/status
Auctions
GET  /auctions/
POST /auctions/
POST /auctions/bid
GET  /auctions/{auction_id}/bids
Storage
GET  /storage/
POST /storage/
POST /storage/temperature
GET  /storage/{storage_id}/temperature
Analytics
GET  /analytics/spoilage/{batch_id}
POST /analytics/evaluate-spoilage
POST /analytics/recommend-auction-price
Notifications
GET  /notifications/
POST /notifications/
Orchestration
POST /orchestrate/evaluate-batch
POST /orchestrate/full-system-scan
GET  /orchestrate/status
System Monitoring
GET /system/health
GET /system/validate
GET /system/run-diagnostics
 Machine Learning
Spoilage Model

Input: species, time since catch, temperature, ice application

Output: risk probability + confidence

Price Forecast Model

Input: species, port, seasonality, catch volume

Output: predicted price per kg

Models stored as .pkl files and loaded via ml_service.

⚙ Installation
Backend Setup
python -m venv env
source env/bin/activate  # Windows: env\Scripts\activate
pip install -r requirements.txt
 PostgreSQL

Ensure database exists:

CREATE DATABASE marine;

Set environment variables:

PG_USER=postgres
PG_PASSWORD=your_password
PG_DB=marine
PG_HOST=localhost
PG_PORT=5432
 Run Backend
python main.py

Open:

http://localhost:8080/docs
 Frontend
cd frontend
npm install
npm run dev
 Validation

To validate system integrity:

GET /system/validate

Returns:

{
  "status": "OK",
  "checks_passed": 12,
  "checks_failed": 0
}
 Observability

The system exposes:

Background monitor status

ML model health

Automation activity

Retry attempts

Decision logs

All visible in frontend automation panel.

 Key Innovations

Economic objective-based orchestration

Cross-module reasoning

Event-driven marine automation

Transparent decision trace

Retry-with-backoff healing

Fully modular architecture

No DB schema modification during upgrade

Future Enhancements

WebSocket real-time event streaming

Reinforcement learning for auction timing

Dynamic route optimization

Fleet fuel efficiency modeling

Model retraining pipeline

Role-based access control

 Disclaimer

This system is an academic and experimental demonstration of agentic orchestration applied to marine supply chains. It is not a replacement for enterprise ERP systems.

 Project Type

Agentic AI + Marine Supply Chain Intelligence + Economic Optimization
