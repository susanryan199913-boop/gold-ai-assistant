import { useState, useEffect } from 'react';
import { useChat } from '@ai-sdk/react';
import { fetchGoldNews } from './utils/newsApi';
import './App.css';

function App () {
  const { messages, append, isLoading } = useChat({
    api: '/api/chat',
  });
  const [input, setInput] = useState('');
  const [news, setNews] = useState([]);
  const [newLoading, setNewLoading] = useState(true);
  const [newsError, setNewsError] = useState('');
  const [isSending,setIsSending ] = useState(false);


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

 const isLoadingState = isLoading || isSending;

  const handleSubmit = async (e) =>{
    e.preventDefault();
    if(!input.trim() || isLoading || isSending) return;

    setIsSending(true);

    // 1.获取最新新闻
    const newsArticles = await fetchGoldNews(5);
    let newsContext = '';

    if (newsArticles.length > 0) {
      const newText = newsArticles.map((item,index) => {
        return `${index+1}.${item.title}-${item.description || '无摘要'}(来源：${item.source?.name || '未知'})`;
      }).join('\n');
      newsContext = `以下是关于黄金的最新新闻摘要（可能有一定延迟）：\n ${newText}\n\n`
    } else {
      newsContext = '当前没有获取到相关新闻。\n\n';
    }

    // 2.构造增强后的用户信息
    const enhenceMessage = `${newsContext}用户问题：${input}\n\n请基于上述新闻摘要回答问题。如果新闻中有相关信息，请引用新闻来源（例如“根据某报道”）；如果新闻中没有相关信息或新闻质量不可靠，你可以根据自己的知识回答。`;

    append({role:'user',content: enhenceMessage});
    setInput('');
    setIsSending(false);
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
          {isLoadingState && <div className='message ai'>🤖 AI 正在思考...</div>}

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