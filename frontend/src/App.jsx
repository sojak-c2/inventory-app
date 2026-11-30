import { useCallback, useEffect, useState } from 'react'

// import InventoryTable from './components/InventoryTable'
import AllItemsPage from './pages/AllItemsPage'
import NavigationBar from './components/NavigationBar'
import MyItemsPage from './pages/MyItemsPage'
import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'

const API_BASE = "http://localhost:5005/api";

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const checkSession = useCallback(async () => {
    try {
      const response = await fetch(`${API_BASE}/me`, {
        credentials: "include",
      });
      if (!response.ok) {
        setCurrentUser(null);
        return;
      }
      const data = await response.json();
      setCurrentUser(data.user ?? null);
    } catch (err) {
      console.error("Session check error:", err.message);
      setCurrentUser(null);
    } finally {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE}/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch (err) {
      console.error("Logout error:", err.message);
    } finally {
      setCurrentUser(null);
    }
  };

  return (
    <>

      <h1 className='app-title text-center mt-5'>INVENTORY MANAGER</h1>

    
      <BrowserRouter>
        <NavigationBar 
          currentUser={currentUser}
          onAuthSuccess={(user) => setCurrentUser(user)}
          onLogout={handleLogout}
        />
        <Routes>
          <Route path="/" element={<AllItemsPage currentUser={currentUser}/>} />
          <Route path='/my-items' element={<MyItemsPage currentUserId={currentUser?.user_id} authChecked={authChecked} />} />
        </Routes>
      </BrowserRouter>

      
    </>
  )
};

export default App
