import { useState } from 'react'
import { Container, Form, Button, Alert, Row, Col, Spinner } from 'react-bootstrap'
import { registerUser } from '../api/users'
import { useNavigate } from 'react-router-dom'

export default function Register() {
    const [form, setForm] = useState({
        nombre: 'Visitante',
        correo: '',
        telefono: '',
        tipoDoc: 'CC',
        numeroDoc: '',
        direccion: '',
        contrasena: '',
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const [success, setSuccess] = useState(null)
    const navigate = useNavigate()

    function handleChange(e) {
        const { name, value } = e.target
        setForm((s) => ({ ...s, [name]: value }))
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setError(null)
        setSuccess(null)

        // basic validation
        if (!form.correo || !form.contrasena || !form.numeroDoc) {
            setError('Por favor completa los campos requeridos: correo, contraseña, número de documento')
            return
        }

        const payload = {
            nombre: form.nombre,
            correo: form.correo,
            telefono: form.telefono,
            idRol: 2, // forced role id per requirement (not shown in form)
            tipoDoc: form.tipoDoc,
            numeroDoc: form.numeroDoc,
            direccion: form.direccion,
            contrasena: form.contrasena,
        }

        try {
            setLoading(true)
            await registerUser(payload)
            setSuccess('Registro exitoso')
            // optionally redirect to login or home after short delay
            setTimeout(() => navigate('/'), 1200)
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || 'Error registrando usuario')
        } finally {
            setLoading(false)
        }
    }

    return (
        <Container className="py-5">
            <h2>Registro</h2>
            {error && <Alert variant="danger">{error}</Alert>}
            {success && <Alert variant="success">{success}</Alert>}

            <Form onSubmit={handleSubmit}>
                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3" controlId="nombre">
                            <Form.Label>Nombre</Form.Label>
                            <Form.Control name="nombre" value={form.nombre} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="correo">
                            <Form.Label>Correo</Form.Label>
                            <Form.Control type="email" name="correo" value={form.correo} onChange={handleChange} required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="telefono">
                            <Form.Label>Teléfono</Form.Label>
                            <Form.Control name="telefono" value={form.telefono} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="tipoDoc">
                            <Form.Label>Tipo Documento</Form.Label>
                            <Form.Select name="tipoDoc" value={form.tipoDoc} onChange={handleChange}>
                                <option value="CC">CC</option>
                                <option value="TI">TI</option>
                                <option value="CE">CE</option>
                            </Form.Select>
                        </Form.Group>
                    </Col>

                    <Col md={6}>
                        <Form.Group className="mb-3" controlId="numeroDoc">
                            <Form.Label>Número Documento</Form.Label>
                            <Form.Control name="numeroDoc" value={form.numeroDoc} onChange={handleChange} required />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="direccion">
                            <Form.Label>Dirección</Form.Label>
                            <Form.Control name="direccion" value={form.direccion} onChange={handleChange} />
                        </Form.Group>

                        <Form.Group className="mb-3" controlId="contrasena">
                            <Form.Label>Contraseña</Form.Label>
                            <Form.Control type="password" name="contrasena" value={form.contrasena} onChange={handleChange} required />
                        </Form.Group>
                    </Col>
                </Row>

                <div className="d-flex gap-2">
                    <Button variant="primary" type="submit" disabled={loading}>
                        {loading ? <><Spinner animation="border" size="sm" /> Registrando...</> : 'Registrarse'}
                    </Button>
                    <Button variant="secondary" type="button" onClick={() => { /* reset form */ setForm({ nombre: 'Visitante', correo: '', telefono: '', tipoDoc: 'CC', numeroDoc: '', direccion: '', contrasena: '' }) }}>
                        Limpiar
                    </Button>
                </div>
            </Form>
        </Container>
    )
}
