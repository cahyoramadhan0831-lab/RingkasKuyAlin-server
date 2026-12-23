require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({
        error: "Pesan belum diisi"
      });
    }

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "openrouter/free",
          messages: [
            {
              role: "system",
              content: "Kamu adalah asisten belajar bernama RingkasKuyAlin. Bantu mahasiswa memahami materi kuliah, membuat ringkasan, dan menjawab pertanyaan dengan bahasa Indonesia yang jelas dan mudah dipahami."
            },
            {
              role: "user",
              content: message
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Terjadi kesalahan dari layanan AI"
      });
    }

    res.json({
      reply: data.choices?.[0]?.message?.content || "AI belum memberikan jawaban."
    });

  } catch (error) {
    console.error("Kesalahan server:", error);

    res.status(500).json({
      error: "Server RingkasKuyAlin mengalami kesalahan."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server RingkasKuyAlin berjalan di port ${PORT}`);
});