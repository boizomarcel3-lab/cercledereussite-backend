import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { OpenAI } from 'openai'

dotenv.config()
const app = express()
app.use(cors())
app.use(express.json())

const OPENAI_KEY = process.env.OPENAI_API_KEY || ''
const MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini'

let client = null
if(OPENAI_KEY) client = new OpenAI({ apiKey: OPENAI_KEY })

import agents from './agents.js'

// simple demo replies when no API key provided
const demoReply = (agent, message) => {
  return `Réponse demo de ${agent.name} : Merci pour votre question sur "${message}". Voici un conseil court et pratique.`
}

app.post('/api/chat', async (req, res) => {
  try{
    const { agentName, message } = req.body
    const agent = agents[agentName] || agents['entrepreneur']
    if(!client){
      // no OpenAI key — return demo reply
      return res.json({ reply: demoReply(agent, message) })
    }
    // call OpenAI
    const resp = await client.chat.completions.create({
      model: MODEL,
      messages: [
        { role: 'system', content: agent.instruction },
        { role: 'user', content: message }
      ],
      max_tokens: 600
    })
    const reply = resp.choices?.[0]?.message?.content || 'Pas de réponse.'
    res.json({ reply })
  }catch(e){
    console.error(e)
    res.status(500).json({ error: e.message })
  }
})

const PORT = process.env.PORT || 5000
app.listen(PORT, ()=> console.log(`Server running on port ${PORT}`))
