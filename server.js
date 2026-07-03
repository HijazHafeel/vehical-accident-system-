const express = require("express");
const admin = require("firebase-admin");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));


const serviceAccount = require("./serviceAccountKey.json");


admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  databaseURL: "https://vehicle-accident-system-7509c-default-rtdb.asia-southeast1.firebasedatabase.app"
});


const db = admin.database();

app.get("/", (req, res) => {
  res.send("GSM Firebase Bridge Server Running");
});

app.post("/upload", async (req, res) => {
  try {
    const data = req.body;

    if (!data.vehicleId) {
      return res.status(400).json({
        success: false,
        error: "vehicleId missing"
      });
    }

    const vehicleId = data.vehicleId;

    data.uploadMethod = "sim900a";
    data.serverTimestamp = Date.now();

    await db.ref(`/vehicles/${vehicleId}/current`).set(data);

    const eventRef = await db
      .ref(`/button_press_events/${vehicleId}`)
      .push(data);

    return res.status(200).json({
      success: true,
      message: "Data stored in Firebase",
      key: eventRef.key
    });

  } catch (error) {
    console.error("Upload error:", error);

    return res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});