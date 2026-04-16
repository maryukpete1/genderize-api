# Genderize API — Name Classification Endpoint

A lightweight REST API that classifies names by gender by integrating with the [Genderize.io](https://genderize.io/) external API. The service accepts a name as a query parameter, processes the raw response, applies confidence logic, and returns a clean, structured payload.

Built as part of the HNG Backend Wizards Stage 0 task.

---

## Table of Contents

- [Overview](#overview)
- [Live Demo](#live-demo)
- [Tech Stack](#tech-stack)
- [API Reference](#api-reference)
- [Processing Rules](#processing-rules)
- [Error Handling](#error-handling)
- [Local Setup](#local-setup)
- [Project Structure](#project-structure)
- [Deployment](#deployment)
- [Testing](#testing)
- [License](#license)

---

## Overview

This service exposes a single endpoint that acts as a middleman between the client and the Genderize.io API. When a client submits a name, the server:

1. Validates the incoming query parameter.
2. Forwards the name to the Genderize.io API.
3. Extracts the relevant fields from the response.
4. Applies a confidence rule based on probability and sample size.
5. Attaches a UTC timestamp and returns the final structured response.

The endpoint is fully CORS-enabled, responds within the required latency budget, and handles multiple concurrent requests reliably.

---

## Live Demo

- **Base URL:** `https://your-deployed-url.example.app`
- **Example Request:** `https://your-deployed-url.example.app/api/classify?name=mary`

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **External API:** Genderize.io
- **Middleware:** CORS

---

## API Reference

### Classify Name

```
GET /api/classify?name={name}
```

**Query Parameters**

| Parameter | Type   | Required | Description                     |
| --------- | ------ | -------- | ------------------------------- |
| `name`    | string | Yes      | The name to classify by gender. |

**Success Response — 200 OK**

```json
{
  "status": "success",
  "data": {
    "name": "john",
    "gender": "male",
    "probability": 0.99,
    "sample_size": 1234,
    "is_confident": true,
    "processed_at": "2026-04-16T12:00:00.000Z"
  }
}
```

**Response Field Reference**

| Field          | Type    | Description                                                   |
| -------------- | ------- | ------------------------------------------------------------- |
| `name`         | string  | The name that was classified.                                 |
| `gender`       | string  | Predicted gender (`male` or `female`).                        |
| `probability`  | number  | Confidence score from Genderize (0 to 1).                     |
| `sample_size`  | integer | Number of data points behind the prediction.                  |
| `is_confident` | boolean | `true` only if `probability >= 0.7` AND `sample_size >= 100`. |
| `processed_at` | string  | UTC timestamp in ISO 8601 format, generated per request.      |

---

## Processing Rules

The raw Genderize response is transformed according to the following rules:

1. Extract `gender`, `probability`, and `count` from the Genderize response.
2. Rename `count` to `sample_size`.
3. Compute `is_confident`:
   - `true` when `probability >= 0.7` AND `sample_size >= 100`.
   - `false` if either condition fails.
4. Generate `processed_at` on every request using the current UTC time (never hardcoded).

---

## Error Handling

All error responses follow a consistent shape:

```json
{
  "status": "error",
  "message": "<error message>"
}
```

| Status Code | When It Happens                                                |
| ----------- | -------------------------------------------------------------- |
| `400`       | Missing or empty `name` query parameter.                       |
| `422`       | `name` is provided but is not a string.                        |
| `502`       | The upstream Genderize API is unreachable or returns an error. |
| `500`       | Unexpected internal server failure.                            |

### Edge Case: No Prediction Available

If Genderize returns `gender: null` or `count: 0`, the API responds with:

```json
{
  "status": "error",
  "message": "No prediction available for the provided name"
}
```

---

## Local Setup

### Prerequisites

- Node.js v18 or higher (required for the built-in `fetch` API)
- npm (comes bundled with Node.js)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/genderize-api.git

# Move into the project folder
cd genderize-api

# Install dependencies
npm install

# Start the server
npm start
```

The server starts on port `3000` by default. To use a different port, set the `PORT` environment variable:

```bash
PORT=5000 npm start
```

Once running, open your browser or hit the endpoint from the terminal:

```
http://localhost:3000/api/classify?name=mary
```

---

## Project Structure

```
genderize-api/
├── index.js          # Main server file and route handler
├── package.json      # Project metadata and dependencies
├── package-lock.json # Dependency lockfile
├── .gitignore        # Files excluded from version control
└── README.md         # Project documentation
```

---

## Deployment

This API can be deployed to any Node.js-compatible platform. Recommended options:

- Railway
- Vercel
- Heroku
- AWS (EC2, Lambda, or App Runner)
- PXXL App

**Note:** Render is not supported for this submission.

### Deployment Checklist

- [ ] The server binds to `process.env.PORT` (already configured).
- [ ] CORS is enabled with `Access-Control-Allow-Origin: *`.
- [ ] The deployed URL returns a valid response for `/api/classify?name=john`.
- [ ] Response time is under 500ms excluding external API latency.
- [ ] The endpoint remains available across multiple requests.

---

## Testing

Run the following requests against the live endpoint to verify behaviour before submission.

### Valid request

```bash
curl "https://your-deployed-url.example.app/api/classify?name=john"
```

Expected: `200 OK` with a success payload.

### Missing name parameter

```bash
curl "https://your-deployed-url.example.app/api/classify"
```

Expected: `400 Bad Request` with an error payload.

### Unknown name (edge case)

```bash
curl "https://your-deployed-url.example.app/api/classify?name=xyzabc123"
```

Expected: error payload with message `"No prediction available for the provided name"`.

### Low-confidence name

```bash
curl "https://your-deployed-url.example.app/api/classify?name=alex"
```

Expected: `200 OK` with `is_confident` reflecting the probability and sample size thresholds.

---

## License

This project is licensed under the ISC License.

---

## Author

**Mary Ukpete**
Backend Developer | HNG Backend Wizards — Stage 0