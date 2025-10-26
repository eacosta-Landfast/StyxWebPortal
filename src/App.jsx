import './App.css'
import { AuthProvider } from './context/AuthContext'
import useAuth from './hooks/useAuth'
import Header from './components/Header'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Products from './pages/Products'
import Categories from './pages/Categories'
import CategoryPage from './pages/Category'
import ProductDetail from './pages/ProductDetail'
import Register from './pages/Register'

function LoadingOrError({ loading, error }) {
  return (
    <div className="container py-5">
      {loading ? (
        'Cargando sesión anónima...'
      ) : error ? (
        <span className="text-danger">Error: {error}</span>
      ) : null}
    </div>
  )
}

function AppContent() {
  const { loading, error } = useAuth() || {}

  return (
    <>
      <Header />
      <LoadingOrError loading={loading} error={error} />
      {!loading && !error && (
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/productos" element={<Products />} />
          <Route path="/categorias" element={<Categories />} />
          <Route path="/categoria/:id" element={<CategoryPage />} />
          <Route path="/producto/:id" element={<ProductDetail />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </>
  )
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
