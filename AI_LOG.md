# AI Development Log

## 1. Purpose

AI assistance was used during development as a development support tool for planning, debugging, implementation guidance, testing assistance, and documentation.

AI output was reviewed and verified against the assignment requirements and the behavior of the running application.

AI was not treated as the authoritative source for business rules or final implementation correctness.

---

## 2. AI Tools Used

The primary AI assistance used during development was ChatGPT.

AI assistance was used for:

- understanding the assignment requirements
- planning the project in phases
- debugging frontend and backend issues
- reviewing API behavior
- generating implementation suggestions
- preparing validation tests
- reviewing configuration-driven architecture
- preparing documentation
- identifying implementation inconsistencies
- improving UI presentation

---

## 3. Areas Where AI Assistance Was Used

### Project Planning

AI was used to break the project into manageable implementation phases.

The development sequence included:

1. backend setup
2. database connection
3. seed configuration
4. pricing service
5. estimate API
6. authentication
7. protected owner APIs
8. dynamic public estimator
9. owner dashboard
10. configuration editing
11. validation and testing
12. UI improvements
13. documentation
14. deployment preparation

---

## 4. Debugging Example — API Request Shape

One important debugging issue involved the `/api/estimate` request structure.

Some test requests were initially sent using:

```json
{
  "contact": {
    "name": "Validation Test",
    "phone": "9876500000",
    "email": "validation@example.com"
  },
  "answers": {}
}