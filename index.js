// ============================================================
// index.js — Main server file
// A single GET endpoint that classifies names by gender
// using the Genderize.io API
// ============================================================

const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Middleware ----
// Enable CORS for all origins (required for the grading script)
app.use(cors());

// ---- Helper: Build a success response ----
function buildSuccessResponse(data) {
  return {
    status: "success",
    data,
  };
}

// ---- Helper: Build an error response ----
function buildErrorResponse(message) {
  return {
    status: "error",
    message,
  };
}

// ---- GET /api/classify ----
app.get("/api/classify", async (req, res) => {
  try {
    const { name } = req.query;

    // --- Validation: missing or empty name ---
    if (name === undefined || name === null || name === "") {
      return res.status(400).json(
        buildErrorResponse("Missing or empty 'name' query parameter")
      );
    }

    // --- Validation: name must be a string (not an array, etc.) ---
    if (typeof name !== "string") {
      return res.status(422).json(
        buildErrorResponse("The 'name' parameter must be a string")
      );
    }

    // --- Call the Genderize API ---
    const apiUrl = `https://api.genderize.io/?name=${encodeURIComponent(name)}`;

    const apiResponse = await fetch(apiUrl);

    if (!apiResponse.ok) {
      return res.status(502).json(
        buildErrorResponse("Failed to reach the Genderize API")
      );
    }

    const apiData = await apiResponse.json();

    // --- Edge case: no prediction available ---
    if (apiData.gender === null || apiData.count === 0) {
      return res.status(200).json(
        buildErrorResponse("No prediction available for the provided name")
      );
    }

    // --- Extract and process the data ---
    const gender = apiData.gender;
    const probability = apiData.probability;
    const sampleSize = apiData.count; // Renamed from "count" to "sample_size"

    // Confidence check: probability >= 0.7 AND sample_size >= 100
    const isConfident = probability >= 0.7 && sampleSize >= 100;

    // Generate timestamp in UTC, ISO 8601 format
    const processedAt = new Date().toISOString();

    // --- Send the structured response ---
    return res.status(200).json(
      buildSuccessResponse({
        name: apiData.name,
        gender,
        probability,
        sample_size: sampleSize,
        is_confident: isConfident,
        processed_at: processedAt,
      })
    );
  } catch (error) {
    console.error("Server error:", error.message);
    return res.status(500).json(
      buildErrorResponse("Internal server error")
    );
  }
});

// ---- Start the server ----
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});