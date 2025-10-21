require("dotenv").config(); // MUST be first
const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const patientRoutes = require("./routes/patients");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/login", authRoutes);
app.use("/patients", patientRoutes);

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
