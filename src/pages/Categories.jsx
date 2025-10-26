import { useEffect, useState } from 'react'
import { Container, Accordion, Spinner, Row, Col, Card, Alert } from 'react-bootstrap'
import { fetchCategories } from '../api/categories'
import { fetchProductsByCategory } from '../api/products'
import { Link } from 'react-router-dom'

export default function Categories() {
    const [categories, setCategories] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // productsByCat: { [catId]: { loading, error, products } }
    const [productsByCat, setProductsByCat] = useState({})

    useEffect(() => {
        let mounted = true
        async function load() {
            setLoading(true)
            setError(null)
            try {
                const data = await fetchCategories()
                if (mounted) setCategories(Array.isArray(data) ? data : [])
            } catch (err) {
                if (mounted) setError(err?.message || 'Error cargando categorías')
            } finally {
                if (mounted) setLoading(false)
            }
        }
        load()
        return () => { mounted = false }
    }, [])

    async function loadProductsForCategory(catId) {
        if (!catId) return
        // if already loaded, do nothing
        const current = productsByCat[catId]
        if (current && (current.products || current.loading)) return

        // set loading
        setProductsByCat((s) => ({ ...s, [catId]: { loading: true, error: null, products: [] } }))
        try {
            const prods = await fetchProductsByCategory(catId)
            setProductsByCat((s) => ({ ...s, [catId]: { loading: false, error: null, products: Array.isArray(prods) ? prods : [] } }))
        } catch (err) {
            setProductsByCat((s) => ({ ...s, [catId]: { loading: false, error: err?.message || 'Error cargando productos', products: [] } }))
        }
    }

    if (loading) return (
        <Container className="py-5 text-center"><Spinner animation="border" /></Container>
    )

    if (error) return (
        <Container className="py-5"><Alert variant="danger">{error}</Alert></Container>
    )

    return (
        <Container className="py-5">
            <h1>Categorías</h1>
            {categories.length === 0 ? (
                <p>No se encontraron categorías.</p>
            ) : (
                <Accordion defaultActiveKey="">
                    {categories.map((cat) => {
                        const id = String(cat.id_categoria ?? cat.id)
                        const state = productsByCat[id] || {}
                        return (
                            <Accordion.Item eventKey={id} key={id}>
                                <Accordion.Header onClick={() => loadProductsForCategory(id)}>{cat.nombre}</Accordion.Header>
                                <Accordion.Body>
                                    {state.loading ? (
                                        <div className="text-center"><Spinner animation="border" /></div>
                                    ) : state.error ? (
                                        <Alert variant="danger">{state.error}</Alert>
                                    ) : (state.products && state.products.length > 0) ? (
                                        <Row>
                                            {state.products.map((p) => (
                                                <Col sm={6} md={4} lg={3} key={p.id_producto ?? p.id} className="mb-3">
                                                    <Card>
                                                        {p.imagen && <Card.Img variant="top" src={p.imagen} />}
                                                        <Card.Body>
                                                            <Card.Title>{p.nombre}</Card.Title>
                                                            <Card.Text>Ref: {p.referencia}</Card.Text>
                                                            <Card.Text>Precio: {p.precio ?? p.costo ?? '—'}</Card.Text>
                                                            <Card.Link as={Link} to={`/producto/${p.id_producto ?? p.id}`}>Ver</Card.Link>
                                                        </Card.Body>
                                                    </Card>
                                                </Col>
                                            ))}
                                        </Row>
                                    ) : (
                                        <p>No hay productos en esta categoría.</p>
                                    )}
                                </Accordion.Body>
                            </Accordion.Item>
                        )
                    })}
                </Accordion>
            )}
        </Container>
    )
}