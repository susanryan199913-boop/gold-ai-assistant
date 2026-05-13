// server.js
import express from 'express'
import cors from 'cors'
import { streamText } from 'ai'
import { createOpenAI } from '@ai-sdk/openai'
import dotenv from 'dotenv'

dotenv.config({path: '.env.local'});

const app = express();
app.use(cors());

// express.json() 
// 将http请求的正文解析为json数据，挂载在req.body上，不写则req.body为空，无法获取messages
app.use(express.json());

// 创建 OpenAI 兼容客户端，指向DeepSeek
const deepseek = createOpenAI({
  baseURL: 'https://api.deepseek.com/v1',
  apiKey: process.env.VITE_DEEPSEEK_API_KEY,
});

app.post('/api/chat',async (req, res) => {
  try{
    const {  messages } = req.body;
    const result = await streamText({
      model: deepseek('deepseek-chat'),
      messages: messages,
    });
    // pipeDataStreamToResponse作用：
    // 1.发送：设置SSE专属通道：自动设置正确的HTTP响应头，告诉浏览器要开始推数据了； 
    // 2.翻译：转发和格式化数据：把从AI模型接收到的数据包装成前端useChat能够识别的标准SSE格式，再实时推送给浏览器
    result.pipeDataStreamToResponse(res); 
  }catch(error) {
    res.status(500).json({error: 'Internal Server Error'})
  }
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`✅ 代理服务器运行在 http://localhost:${PORT}`)
})