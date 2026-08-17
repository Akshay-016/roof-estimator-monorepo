# Project Decisions

## 1. Architecture

The project uses a configuration-driven full-stack architecture with:

- React + Vite for the frontend
- Node.js + Express.js for the backend
- MongoDB + Mongoose for persistence
- JWT authentication for the Owner Panel

The frontend and backend communicate through REST APIs.

The database is the source of truth for estimator configuration.

---

## 2. Configuration-Driven Estimator

Estimator questions, labels, options, validation limits, rates, multipliers, and other configurable values are stored in MongoDB.

The public estimator requests the configuration from:

`GET /api/config`

The frontend constructs the estimator from that response.

This avoids hardcoding the roofing configuration in the public frontend.

---

## 3. Server-Side Pricing

The authoritative estimate calculation is performed by the backend.

The frontend sends:

- customer information
- estimator answers

The server fetches the current configuration and calculates the estimate.

This prevents the browser from being the trusted source for pricing information.

---

## 4. Pricing Formula

The implemented calculation follows this structure:

Base Material Cost:

```text
roof_area × material_rate_per_sqft × (1 + waste_factor)