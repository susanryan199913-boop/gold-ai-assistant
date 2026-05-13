// 第三天：流式输出 和 hook：useChat
import './App.css';
import { useChat } from '@ai-sdk/react';

function App() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
    api: '/api/chat',   // 请求会通过 Vite 代理转发
  });

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((message) => (
          <div key={message.id} className={`message ${message.role}`}>
            <strong>{message.role === 'user' ? '👤 我' : '🤖 AI'}</strong>
            <div>{message.content}</div>
          </div>
        ))}
        {isLoading && <div className="message ai">🤖 AI 正在思考...</div>}
        {error && <div className="error">❌ 错误：{error.message}</div>}
      </div>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={handleInputChange}
          placeholder="输入消息..."
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? '发送中' : '发送'}
        </button>
      </form>
    </div>
  );
}

export default App;