import { useState, useEffect } from 'react'

const API_URL = 'http://127.0.0.1:8000'

type Thread = { id: number; title: string; created_at: string; is_locked: boolean }
type Post = { id: number; thread_id: number; author_name: string; content: string; created_at: string }

function App() {
  const [threads, setThreads] = useState<Thread[]>([])
  const [selectedThread, setSelectedThread] = useState<Thread | null>(null)
  const [posts, setPosts] = useState<Post[]>([])
  const [newThreadTitle, setNewThreadTitle] = useState('')
  const [newPostContent, setNewPostContent] = useState('')
  const [newPostAuthor, setNewPostAuthor] = useState('匿名')

  
  useEffect(() => {
    fetchThreads()
  }, [])

  const fetchThreads = async () => {
    const res = await fetch(`${API_URL}/threads/`)
    const data = await res.json()
    setThreads(data)
  }

  const createThread = async () => {
    if (!newThreadTitle) return
    await fetch(`${API_URL}/threads/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newThreadTitle })
    })
    setNewThreadTitle('')
    fetchThreads()
  }

  const fetchPosts = async (threadId: number) => {
    const res = await fetch(`${API_URL}/threads/${threadId}/posts/`)
    const data = await res.json()
    setPosts(data)
  }

  const selectThread = (thread: Thread) => {
    setSelectedThread(thread)
    fetchPosts(thread.id)
  }

  const createPost = async () => {
    if (!selectedThread || !newPostContent) return
    await fetch(`${API_URL}/threads/${selectedThread.id}/posts/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author_name: newPostAuthor, content: newPostContent })
    })
    setNewPostContent('')
    fetchPosts(selectedThread.id)
  }

  return (
    <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <h1>簡易掲示板</h1>
      
      {!selectedThread ? (
        <div>
          <h2>スレッド一覧</h2>
          <div style={{ marginBottom: '20px' }}>
            <input 
              value={newThreadTitle} 
              onChange={e => setNewThreadTitle(e.target.value)} 
              placeholder="新しいスレッドのタイトル" 
              style={{ padding: '5px', marginRight: '5px', width: '300px' }}
            />
            <button onClick={createThread} style={{ padding: '5px 15px' }}>スレッド作成</button>
          </div>
          <ul style={{ listStyleType: 'none', padding: 0 }}>
            {threads.map(t => (
              <li 
                key={t.id} 
                style={{ padding: '10px', border: '1px solid #ccc', marginBottom: '10px', cursor: 'pointer', backgroundColor: '#f9f9f9' }} 
                onClick={() => selectThread(t)}
              >
                <strong>[ID: {t.id}] {t.title}</strong> <small style={{ color: '#666' }}>({new Date(t.created_at).toLocaleString()})</small>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div>
          <button onClick={() => setSelectedThread(null)} style={{ marginBottom: '15px' }}>← スレッド一覧に戻る</button>
          <h2>[ID: {selectedThread.id}] {selectedThread.title}</h2>
          
          <div style={{ border: '1px solid #ccc', padding: '15px', minHeight: '300px', marginBottom: '20px', backgroundColor: '#fafafa' }}>
            {posts.length === 0 ? <p>まだ投稿がありません。</p> : posts.map((p, index) => (
  <div key={p.id} style={{ borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '10px' }}>
    <span style={{ fontWeight: 'bold', marginRight: '10px' }}>{index + 1}</span>
    <span style={{ fontWeight: 'bold', color: '#0056b3' }}>{p.author_name}</span> 
    <small style={{ color: '#999', marginLeft: '10px' }}>{new Date(p.created_at).toLocaleString()}</small>
    <p style={{ marginTop: '5px', whiteSpace: 'pre-wrap' }}>{p.content}</p>
  </div>
))}
          </div>

          <h3>新規投稿</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '400px' }}>
            <input 
              value={newPostAuthor} 
              onChange={e => setNewPostAuthor(e.target.value)} 
              placeholder="名前" 
              style={{ padding: '5px' }}
            />
            <textarea 
              value={newPostContent} 
              onChange={e => setNewPostContent(e.target.value)} 
              placeholder="本文を入力" 
              rows={4} 
              style={{ padding: '5px' }} 
            />
            <button onClick={createPost} style={{ padding: '10px' }}>書き込む</button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App