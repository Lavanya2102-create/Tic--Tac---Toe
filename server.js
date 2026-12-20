import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import OpenAI from "openai"; // ✅ updated import

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY  // ✅ updated config
});

app.post("/chat", async (req, res) => {
  const { message } = req.body;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4",  // or "gpt-3.5-turbo"
      messages: [
        { role: "system", content: "You are a fun, helpful Tic Tac Toe bot created by Lavanya." },
        { role: "user", content: message }
      ]
    });

    const reply = completion.choices[0].message.content;
    res.json({ reply });

  } catch (err) {
    console.error("OpenAI error:", err);
    res.status(500).send("API Error");
  }
});

app.listen(3000, () => console.log("Bot server running on http://localhost:3000"));
