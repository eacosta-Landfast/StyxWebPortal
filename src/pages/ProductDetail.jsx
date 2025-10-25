import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Container, Row, Col, Card, Spinner, Alert, Button, Carousel } from 'react-bootstrap'
import { fetchProductById, fetchProductImages } from '../api/products'

export default function ProductDetail() {
    const { id } = useParams()
    const [product, setProduct] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [images, setImages] = useState([])

    useEffect(() => {
        let mounted = true
        async function load() {
            setLoading(true)
            setError(null)
            try {
                const p = await fetchProductById(id)
                let imgs = []
                if (p && (p.id_producto || p.id)) {
                    imgs = await fetchProductImages(p.id_producto ?? p.id)
                }
                if (mounted) {
                    setProduct(p)
                    setImages(Array.isArray(imgs) ? imgs : [])
                }
            } catch (err) {
                if (mounted) setError(err?.message || 'Error cargando producto')
            } finally {
                if (mounted) setLoading(false)
            }
        }
        load()
        return () => { mounted = false }
    }, [id])

    if (loading) return (
        <Container className="py-5 text-center">
            <Spinner animation="border" />
        </Container>
    )

    if (error) return (
        <Container className="py-5">
            <Alert variant="danger">{error}</Alert>
        </Container>
    )

    if (!product) return (
        <Container className="py-5">
            <Alert variant="warning">Producto no encontrado</Alert>
        </Container>
    )

    return (
        <Container className="py-5">
            <Row>
                <Col md={4}>
                    {images && images.length > 0 ? (
                        <Carousel variant="dark">
                            {images.map((img, idx) => {
                                // img can be object or string; try common fields
                                const src = img?.url || img?.imagen || img?.path || img || ''
                                return (
                                    <Carousel.Item key={idx}>
                                        <img className="d-block w-100" src={src} alt={product.nombre} />
                                    </Carousel.Item>
                                )
                            })}
                        </Carousel>
                    ) : (
                        product.imagen && <Card.Img src={product.imagen} alt={product.nombre} />
                    )}
                </Col>
                <Col md={8}>
                    <h2>{product.nombre}</h2>
                    <p>{product.referencia}</p>
                    <h4>Precio: {product.precio ?? product.costo ?? '—'}</h4>
                    <p>Categoria: {product.id_categoria}</p>
                    <Button variant="primary">Añadir al carrito</Button>
                </Col>
            </Row>
        </Container>
    )
}
