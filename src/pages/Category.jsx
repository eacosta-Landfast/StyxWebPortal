import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Container, Row, Col, Card, Spinner, Alert } from 'react-bootstrap'
import { fetchProductsByCategory } from '../api/products'
import { fetchCategories } from '../api/categories'

export default function CategoryPage() {
    const { id } = useParams()
    const [products, setProducts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [categoryName, setCategoryName] = useState('')

    useEffect(() => {
        let mounted = true

        async function load() {
            setLoading(true)
            setError(null)
            try {
                const [prods, cats] = await Promise.all([
                    fetchProductsByCategory(id),
                    fetchCategories(),
                ])
                if (!mounted) return
                setProducts(Array.isArray(prods) ? prods : [])
                const cat = (cats || []).find((c) => String(c.id_categoria ?? c.id) === String(id))
                setCategoryName(cat?.nombre || `Categoría ${id}`)
            } catch (err) {
                if (mounted) setError(err?.message || 'Error cargando productos')
            } finally {
                if (mounted) setLoading(false)
            }
        }

        load()

        return () => {
            mounted = false
        }
    }, [id])

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <Spinner animation="border" />
            </Container>
        )
    }

    if (error) {
        return (
            <Container className="py-5">
                <Alert variant="danger">{error}</Alert>
            </Container>
        )
    }

    return (
        <Container className="py-5">
            <h2>{categoryName}</h2>
            {products.length === 0 ? (
                <p>No se encontraron productos en esta categoría.</p>
            ) : (
                <Row>
                    {products.map((p) => (
                        <Col sm={6} md={4} lg={3} key={p.id_producto ?? p.id} className="mb-4">
                            <Card>
                                {p.imagen && <Card.Img variant="top" src={p.imagen} />}
                                <Card.Body>
                                    <Card.Title>{p.nombre || p.titulo || 'Producto'}</Card.Title>
                                    <Card.Text>{p.descripcion || ''}</Card.Text>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}
        </Container>
    )
}
