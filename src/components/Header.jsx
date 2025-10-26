import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import useAuth from '../hooks/useAuth'
import { fetchCategories } from '../api/categories'
import '../styles/navbar.css'

export default function Header() {
    const { isAuthenticated, loading, logout } = useAuth()
    const [categories, setCategories] = useState([])
    const [catLoading, setCatLoading] = useState(false)
    const [catError, setCatError] = useState(null)
    const location = useLocation()

    useEffect(() => {
        let mounted = true
        async function load() {
            setCatLoading(true)
            setCatError(null)
            try {
                const data = await fetchCategories()
                if (mounted) setCategories(Array.isArray(data) ? data : [])
            } catch (err) {
                if (mounted) setCatError(err?.message || 'Error cargando categorías')
            } finally {
                if (mounted) setCatLoading(false)
            }
        }
        load()
        return () => { mounted = false }
    }, [])

    return (
        <Navbar expand="lg" className="bg-body-tertiary">
            <Container>
                <Navbar.Brand as={Link} to="/">Styx Web Portal</Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link as={NavLink} to="/">Inicio</Nav.Link>
                        <Nav.Link as={NavLink} to="/productos">Productos</Nav.Link>
                        <Nav.Link as={NavLink} to="/register">Registro</Nav.Link>
                        {/* Categorías dinámicas desde API */}
                        <NavDropdown title="Categorías" id="categoria-nav-dropdown">
                            {catLoading && <NavDropdown.Item>Cargando...</NavDropdown.Item>}
                            {catError && <NavDropdown.Item className="text-danger">{catError}</NavDropdown.Item>}
                            {!catLoading && !catError && categories.length === 0 && (
                                <NavDropdown.Item>No hay categorías</NavDropdown.Item>
                            )}
                            {!catLoading && !catError && categories.map((c) => {
                                const catId = c.id_categoria ?? c.id
                                const to = `/categoria/${catId}`
                                const active = location.pathname === to || location.pathname.startsWith(to + '/')
                                return (
                                    <NavDropdown.Item
                                        key={catId}
                                        as={Link}
                                        to={to}
                                        className={active ? 'active' : ''}
                                    >
                                        {c.nombre}
                                    </NavDropdown.Item>
                                )
                            })}
                        </NavDropdown>
                    </Nav>
                    <Nav>
                        <span className={`auth-status me-2 ${isAuthenticated() ? 'authenticated' : ''}`}>
                            {loading ? 'Cargando...' : (isAuthenticated() ? 'Autenticado' : 'No autenticado')}
                        </span>
                        <NavDropdown title="Usuario" id="user-nav-dropdown" align="end" className="user-menu">
                            <NavDropdown.Item as={Link} to="/perfil">Mi Perfil</NavDropdown.Item>
                            <NavDropdown.Item as={Link} to="/pedidos">Mis Pedidos</NavDropdown.Item>
                            <NavDropdown.Divider />
                            <NavDropdown.Item onClick={logout}>Cerrar Sesión</NavDropdown.Item>
                        </NavDropdown>
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    )
}