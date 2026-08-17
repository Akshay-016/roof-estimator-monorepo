# Config-Driven Estimator & Owner Panel

A full-stack, configuration-driven roofing estimator and owner management panel for **Northline Roofing & Exteriors**.

The application contains two main user-facing surfaces:

1. Public Estimator
2. Authenticated Owner Panel

Both surfaces use one backend, one persisted MongoDB database, and one database-backed configuration source of truth.

---

## 1. Project Objective

The goal of this project is to provide a roofing estimator that:

- dynamically receives estimator configuration from the backend
- allows a homeowner to answer roofing questions
- collects customer contact information
- calculates a roofing estimate range
- stores the lead and submitted answers
- allows a non-technical owner to update configuration without changing frontend code or redeploying the application

---

# 2. Features

## Public Estimator

The homeowner can:

- open the estimator
- receive the latest configuration from the backend
- view active questions dynamically
- enter roof information
- select roofing material
- select roof pitch
- select roof layers
- select number of stories
- enter name
- enter phone
- enter email
- submit the estimator
- receive a low/high estimate range

The submitted lead is stored in MongoDB together with:

- contact information
- submitted answers
- estimate low
- estimate high
- configuration version
- timestamps

## Owner Panel

The authenticated owner can:

- log in
- view the current configuration
- edit business information
- edit question labels
- activate/deactivate questions
- edit option labels
- edit rates
- edit multipliers
- edit tear-off values
- edit pricing modifiers
- save configuration changes
- view configuration version
- view captured leads
- view contact information
- view submitted answers
- view estimate information
- view historical configuration versions

---

# 3. Important Architecture Rule

The project follows a configuration-driven architecture.

The frontend does **not** hardcode the roofing configuration.

The estimator receives configuration from the backend at runtime.

This includes:

- question labels
- question options
- validation limits
- pricing-related values
- multipliers
- tear-off values
- business information

Configuration is stored in MongoDB.

When an owner updates the configuration:

1. the change is saved to the database
2. the configuration version is increased
3. future estimator requests receive the new configuration
4. no frontend code change is required
5. no redeployment is required for normal configuration changes

---

# 4. Technology Stack

## Frontend

- React
- Vite
- JavaScript
- CSS

## Backend

- Node.js
- Express.js
- JWT authentication

## Database

- MongoDB
- Mongoose

## Development Tools

- VS Code
- Git
- Nodemon

---

# 5. Project Structure

```text
roof-estimator-monorepo/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   └── dynamic/
│   │   │       └── estimator/
│   │   │           └── DynamicEstimator.jsx
│   │   │
│   │   ├── pages/
│   │   │   ├── AdminLogin.jsx
│   │   │   ├── EstimatorPage.jsx
│   │   │   └── OwnerDashboard.jsx
│   │   │
│   │   ├── services/
│   │   │   └── api.js
│   │   │
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── index.js
│   │
│   ├── .env.example
│   └── package.json
│
├── README.md
├── DECISIONS.md
├── AI_LOG.md
└── package.json