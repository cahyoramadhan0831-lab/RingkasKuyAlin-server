module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Gunakan metode POST"
    });
  }

  try {
    const { message } = req.body || {};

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

    return res.status(200).json({
      reply: data.choices?.[0]?.message?.content ||
        "AI belum memberikan jawaban."
    });

  } catch (error) {
    console.error("Kesalahan server:", error);

    return res.status(500).json({
      error: "Server RingkasKuyAlin mengalami kesalahan."
    });
  }
};