import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Modal, Form, Alert, Nav, Badge } from 'react-bootstrap';
import axios from 'axios';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState('cars');
  const [cars, setCars] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const [carForm, setCarForm] = useState({
    name: '',
    brand: '',
    model: '',
    year: '',
    price: '',
    image: '',
    description: '',
    available: true
  });

  useEffect(() => {
    fetchCars();
    fetchUsers();
    fetchBookings();
  }, []);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      headers: { Authorization: `Bearer ${token}` }
    };
  };

  const fetchCars = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/cars');
      setCars(response.data);
    } catch (error) {
      setError('Error fetching cars');
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/users', getAuthHeaders());
      setUsers(response.data);
    } catch (error) {
      setError('Error fetching users');
    }
  };

  const fetchBookings = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/bookings', getAuthHeaders());
      setBookings(response.data);
    } catch (error) {
      setError('Error fetching bookings');
    }
  };

  const handleCarSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (editingCar) {
        await axios.put(`http://localhost:5000/api/cars/${editingCar._id}`, carForm, getAuthHeaders());
        setSuccess('Car updated successfully!');
      } else {
        await axios.post('http://localhost:5000/api/cars', carForm, getAuthHeaders());
        setSuccess('Car added successfully!');
      }

      setShowModal(false);
      setEditingCar(null);
      setCarForm({
        name: '',
        brand: '',
        model: '',
        year: '',
        price: '',
        image: '',
        description: '',
        available: true
      });
      fetchCars();
    } catch (error) {
      setError(error.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEditCar = (car) => {
    setEditingCar(car);
    setCarForm({
      name: car.name,
      brand: car.brand,
      model: car.model,
      year: car.year.toString(),
      price: car.price.toString(),
      image: car.image,
      description: car.description,
      available: car.available
    });
    setShowModal(true);
  };

  const handleDeleteCar = async (carId) => {
    if (window.confirm('Are you sure you want to delete this car?')) {
      try {
        await axios.delete(`http://localhost:5000/api/cars/${carId}`, getAuthHeaders());
        setSuccess('Car deleted successfully!');
        fetchCars();
      } catch (error) {
        setError('Error deleting car');
      }
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`http://localhost:5000/api/users/${userId}`, getAuthHeaders());
        setSuccess('User deleted successfully!');
        fetchUsers();
      } catch (error) {
        setError('Error deleting user');
      }
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await axios.put(`http://localhost:5000/api/bookings/${bookingId}/status`, { status }, getAuthHeaders());
      setSuccess('Booking status updated successfully!');
      fetchBookings();
      fetchCars(); // Refresh cars to update availability
    } catch (error) {
      setError('Error updating booking status');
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

  const openAddCarModal = () => {
    setEditingCar(null);
    setCarForm({
      name: '',
      brand: '',
      model: '',
      year: '',
      price: '',
      image: '',
      description: '',
      available: true
    });
    setShowModal(true);
  };

  return (
    <Container className="py-5">
      <Row>
        <Col>
          <h2 className="mb-4">Admin Panel</h2>

          {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
          {success && <Alert variant="success" dismissible onClose={() => setSuccess('')}>{success}</Alert>}

          {/* Navigation Tabs */}
          <Nav variant="tabs" className="mb-4">
            <Nav.Item>
              <Nav.Link
                active={activeTab === 'cars'}
                onClick={() => setActiveTab('cars')}
              >
                Car Management
              </Nav.Link>
            </Nav.Item>
              {/*<Nav.Item>
             <Nav.Link
                active={activeTab === 'bookings'}
                onClick={() => setActiveTab('bookings')}
              >
                Booking Management
              </Nav.Link>
            </Nav.Item> */}
            <Nav.Item>
              <Nav.Link
                active={activeTab === 'users'}
                onClick={() => setActiveTab('users')}
              >
                User Management
              </Nav.Link>
            </Nav.Item>
          </Nav>

          {/* Car Management Tab */}
          {activeTab === 'cars' && (
            <Card>
              <Card.Header className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0">Manage Cars</h5>
                <Button variant="primary" onClick={openAddCarModal}>
                  Add New Car
                </Button>
              </Card.Header>
              <Card.Body>
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Name</th>
                      <th>Brand</th>
                      <th>Model</th>
                      <th>Year</th>
                      <th>Price/Day</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cars.map((car) => (
                      <tr key={car._id}>
                        <td>
                          <img
                            src={car.image}
                            alt={car.name}
                            style={{ width: '60px', height: '40px', objectFit: 'cover' }}
                            className="rounded"
                          />
                        </td>
                        <td>{car.name}</td>
                        <td>{car.brand}</td>
                        <td>{car.model}</td>
                        <td>{car.year}</td>
                        <td>${car.price}</td>
                        <td>
                          <span className={`badge ${car.available ? 'bg-success' : 'bg-danger'}`}>
                            {car.available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="me-2"
                            onClick={() => handleEditCar(car)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDeleteCar(car._id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}

          {/* Booking Management Tab */}
          {activeTab === 'bookings' && (
            <Card>
              <Card.Header>
                <h5 className="mb-0">Manage Bookings</h5>
              </Card.Header>
              <Card.Body>
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Booking ID</th>
                      <th>Customer</th>
                      <th>Car</th>
                      <th>Dates</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((booking) => (
                      <tr key={booking._id}>
                        <td>#{booking._id.slice(-8)}</td>
                        <td>
                          <div>
                            <strong>{booking.user.name}</strong><br />
                            <small className="text-muted">{booking.user.email}</small>
                          </div>
                        </td>
                        <td>
                          <div className="d-flex align-items-center">
                            <img
                              src={booking.car.image}
                              alt={booking.car.name}
                              style={{ width: '40px', height: '30px', objectFit: 'cover' }}
                              className="rounded me-2"
                            />
                            <div>
                              <small>{booking.car.brand} {booking.car.model}</small>
                            </div>
                          </div>
                        </td>
                        <td>
                          <small>
                            {formatDate(booking.startDate)}<br />
                            to {formatDate(booking.endDate)}<br />
                            ({booking.totalDays} days)
                          </small>
                        </td>
                        <td>${booking.totalAmount}</td>
                        <td>
                          <Badge bg={getStatusColor(booking.status)}>
                            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                          </Badge>
                        </td>
                        <td>
                          {booking.status === 'pending' && (
                            <>
                              <Button
                                variant="success"
                                size="sm"
                                className="me-1 mb-1"
                                onClick={() => handleUpdateBookingStatus(booking._id, 'confirmed')}
                              >
                                Confirm
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                className="mb-1"
                                onClick={() => handleUpdateBookingStatus(booking._id, 'cancelled')}
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                          {booking.status === 'confirmed' && (
                            <>
                              <Button
                                variant="primary"
                                size="sm"
                                className="me-1 mb-1"
                                onClick={() => handleUpdateBookingStatus(booking._id, 'active')}
                              >
                                Start Rental
                              </Button>
                              <Button
                                variant="danger"
                                size="sm"
                                className="mb-1"
                                onClick={() => handleUpdateBookingStatus(booking._id, 'cancelled')}
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                          {booking.status === 'active' && (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleUpdateBookingStatus(booking._id, 'completed')}
                            >
                              Complete
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
                {bookings.length === 0 && (
                  <div className="text-center py-4">
                    <p className="text-muted">No bookings found.</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}

          {/* User Management Tab */}
          {activeTab === 'users' && (
            <Card>
              <Card.Header>
                <h5 className="mb-0">Manage Users</h5>
              </Card.Header>
              <Card.Body>
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Role</th>
                      <th>Joined</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user._id}>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.phone}</td>
                        <td>
                          <span className={`badge ${user.isAdmin ? 'bg-warning text-dark' : 'bg-info'}`}>
                            {user.isAdmin ? 'Admin' : 'User'}
                          </span>
                        </td>
                        <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                        <td>
                          {!user.isAdmin && (
                            <Button
                              variant="outline-danger"
                              size="sm"
                              onClick={() => handleDeleteUser(user._id)}
                            >
                              Delete
                            </Button>
                          )}
                          
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>

      {/* Add/Edit Car Modal */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingCar ? 'Edit Car' : 'Add New Car'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleCarSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Car Name *</Form.Label>
                  <Form.Control
                    type="text"
                    value={carForm.name}
                    onChange={(e) => setCarForm({ ...carForm, name: e.target.value })}
                    required
                    placeholder="e.g., Economy Sedan"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Brand *</Form.Label>
                  <Form.Control
                    type="text"
                    value={carForm.brand}
                    onChange={(e) => setCarForm({ ...carForm, brand: e.target.value })}
                    required
                    placeholder="e.g., Toyota"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Model *</Form.Label>
                  <Form.Control
                    type="text"
                    value={carForm.model}
                    onChange={(e) => setCarForm({ ...carForm, model: e.target.value })}
                    required
                    placeholder="e.g., Camry"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Year *</Form.Label>
                  <Form.Control
                    type="number"
                    value={carForm.year}
                    onChange={(e) => setCarForm({ ...carForm, year: e.target.value })}
                    required
                    min="2000"
                    max="2025"
                    placeholder="e.g., 2023"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Price per Day ($) *</Form.Label>
                  <Form.Control
                    type="number"
                    value={carForm.price}
                    onChange={(e) => setCarForm({ ...carForm, price: e.target.value })}
                    required
                    min="1"
                    placeholder="e.g., 50"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Availability</Form.Label>
                  <Form.Select
                    value={carForm.available}
                    onChange={(e) => setCarForm({ ...carForm, available: e.target.value === 'true' })}
                  >
                    <option value="true">Available</option>
                    <option value="false">Not Available</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Image URL *</Form.Label>
              <Form.Control
                type="url"
                value={carForm.image}
                onChange={(e) => setCarForm({ ...carForm, image: e.target.value })}
                required
                placeholder="https://example.com/car-image.jpg"
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Description *</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={carForm.description}
                onChange={(e) => setCarForm({ ...carForm, description: e.target.value })}
                required
                placeholder="Describe the car features and specifications..."
              />
            </Form.Group>

            <div className="d-flex justify-content-end">
              <Button
                variant="secondary"
                className="me-2"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={loading}
              >
                {loading ? 'Saving...' : (editingCar ? 'Update Car' : 'Add Car')}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
};

export default AdminPanel;