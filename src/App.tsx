import { Navigate, Route, Routes } from 'react-router-dom'
import SearchPostAndArticle from './pages/searchPostAndArticle'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Signup from './pages/Signup'
import Profile from './pages/Profile'
import Players from './pages/Players'
import GameDetail from './pages/GameDetail'
import GameList from './pages/GameList'
import Forum from './pages/Forum'
import ChatRoom from './pages/ChatRoom'
import Teams from './pages/Teams'
import TeamHomePage from './pages/TeamHomePage'
import SamplePostDetail from './pages/PostDetail'
import SendRead from './pages/sendPostsAndArticles'
import AdminModeration from './pages/AdminModeration'
import UserProfile from './pages/UserProfile'
import FollowerList from './pages/FollowerList'
import FollowingList from './pages/FollowingList'
import PrivateChat from './pages/PrivateChat'

import ArticleDetail from './pages/ArticleDetail'


function App() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-court-black text-white">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
    
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/scores/:gameId" element={<GameDetail />} />
        <Route path="/players" element={<Players />} />
        <Route path="/teams" element={<Teams />} />
        <Route path="/gameList" element={<GameList />} />
        <Route path="/forum" element={<Forum />} />
        <Route path="/forum/new" element={<SendRead />} />
        <Route path="/forum/:postId" element={<SamplePostDetail />} />
        <Route path="/articles/:articleId" element={<ArticleDetail />} />
        <Route path="/chat/:teamAbbr" element={<ChatRoom />} />
        <Route path="/dm/:otherUserId" element={<PrivateChat />} />
        <Route path="/team/:teamAbbr" element={<TeamHomePage />} />
        <Route path="/admin/moderation" element={<AdminModeration />} />
        <Route path="/userProfile/:userId" element={<UserProfile />} />
        <Route path="/followers/:userId" element={<FollowerList />} />
        <Route path="/following/:userId" element={<FollowingList />} />
        <Route path="/forum/searchPostAndArticle" element={<SearchPostAndArticle />} />
        

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}



export default App
