import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Badge, Button, Alert, Modal } from 'react-bootstrap';
import axios from 'axios';

const MyBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancellingBooking, setCancellingBooking] = useState(null);

    useEffect(() => {
        fetchBookings();
    }, []);

    const getAuthHeaders = () => {
        const token = localStorage.getItem('token');
        return {
            headers: { Authorization: `Bearer ${token}` }
        };
    };

    const fetchBookings = async () => {
        try {
            const response = await axios.get('http://localhost:5000/api/bookings', getAuthHeaders());
            setBookings(response.data);
            setLoading(false);
        } catch (error) {
            setError('Error fetching bookings');
            setLoading(false);
        }
    };

    const handleCancelBooking = async () => {
        if (!cancellingBooking) return;

        try {
            await axios.delete(`http://localhost:5000/api/bookings/${cancellingBooking._id}`, getAuthHeaders());
            setSuccess('Booking cancelled successfully!');
            setShowCancelModal(false);
            setCancellingBooking(null);
            fetchBookings();
        } catch (error) {
            setError(error.response?.data?.message || 'Error cancelling booking');
            setShowCancelModal(false);
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            pending: 'warning',
            confirmed: 'info',
            active: 'success',
            completed: 'secondary',
            cancelled: 'danger'
        };
        return colors[status] || 'secondary';
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <Container className="py-5">
                <div className="text-center">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            </Container>
        );
    }

    return (
        <Container className="py-5">
            <h2 className="mb-4">My Bookings</h2>

            {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

            {bookings.length === 0 ? (
                <div className="text-center py-5">
                    <h4>No bookings found</h4>
                    <p className="text-muted">You haven't made any car reservations yet.</p>
                    <Button variant="primary" href="/">Browse Cars</Button>
                </div>
            ) : (
                <Row>
                    {bookings?.map((booking) => (
                        <Col lg={6} key={booking._id} className="mb-4">
                            <Card className="h-100 shadow-sm">
                                <Card.Body>
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        {/* <h5 className="mb-0">{booking.car.brand} {booking.car.model}</h5> */}
                                        <Badge bg={getStatusColor(booking.status)}>
                                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                                        </Badge>
                                    </div>

                                    <Row className="mb-3">
                                        {/* <Col md={4}>
                                            <img
                                                src={booking?.car?.image}
                                                alt={booking.car.name}
                                                className="img-fluid rounded"
                                                style={{ height: '80px', objectFit: 'cover', width: '100%' }}
                                            />
                                        </Col> */}
                                        <Col md={8}>
                                            <p className="text-muted mb-1">{booking?.car?.name}</p>
                                            <p className="mb-1"><strong>Booking ID:</strong> #{booking._id.slice(-8)}</p>
                                            <p className="mb-0"><strong>Total:</strong> ${booking.totalAmount}</p>
                                        </Col>
                                    </Row>

                                    <hr />

                                    <Row className="mb-2">
                                        <Col><strong>Pickup:</strong></Col>
                                        <Col>{formatDate(booking.startDate)}</Col>
                                    </Row>
                                    <Row className="mb-2">
                                        <Col><strong>Return:</strong></Col>
                                        <Col>{formatDate(booking.endDate)}</Col>
                                    </Row>
                                    <Row className="mb-2">
                                        <Col><strong>Duration:</strong></Col>
                                        <Col>{booking.totalDays} days</Col>
                                    </Row>
                                    <Row className="mb-2">
                                        <Col><strong>Pickup Location:</strong></Col>
                                        <Col>{booking.pickupLocation}</Col>
                                    </Row>
                                    <Row className="mb-2">
                                        <Col><strong>Drop-off Location:</strong></Col>
                                        <Col>{booking.dropoffLocation}</Col>
                                    </Row>
                                    <Row className="mb-2">
                                        <Col><strong>Contact:</strong></Col>
                                        <Col>{booking.contactNumber}</Col>
                                    </Row>

                                    {booking.specialRequests && (
                                        <Row className="mb-2">
                                            <Col><strong>Special Requests:</strong></Col>
                                            <Col>{booking.specialRequests}</Col>
                                        </Row>
                                    )}

                                    <hr />

                                    <div className="d-flex justify-content-between align-items-center">
                                        <small className="text-muted">
                                            Booked on {formatDate(booking.createdAt)}
                                        </small>

                                        {['pending', 'confirmed'].includes(booking.status) && (
                                            <Button
                                                variant="outline-danger"
                                                size="sm"
                                                onClick={() => {
                                                    setCancellingBooking(booking);
                                                    setShowCancelModal(true);
                                                }}
                                            >
                                                Cancel Booking
                                            </Button>
                                        )}
                                    </div>
                                </Card.Body>
                            </Card>
                        </Col>
                    ))}
                </Row>
            )}

            {/* Cancel Confirmation Modal */}
            <Modal show={showCancelModal} onHide={() => setShowCancelModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Cancel Booking</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {cancellingBooking && (
                        <div>
                            <p>Are you sure you want to cancel this booking?</p>
                            <div className="bg-light p-3 rounded">
                                <strong>{cancellingBooking.car.brand} {cancellingBooking.car.model}</strong><br />
                                <small>
                                    {formatDate(cancellingBooking.startDate)} - {formatDate(cancellingBooking.endDate)}
                                    <br />
                                    Total: ${cancellingBooking.totalAmount}
                                </small>
                            </div>
                            <p className="mt-3 text-muted">
                                <small>Note: Cancellation policies may apply depending on the timing of your cancellation.</small>
                            </p>
                        </div>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowCancelModal(false)}>
                        Keep Booking
                    </Button>
                    <Button variant="danger" onClick={handleCancelBooking}>
                        Cancel Booking
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default MyBookings;