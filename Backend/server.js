require("dotenv").config();

const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../Frontend")));

app.post("/chat", async (req, res) => {

    try {

        const userMessage = req.body.message;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {

            method: "POST",

            headers: {
                "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                model: "openai/gpt-3.5-turbo",

                messages: [
                    {
                        role: "system",
                        content: "You are a helpful mental health support chatbot. Be calm and supportive."
                    },
                    {
                        role: "user",
                        content: userMessage
                    }
                ]

            })

        });

        const data = await response.json();

        console.log(data); // optional (debug)

        const reply = data.choices[0].message.content;

        res.json({ reply });

    } catch (error) {

        console.error(error);

        res.json({
            reply: "Sorry, I am having trouble responding right now."
        });

    }

});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});