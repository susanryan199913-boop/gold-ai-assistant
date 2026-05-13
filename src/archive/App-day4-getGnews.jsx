import { useState, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { fetchGoldNews } from './utils/newsApi';
import './App.css';

function App () {
  const { messages, sendMessage, status } = useChat({
    api: '/api/chat',
  });
  const [input, setInput] = useState('');
  const [news, setNews] = useState([]);
  const [newLoading, setNewLoading] = useState(true);
  const [newsError, setNewsError] = useState('');

  // 组件挂载时获取新闻

useEffect(() => {
  async function loadNews() {
    setNewLoading(true);
    const articles = await fetchGoldNews(5);
    if (articles.length === 0) {
      setNewsError('无法加载新闻，请检查API Key 或网络');
    } else {
      setNews(articles);
    }
    setNewLoading(false);
  }
  loadNews();
},[]); // 空依赖数组，只在组件首次渲染时执行

const isLoading = status === 'streaming' || status === 'submitted';

const handleSubmit = (e) =>{
  e.preventDefault();
  if(!input.trim()) return;
  sendMessage({role:'user',content:input});
  setInput('');
};

return (
  <div className='app-container'>
    {/* 聊天区域 */}
    <div className='chat-container'>
      <div className='messages'>
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.role}`}>
            <strong>{message.role === 'user' ? '👤 我' : '🤖 AI'}</strong>
            <div>{message.content}</div>
          </div>
        ))}
        {isLoading && <div className='message ai'>🤖 AI 正在思考...</div>}

        <form onSubmit={handleSubmit}>
          <input
            type='text'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='输入消息...'
            disabled={isLoading}
          />
          <button type='submit' disabled={isLoading}>发送</button>
        </form>
      </div>
    </div>
    {/* 右侧新闻边栏 */}
    <div className='news-sidebar'>
      <h3>📰 黄金新闻</h3>
      {newLoading && <p>加载中...</p>}
      {newsError && <p style={{ color: 'red' }}>{newsError}</p>}
      {!newLoading && !newsError && (
        <ul>
          {news.map((articles,idx) => (
            <li key={idx}>
              <a href={articles.url} target='_blank' rel='noopener noreferrer'>
                {articles.title}
              </a>
              <p>{articles.description}</p>
            </li>
          ))}
        </ul>
      ) }
    </div>
  </div>
);
}

export default App;