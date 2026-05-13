// 第二天的非流式版本
import { useState } from 'react';

function App() {
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleClick = async () => {
    // 重置状态
    setResponse('');
    setError('');
    setLoading(true);

    // 固定的用户消息
    const userMessage = '介绍黄金投资的三种主要方式';

    try {
      const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${import.meta.env.VITE_DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',      // 使用的模型
          messages: [
            { role: 'user', content: userMessage }
          ],
          stream: false,               // 非流式，一次返回完整结果
        }),
      });

      // 检查 HTTP 状态码
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error?.message || '请求失败');
      }

      const data = await res.json();
      // 提取 AI 回复内容
      const aiMessage = data.choices[0].message.content;
      setResponse(aiMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <button onClick={handleClick} disabled={loading}>
        {loading ? '加载中...' : '介绍黄金投资'}
      </button>
      {error && (
        <p style={{ color: 'red', marginTop: '16px' }}>
          错误: {error}
        </p>
      )}
      {response && (
        <div style={{ marginTop: '20px', whiteSpace: 'pre-wrap' }}>
          <strong>AI 回复：</strong>
          <p>{response}</p>
        </div>
      )}
    </div>
  );
}

export default App;