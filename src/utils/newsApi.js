const API_KEY = import.meta.env.VITE_GNEWS_API_KEY;
const BASE_URL = 'https://gnews.io/api/v4/search';

export async function fetchGoldNews(maxResults = 5) {
    const params = new URLSearchParams({
        q: '黄金',
        lang: 'zh',
        max: maxResults,
        token: API_KEY,
        // sortby: 'publishedAt'
    });

    const url = `${BASE_URL}?${params.toString()}`;

    try{
        const response = await fetch(url);
        if(!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'failed to fetch news')
        }
        const data = await response.json();
        return data.articles || []
    } catch (error) {
        console.error('Error fetching news from GNews:',error)
        return []; // 出错时返回空数组，避免界面崩溃
    }
}