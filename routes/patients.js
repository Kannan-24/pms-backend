const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

// GET all patients
router.get("/", authMiddleware, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM patients ORDER BY id ASC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET patient by ID
router.get("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM patients WHERE id=$1", [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Patient not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// POST add patient
router.post("/", authMiddleware, async (req, res) => {
  const { name, age, gender, phone, address, blood_type, diagnosis } = req.body;
  try {
    // Generate patient ID: 4 digits + random letter + 4 digits (e.g., 1234A5678)
    const generatePatientId = () => {
      const num1 = Math.floor(1000 + Math.random() * 9000);
      const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26)); // A-Z
      const num2 = Math.floor(1000 + Math.random() * 9000);
      return `${num1}${letter}${num2}`;
    };

    let patientid = generatePatientId();
    
    // Ensure unique ID
    let existing = await pool.query("SELECT id FROM patients WHERE patientid = $1", [patientid]);
    while (existing.rows.length > 0) {
      patientid = generatePatientId();
      existing = await pool.query("SELECT id FROM patients WHERE patientid = $1", [patientid]);
    }

    const result = await pool.query(
      "INSERT INTO patients (patientid, name, age, gender, phone, address, blood_type, diagnosis) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *",
      [patientid, name, age, gender, phone, address, blood_type, diagnosis]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// PUT update patient
router.put("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { patientid, name, age, gender, phone, address, blood_type, diagnosis } = req.body;

  try {
    // If patientid is being updated, check for uniqueness
    if (patientid) {
      const existingPatient = await pool.query("SELECT id FROM patients WHERE patientid = $1 AND id != $2", [patientid, id]);
      if (existingPatient.rows.length > 0) {
        return res.status(400).json({ message: "Patient ID already exists" });
      }
      
      const result = await pool.query(
        `UPDATE patients SET patientid=$1, name=$2, age=$3, gender=$4, phone=$5, address=$6, blood_type=$7, diagnosis=$8 WHERE id=$9 RETURNING *`,
        [patientid, name, age, gender, phone, address, blood_type, diagnosis, id]
      );
      if (result.rows.length === 0) return res.status(404).json({ message: "Patient not found" });
      res.json(result.rows[0]);
    } else {
      const result = await pool.query(
        `UPDATE patients SET name=$1, age=$2, gender=$3, phone=$4, address=$5, blood_type=$6, diagnosis=$7 WHERE id=$8 RETURNING *`,
        [name, age, gender, phone, address, blood_type, diagnosis, id]
      );
      if (result.rows.length === 0) return res.status(404).json({ message: "Patient not found" });
      res.json(result.rows[0]);
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE patient
router.delete("/:id", authMiddleware, async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("DELETE FROM patients WHERE id=$1 RETURNING *", [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: "Patient not found" });
    res.json({ message: "Patient deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
