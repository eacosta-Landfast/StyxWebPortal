import { useEffect, useState } from 'react'
import { Container, Row, Col, Card, Button, Spinner } from 'react-bootstrap'
import { fetchAllProducts, fetchProductImages } from '../api/products'
import { Link } from 'react-router-dom'

export default function Products() {
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        let mounted = true
        async function load() {
            setLoading(true)
            setError(null)
            try {
                const data = await fetchAllProducts()
                let list = Array.isArray(data) ? data : []
                // fetch first image for each product (concurrent but be careful with large lists)
                const withImages = await Promise.all(
                    list.map(async (p) => {
                        try {
                            const imgs = await fetchProductImages(p.id_producto ?? p.id)
                            const first = Array.isArray(imgs) && imgs.length > 0 ? (imgs[0].url || imgs[0].imagen || imgs[0].path || imgs[0]) : null
                            return { ...p, firstImage: first }
                        } catch {
                            return { ...p, firstImage: null }
                        }
                    })
                )
                if (mounted) setProducts(withImages)
            } catch (err) {
                if (mounted) setError(err?.message || 'Error cargando productos')
            } finally {
                if (mounted) setLoading(false)
            }
        }
        load()
        return () => { mounted = false }
    }, [])

    if (loading) return (
        <Container className="py-5 text-center">
            <Spinner animation="border" />
        </Container>
    )

    if (error) return (
        <Container className="py-5">
            <p className="text-danger">{error}</p>
        </Container>
    )

    return (
        <Container className="py-5">
            <h1>Productos</h1>
            <Row>
                {products.map((p) => (
                    <Col sm={6} md={4} lg={3} key={p.id_producto ?? p.id} className="mb-4">
                        <Card>
                            {p.imagen && <Card.Img variant="top" src={p.imagen} />}
                            <Card.Body>
                                <Card.Title>{p.nombre}</Card.Title>
                                <Card.Text>Ref: {p.referencia}</Card.Text>
                                <Card.Text>Precio: {p.precio ?? p.costo ?? '—'}</Card.Text>
                                <Button as={Link} to={`/producto/${p.id_producto ?? p.id}`} variant="primary">Ver</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                ))}
            </Row>
        </Container>
    )
}