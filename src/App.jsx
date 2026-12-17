
import { useEffect, useState } from 'react'
import './App.css'

const API = 'http://localhost:5000'


function App() {
  const [isLogin, setIsLogin] = useState(true)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('user')
  const [message, setMessage] = useState('')
  const [user, setUser] = useState(null)

  const [search, setSearch] = useState('')
  const [properties, setProperties] = useState([])
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingProperty, setEditingProperty] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // PROPERTY FILTER STATES
  const [filterLocation, setFilterLocation] = useState('')
  const [filterType, setFilterType] = useState('')
  const [minRent, setMinRent] = useState('')
  const [maxRent, setMaxRent] = useState('')
  const [sortPrice, setSortPrice] = useState('')

  const [title, setTitle] = useState('')
  const [location, setLocation] = useState('')
  const [rent, setRent] = useState('')
  const [type, setType] = useState('House')
  const [description, setDescription] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  // ADMIN DASHBOARD STATES
  const [adminStats, setAdminStats] = useState(null)
const [pendingOwners, setPendingOwners] = useState([])
const [adminUsers, setAdminUsers] = useState([])
const [adminLoading, setAdminLoading] = useState(false)
const [adminError, setAdminError] = useState('')

  const userId = user?._id || user?.id

  const token = localStorage.getItem('token')

const authHeaders = {
  Authorization: `Bearer ${token}`
}

  // FETCH PROPERTIES
  const fetchProperties = async () => {
    try {
      const response = await fetch(`${API}/api/properties`)

      if (!response.ok) {
        throw new Error('Unable to load properties')
      }

      const data = await response.json()

      const serverProperties = Array.isArray(data)
        ? data
        : data.properties || []

      setProperties(serverProperties)
    } catch (error) {
      console.error('Property loading error:', error)
      setProperties([])
    }
  }

  useEffect(() => {
    if (user) {
      fetchProperties()
    }
  }, [user])

    // ==========================================
  // ADMIN: FETCH DASHBOARD DATA
  // ==========================================

  const [pendingProperties, setPendingProperties] = useState([])
  const [adminActionLoading, setAdminActionLoading] = useState(false)

 
const fetchAdminData = async () => {
  if (!token || user?.role !== 'admin') return

  setAdminLoading(true)
  setAdminError('')

  try {
    const [
      ownersResponse,
      propertiesResponse,
      statsResponse,
      usersResponse
    ] = await Promise.all([
      fetch(`${API}/api/users/admin/pending-owners`, {
        headers: authHeaders
      }),
      fetch(`${API}/api/properties/admin/pending-properties`, {
        headers: authHeaders
      }),
      fetch(`${API}/api/properties/admin/stats`, {
        headers: authHeaders
      }),
      fetch(`${API}/api/users/admin/users`, {
        headers: authHeaders
      })
    ])

    const ownersData = await ownersResponse.json()
    const propertiesData = await propertiesResponse.json()
    const statsData = await statsResponse.json()
    const usersData = await usersResponse.json()

    if (!ownersResponse.ok) {
      throw new Error(ownersData.message || 'Unable to load owners')
    }

    if (!propertiesResponse.ok) {
      throw new Error(propertiesData.message || 'Unable to load properties')
    }

    if (!statsResponse.ok) {
      throw new Error(statsData.message || 'Unable to load statistics')
    }

    if (!usersResponse.ok) {
      throw new Error(usersData.message || 'Unable to load users')
    }

    setPendingOwners(Array.isArray(ownersData) ? ownersData : [])
    setPendingProperties(Array.isArray(propertiesData) ? propertiesData : [])
    setAdminStats(statsData)
    setAdminUsers(Array.isArray(usersData) ? usersData : [])

  } catch (error) {
    setAdminError(error.message)
  } finally {
    setAdminLoading(false)
  }
}

  // ADMIN: CHANGE USER ROLE
  const handleUserRoleChange = async (userId, role) => {
    try {
      setAdminActionLoading(true)

      const response = await fetch(
        `${API}/api/users/admin/users/${userId}/role`,
        {
          method: 'PATCH',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ role })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update role')
      }

      alert(data.message || 'User role updated successfully')
      await fetchAdminData()

    } catch (error) {
      alert(error.message)
    } finally {
      setAdminActionLoading(false)
    }
  }

  // ADMIN: ACTIVATE / DEACTIVATE USER
  const handleUserStatusChange = async (userId, isActive) => {
    try {
      setAdminActionLoading(true)

      const response = await fetch(
        `${API}/api/users/admin/users/${userId}/status`,
        {
          method: 'PATCH',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ isActive })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Unable to update account status')
      }

      alert(data.message || 'Account status updated')
      await fetchAdminData()

    } catch (error) {
      alert(error.message)
    } finally {
      setAdminActionLoading(false)
    }
  }


  useEffect(() => {
    if (user?.role === 'admin') {
      fetchAdminData()
    }
  }, [user])

  // ==========================================
  // ADMIN: OWNER APPROVAL / REJECTION
  // ==========================================

  const handleOwnerVerification = async (ownerId, status) => {
    const verificationNote =
      status === 'Rejected'
        ? window.prompt('Enter rejection reason:')
        : ''

    if (status === 'Rejected' && verificationNote === null) return

    setAdminActionLoading(true)

    try {
      const response = await fetch(
        `${API}/api/users/${ownerId}/verification`,
        {
          method: 'PATCH',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            status,
            verificationNote: verificationNote || ''
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Owner verification failed')
      }

      alert(data.message)
      await fetchAdminData()
    } catch (error) {
      alert(error.message)
    } finally {
      setAdminActionLoading(false)
    }
  }

  // ==========================================
  // ADMIN: PROPERTY APPROVAL / REJECTION
  // ==========================================

  const handlePropertyApproval = async (propertyId, approvalStatus) => {
    const approvalNote =
      approvalStatus === 'Rejected'
        ? window.prompt('Enter property rejection reason:')
        : ''

    if (approvalStatus === 'Rejected' && approvalNote === null) return

    setAdminActionLoading(true)

    try {
      const response = await fetch(
        `${API}/api/properties/${propertyId}/approval`,
        {
          method: 'PATCH',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            approvalStatus,
            approvalNote: approvalNote || ''
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Property approval failed')
      }

      alert(data.message)
      await fetchAdminData()
      await fetchProperties()
    } catch (error) {
      alert(error.message)
    } finally {
      setAdminActionLoading(false)
    }
  }


  // AUTHENTICATION
  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    try {
      const endpoint = isLogin
        ? `${API}/api/auth/login`
        : `${API}/api/users/register`

      const body = isLogin
        ? { email, password }
        : { name, email, phone, password, role }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong')
      }

      if (isLogin) {
        localStorage.setItem('token', data.token)
        setUser(data.user)
        setMessage('Login successful!')
      } else {
        setMessage('Registration successful! Please login.')
        setIsLogin(true)
        setName('')
        setPhone('')
        setPassword('')
      }
    } catch (error) {
      setMessage(error.message)
    }
  }

  // CLEAR PROPERTY FORM
  const clearPropertyForm = () => {
    setTitle('')
    setLocation('')
    setRent('')
    setType('House')
    setDescription('')
    setSelectedImage(null)
    setImagePreview('')

    const fileInput = document.getElementById('property-image-input')
    if (fileInput) fileInput.value = ''
  }

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem('token')
    setUser(null)
    setSelectedProperty(null)
    setShowAddForm(false)
    setEditingProperty(null)
    setMessage('')
    clearPropertyForm()
  }

  // IMAGE CHANGE
  const handleImageChange = (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      e.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Image size must be below 5 MB.')
      e.target.value = ''
      return
    }

    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
  }

  // REMOVE IMAGE SELECTION
  const handleRemoveImage = () => {
    setSelectedImage(null)

    if (editingProperty) {
      setImagePreview(editingProperty.image)
    } else {
      setImagePreview('')
    }

    const fileInput = document.getElementById('property-image-input')
    if (fileInput) fileInput.value = ''
  }

  // CANCEL ADD OR EDIT
  const handleCancelAdd = () => {
    clearPropertyForm()
    setEditingProperty(null)
    setShowAddForm(false)
  }

  // OPEN EDIT PROPERTY FORM
  const handleEditProperty = (property) => {
    setEditingProperty(property)

    setTitle(property.title || '')
    setLocation(property.location || '')
    setRent(property.rent || '')
    setType(property.type || 'House')
    setDescription(property.description || '')

    setSelectedImage(null)
    setImagePreview(property.image || '')

    setShowAddForm(true)
  }

 
  // ADD OR UPDATE PROPERTY
  const handleAddProperty = async (e) => {
    e.preventDefault()

    if (!userId || !token) {
      alert('Please login again.')
      handleLogout()
      return
    }

    if (user.role !== 'owner') {
      alert('Only property owners can add properties.')
      return
    }

    if (!title.trim() || !location.trim() || !description.trim()) {
      alert('Please fill all property details.')
      return
    }

    if (Number(rent) <= 0) {
      alert('Please enter a valid monthly rent.')
      return
    }

    if (!editingProperty && !selectedImage) {
      alert('Please select a property image.')
      return
    }

    setIsSubmitting(true)

    try {
      let uploadedImage = editingProperty?.image || ''

      // Upload image with JWT token
      if (selectedImage) {
        const formData = new FormData()
        formData.append('image', selectedImage)

        const uploadResponse = await fetch(
          `${API}/api/properties/upload-image`,
          {
            method: 'POST',
            headers: authHeaders,
            body: formData
          }
        )

        const uploadData = await uploadResponse.json()

        if (!uploadResponse.ok) {
          throw new Error(uploadData.message || 'Image upload failed')
        }

        uploadedImage =
          uploadData.image || uploadData.imageUrl || uploadData.url

        if (!uploadedImage) {
          throw new Error('Image URL was not returned by the server.')
        }
      }

      const propertyData = {
        title: title.trim(),
        location: location.trim(),
        rent: Number(rent),
        type,
        image: uploadedImage,
        description: description.trim()
      }

      const isEditing = Boolean(editingProperty)

      const endpoint = isEditing
        ? `${API}/api/properties/${editingProperty._id}`
        : `${API}/api/properties/add`

      const response = await fetch(endpoint, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          ...authHeaders,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(propertyData)
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.message ||
          (isEditing ? 'Property update failed' : 'Property upload failed')
        )
      }

      alert(
        isEditing
          ? 'Property updated successfully!'
          : 'Property added successfully!'
      )

      clearPropertyForm()
      setEditingProperty(null)
      setShowAddForm(false)

      await fetchProperties()

    } catch (error) {
      alert(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }


  // DELETE PROPERTY
  const handleDeleteProperty = async (property) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this property?'
    )

    if (!confirmDelete) return

    if (!token) {
      alert('Please login again.')
      handleLogout()
      return
    }

    try {
      const response = await fetch(
        `${API}/api/properties/${property._id}`,
        {
          method: 'DELETE',
          headers: authHeaders
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Delete failed')
      }

      alert('Property deleted successfully!')

      if (selectedProperty?._id === property._id) {
        setSelectedProperty(null)
      }

      await fetchProperties()

    } catch (error) {
      alert(error.message)
    }
  }

  
  // SEARCH AND ADVANCED FILTER
  const filteredProperties = properties
    .filter((property) => {
      const searchMatch =
        `${property.title} ${property.location} ${property.type}`
          .toLowerCase()
          .includes(search.toLowerCase())

      const locationMatch = filterLocation
        ? property.location.toLowerCase().includes(filterLocation.toLowerCase())
        : true

      const typeMatch = filterType
        ? property.type === filterType
        : true

      const minRentMatch = minRent !== ''
        ? Number(property.rent) >= Number(minRent)
        : true

      const maxRentMatch = maxRent !== ''
        ? Number(property.rent) <= Number(maxRent)
        : true

      return (
        searchMatch &&
        locationMatch &&
        typeMatch &&
        minRentMatch &&
        maxRentMatch
      )
    })
    .sort((a, b) => {
      if (sortPrice === 'low-high') {
        return Number(a.rent) - Number(b.rent)
      }

      if (sortPrice === 'high-low') {
        return Number(b.rent) - Number(a.rent)
      }

      return 0
    })

  // CLEAR ALL FILTERS
  const handleClearFilters = () => {
    setSearch('')
    setFilterLocation('')
    setFilterType('')
    setMinRent('')
    setMaxRent('')
    setSortPrice('')
  }

  // LOGIN AND REGISTER PAGE
  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-box">

          <div className="mobile-brand">
            <h1>Rent<span>Nest</span></h1>
            <p>YOUR DREAM HOME STARTS HERE</p>
          </div>

          <div className="auth-heading">
            <h2>{isLogin ? 'Welcome Back!' : 'Create Account'}</h2>

            <p>
              {isLogin
                ? 'Login to continue your journey.'
                : 'Join RentNest and find your perfect home.'}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={isLogin ? 'active' : ''}
              onClick={() => {
                setIsLogin(true)
                setMessage('')
              }}
            >
              Login
            </button>

            <button
              type="button"
              className={!isLogin ? 'active' : ''}
              onClick={() => {
                setIsLogin(false)
                setMessage('')
              }}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {!isLogin && (
              <>
                <label>Full Name</label>

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />

                <label>Phone Number</label>

                <input
                  type="tel"
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />

                <label>Account Type</label>

                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="user">Renter</option>
                  <option value="owner">Property Owner</option>
                </select>
              </>
            )}

            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label>Password</label>

            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button type="submit" className="auth-submit">
              {isLogin ? 'Login to RentNest →' : 'Create Account →'}
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <div className="auth-bottom">
            <p>
              {isLogin
                ? "Don't have an account?"
                : 'Already have an account?'}
            </p>

            <button
              type="button"
              className="switch-button"
              onClick={() => {
                setIsLogin(!isLogin)
                setMessage('')
              }}
            >
              {isLogin ? 'Register' : 'Login'}
            </button>
          </div>

          <p className="auth-secure">● Secure access to RentNest</p>
        </div>
      </div>
    )
  }
// ADMIN DASHBOARD
if (user.role === 'admin') {
  return (
    <div className="dashboard admin-dashboard">
      <nav className="navbar">
        <h1>Rent<span>Nest</span></h1>
        <div className="nav-right">
          <span>Admin: {user.name}</span>
          <button onClick={fetchAdminData} disabled={adminLoading}>Refresh</button>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="admin-container">
        <header className="admin-heading">
          <h2>Admin Dashboard</h2>
          <p>Manage owner verification and property approvals.</p>
        </header>

        {adminError && <p className="admin-error">{adminError}</p>}

      <section className="admin-stats">
  <div className="admin-stat-card">
    <span>Total Users</span>
    <strong>{adminStats?.totalUsers ?? 0}</strong>
  </div>

  <div className="admin-stat-card">
    <span>Total Owners</span>
    <strong>{adminStats?.totalOwners ?? 0}</strong>
  </div>

  <div className="admin-stat-card">
    <span>Total Tenants</span>
    <strong>{adminStats?.totalTenants ?? 0}</strong>
  </div>

  <div className="admin-stat-card">
    <span>Approved Owners</span>
    <strong>{adminStats?.approvedOwners ?? 0}</strong>
  </div>

  <div className="admin-stat-card">
    <span>Pending Owners</span>
    <strong>{adminStats?.pendingOwners ?? 0}</strong>
  </div>

  <div className="admin-stat-card">
    <span>Rejected Owners</span>
    <strong>{adminStats?.rejectedOwners ?? 0}</strong>
  </div>

  <div className="admin-stat-card">
    <span>Approved Properties</span>
    <strong>{adminStats?.approvedProperties ?? 0}</strong>
  </div>

  <div className="admin-stat-card">
    <span>Pending Properties</span>
    <strong>{adminStats?.pendingProperties ?? 0}</strong>
  </div>

  <div className="admin-stat-card">
    <span>Rejected Properties</span>
    <strong>{adminStats?.rejectedProperties ?? 0}</strong>
  </div>
</section>

        {adminLoading && <p>Loading admin data...</p>}

        <section className="admin-section">
          <h3>Owner Verification Requests</h3>
          {pendingOwners.length === 0 ? (
            <p>No pending owner requests.</p>
          ) : (
            <div className="admin-list">
              {pendingOwners.map(owner => (
                <article className="admin-item" key={owner._id}>
                  <div>
                    <h4>{owner.name}</h4>
                    <p>{owner.email}</p>
                    <p>{owner.phone}</p>
                    <span className="admin-status">Pending Verification</span>
                  </div>
                  <div className="admin-actions">
                    <button disabled={adminActionLoading}
                      onClick={() => handleOwnerVerification(owner._id, 'Approved')}>
                      Approve
                    </button>
                    <button disabled={adminActionLoading}
                      onClick={() => handleOwnerVerification(owner._id, 'Rejected')}>
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="admin-section">
          <h3>Property Approval Requests</h3>
          {pendingProperties.length === 0 ? (
            <p>No pending property requests.</p>
          ) : (
            <div className="admin-list">
              {pendingProperties.map(property => (
                <article className="admin-item" key={property._id}>
                  <div className="admin-property-info">
                    {property.image && (
                      <img src={property.image} alt={property.title} />
                    )}
                    <div>
                      <h4>{property.title}</h4>
                      <p>{property.location}</p>
                      <p>₹{property.rent || property.price}</p>
                      <p>Owner: {property.owner?.name || 'Unknown'}</p>
                      <p>{property.owner?.email || ''}</p>
                      <span className="admin-status">
                        {property.approvalStatus || 'Pending'}
                      </span>
                      {property.owner?.ownerVerificationStatus !== 'Approved' && (
                        <p className="admin-warning">
                          Owner must be approved before property approval.
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="admin-actions">
                    <button
                      disabled={adminActionLoading || property.owner?.ownerVerificationStatus !== 'Approved'}
                      onClick={() => handlePropertyApproval(property._id, 'Approved')}>
                      Approve
                    </button>
                    <button disabled={adminActionLoading}
                      onClick={() => handlePropertyApproval(property._id, 'Rejected')}>
                      Reject
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
  // PROPERTY DETAILS PAGE
  if (selectedProperty) {
    return (
      <div className="dashboard">

        <nav className="navbar">
          <h1>Rent<span>Nest</span></h1>

          <button onClick={() => setSelectedProperty(null)}>
            Back
          </button>
        </nav>

        <div className="property-details">

          <img
            src={selectedProperty.image}
            alt={selectedProperty.title}
          />

          <h2>{selectedProperty.title}</h2>

          <p>Location: {selectedProperty.location}</p>

          <h3 className="rent">
            ₹{selectedProperty.rent} / month
          </h3>

          <p>Type: {selectedProperty.type}</p>

          <p>{selectedProperty.description}</p>

          <button
            onClick={() =>
              alert('Contact the property owner for more details.')
            }
          >
            Contact Owner
          </button>

          {user.role === 'owner' &&
            selectedProperty._id &&
            String(selectedProperty.owner?._id || selectedProperty.owner) ===
              String(userId) && (
              <div className="property-actions">
                <button
                  className="edit-property-button"
                  onClick={() => handleEditProperty(selectedProperty)}
                >
                  ✏️ Edit Property
                </button>

                <button
                  className="delete-icon-button"
                  onClick={() => handleDeleteProperty(selectedProperty)}
                >
                  🗑️ Delete Property
                </button>
              </div>
            )}
        </div>
      </div>
    )
  }

  // ADD OR EDIT PROPERTY PAGE
  if (showAddForm && user.role === 'owner') {
    return (
      <div className="add-property-page">

        <nav className="navbar">
          <h1>Rent<span>Nest</span></h1>

          <div className="nav-right">
            <span>Hi, {user.name}</span>

            <button onClick={handleCancelAdd}>
              Back to Dashboard
            </button>
          </div>
        </nav>

        <main className="add-property-container">

          <div className="add-property-heading">
            <h2>
              {editingProperty
                ? 'Edit Your Property'
                : 'Add Your Property'}
            </h2>

            <p>
              {editingProperty
                ? 'Update your property information.'
                : 'Share your property details with people looking for a home.'}
            </p>
          </div>

          <form
            className="add-property-layout"
            onSubmit={handleAddProperty}
          >

            <div className="property-form-fields">
              <h3>Property Information</h3>

              <label>Property Title</label>

              <input
                type="text"
                placeholder="Example: Modern 2BHK Apartment"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />

              <label>Location</label>

              <input
                type="text"
                placeholder="Enter property location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
              />

              <label>Monthly Rent (₹)</label>

              <input
                type="number"
                min="1"
                placeholder="Enter monthly rent"
                value={rent}
                onChange={(e) => setRent(e.target.value)}
                required
              />

              <label>Property Type</label>

              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="House">House</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
              </select>

              <label>Property Description</label>

              <textarea
                placeholder="Describe your property, facilities and features..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="property-image-section">

              <h3>Property Image</h3>

              <p>
                {editingProperty
                  ? 'Upload a new image or keep the existing image.'
                  : 'Upload a clear image of your property.'}
              </p>

              <label
                htmlFor="property-image-input"
                className="image-upload-box"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Property preview"
                  />
                ) : (
                  <div className="upload-placeholder">
                    <span>＋</span>
                    <strong>Click to upload image</strong>
                    <small>PNG, JPG or JPEG (Maximum 5 MB)</small>
                  </div>
                )}
              </label>

              <input
                id="property-image-input"
                className="hidden-image-input"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />

              {imagePreview && (
                <button
                  type="button"
                  className="remove-image-button"
                  onClick={handleRemoveImage}
                >
                  {editingProperty
                    ? 'Keep Existing Image'
                    : 'Remove Image'}
                </button>
              )}

              <div className="add-property-buttons">

                <button
                  type="button"
                  className="cancel-add-button"
                  onClick={handleCancelAdd}
                  disabled={isSubmitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="submit-property-button"
                  disabled={isSubmitting}
                >
                  {isSubmitting
                    ? 'Saving...'
                    : editingProperty
                      ? 'Update Property'
                      : 'Submit Property'}
                </button>

              </div>
            </div>
          </form>
        </main>
      </div>
    )
  }

  // MAIN DASHBOARD
  return (
    <div className="dashboard">

      <nav className="navbar">
        <h1>Rent<span>Nest</span></h1>

        <div className="nav-right">
          <span>
            Hi, {user.name} ({user.role})
          </span>

          {user.role === 'owner' && (
            <button
              onClick={() => {
                setEditingProperty(null)
                clearPropertyForm()
                setShowAddForm(true)
              }}
            >
              + Add Property
            </button>
          )}

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      </nav>

      <section className="hero">
        <h2>Find Your Perfect Home</h2>

        <p>
          Discover houses, apartments and villas for rent.
        </p>

        <input
          type="text"
          placeholder="Search by location or property type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </section>

      {/* PROPERTY FILTER SECTION */}
      <section className="filter-container">

        <h3>Filter Properties</h3>

        <div className="filter-grid">

          <div className="filter-group">
            <label>Location</label>

            <input
              type="text"
              placeholder="Enter location"
              value={filterLocation}
              onChange={(e) => setFilterLocation(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Property Type</label>

            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="">All Types</option>
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
              <option value="Villa">Villa</option>
            </select>
          </div>

          <div className="filter-group">
            <label>Minimum Rent (₹)</label>

            <input
              type="number"
              min="0"
              placeholder="Minimum rent"
              value={minRent}
              onChange={(e) => setMinRent(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Maximum Rent (₹)</label>

            <input
              type="number"
              min="0"
              placeholder="Maximum rent"
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Sort By Price</label>

            <select
              value={sortPrice}
              onChange={(e) => setSortPrice(e.target.value)}
            >
              <option value="">Default</option>
              <option value="low-high">Low to High</option>
              <option value="high-low">High to Low</option>
            </select>
          </div>

        </div>

        <button
          type="button"
          className="clear-filter-button"
          onClick={handleClearFilters}
        >
          Clear All Filters
        </button>

        <p className="filter-results">
          Showing {filteredProperties.length} properties
        </p>

      </section>

      <section className="properties-section">

        <h2>Available Properties</h2>

        <div className="property-grid">

          {filteredProperties.map((property) => {

            const isOwnerProperty =
              user.role === 'owner' &&
              property._id &&
              String(property.owner?._id || property.owner) ===
                String(userId)

            return (
              <div
                className="property-card"
                key={property._id || property.id}
              >

                <img
                  src={property.image}
                  alt={property.title}
                />

                <div className="property-info">

                  <h3>{property.title}</h3>

                  <p>{property.location}</p>

                  <h3 className="rent">
                    ₹{property.rent} / month
                  </h3>

                  <p>{property.type}</p>

                  <div className="property-actions">

                    <button
                      className="view-button"
                      onClick={() => setSelectedProperty(property)}
                    >
                      View Details
                    </button>

                    {isOwnerProperty && (
                      <>
                        <button
                          className="edit-property-button"
                          title="Edit Property"
                          onClick={() => handleEditProperty(property)}
                        >
                          ✏️ Edit
                        </button>

                        <button
                          className="delete-icon-button"
                          title="Delete Property"
                          aria-label="Delete Property"
                          onClick={() => handleDeleteProperty(property)}
                        >
                          🗑️
                        </button>
                      </>
                    )}

                  </div>
                </div>
              </div>
            )
          })}

        </div>

        {filteredProperties.length === 0 && (
          <p className="no-results">
            No properties found. Try changing your filters.
          </p>
        )}

      </section>
    </div>
  )
}

export default App
