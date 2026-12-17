import { useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import './App.css'

const API = 'http://localhost:5000'

const demoProperties = [
  {
    id: 1,
    title: 'Modern 2BHK Apartment',
    location: 'Rajampet, Andhra Pradesh',
    rent: 8500,
    type: 'Apartment',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
    description: 'Beautiful 2BHK apartment with spacious bedrooms, kitchen and parking.'
  },
  {
    id: 2,
    title: 'Luxury Independent House',
    location: 'Tirupati, Andhra Pradesh',
    rent: 12000,
    type: 'House',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
    description: 'Luxury independent house with modern facilities.'
  },
  {
    id: 3,
    title: 'Family Villa',
    location: 'Kadapa, Andhra Pradesh',
    rent: 15000,
    type: 'Villa',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
    description: 'Spacious villa suitable for families.'
  },
  {
    id: 4,
    title: 'Affordable 1BHK House',
    location: 'Boyanapalli, Rajampet',
    rent: 5500,
    type: 'House',
    image: 'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=800',
    description: 'Affordable house for small families.'
  },
  {
    id: 5,
    title: 'Premium 3BHK Apartment',
    location: 'Bangalore, Karnataka',
    rent: 18000,
    type: 'Apartment',
    image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800',
    description: 'Premium apartment with modern interior design.'
  },
  {
    id: 6,
    title: 'Beautiful Garden Villa',
    location: 'Hyderabad, Telangana',
    rent: 22000,
    type: 'Villa',
    image: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800',
    description: 'Beautiful villa with garden and spacious rooms.'
  },
  {
    id: 7,
    title: 'Simple Family House',
    location: 'Nellore, Andhra Pradesh',
    rent: 7000,
    type: 'House',
    image: 'https://images.unsplash.com/photo-1600585152915-d208bec867a1?w=800',
    description: 'Comfortable house with a peaceful environment.'
  },
  {
    id: 8,
    title: 'Modern Studio Apartment',
    location: 'Chennai, Tamil Nadu',
    rent: 10000,
    type: 'Apartment',
    image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=800',
    description: 'Modern studio apartment for working professionals.'
  },
  {
    id: 9,
    title: 'Spacious Independent House',
    location: 'Kurnool, Andhra Pradesh',
    rent: 9500,
    type: 'House',
    image: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=800',
    description: 'Spacious independent house with good ventilation.'
  },
  {
    id: 10,
    title: 'Luxury Modern Villa',
    location: 'Vijayawada, Andhra Pradesh',
    rent: 25000,
    type: 'Villa',
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800',
    description: 'Luxury villa with elegant interiors and premium facilities.'
  }
]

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
  const [wishlistProperties, setWishlistProperties] = useState([])
  const [wishlistLoading, setWishlistLoading] = useState(false)
  const [wishlistBusy, setWishlistBusy] = useState({})
  const [showWishlist, setShowWishlist] = useState(false)
  const [tenantRequests, setTenantRequests] = useState([])
  const [tenantRequestsLoading, setTenantRequestsLoading] = useState(false)
  const [tenantRequestsError, setTenantRequestsError] = useState('')
  const [showEnquiryHistory, setShowEnquiryHistory] = useState(false)
  const [showVisitBookingHistory, setShowVisitBookingHistory] = useState(false)
  const [cancellingRequest, setCancellingRequest] = useState('')
  const [selectedProperty, setSelectedProperty] = useState(null)
  const [showContactForm, setShowContactForm] = useState(false)
  const [contactMessage, setContactMessage] = useState('I am interested in this property. Please contact me.')
  const [contactSubmitting, setContactSubmitting] = useState(false)
  const [tenantRequestType, setTenantRequestType] = useState('Enquiry')
  const [tenantRequestDate, setTenantRequestDate] = useState('')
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
  const [category, setCategory] = useState('Residential')
  const [listingPurpose, setListingPurpose] = useState('Rent')
  const [bedrooms, setBedrooms] = useState('')
  const [bathrooms, setBathrooms] = useState('')
  const [furnishing, setFurnishing] = useState('Unfurnished')
  const [carpetArea, setCarpetArea] = useState('')
  const [securityDeposit, setSecurityDeposit] = useState('')
  const [maintenanceCharges, setMaintenanceCharges] = useState('')
  const [address, setAddress] = useState('')
  const [locality, setLocality] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [amenitiesText, setAmenitiesText] = useState('')
  const [description, setDescription] = useState('')
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState('')
  // ADMIN DASHBOARD STATES
  const [adminStats, setAdminStats] = useState(null)
const [pendingOwners, setPendingOwners] = useState([])
const [adminUsers, setAdminUsers] = useState([])
const [adminLoading, setAdminLoading] = useState(false)
const [adminError, setAdminError] = useState('')

  // OWNER DASHBOARD STATES
  const [ownerRequests, setOwnerRequests] = useState([])
  const [ownerRequestsLoading, setOwnerRequestsLoading] = useState(false)
  const [ownerRequestsError, setOwnerRequestsError] = useState('')
  const [ownerResponseNotes, setOwnerResponseNotes] = useState({})
  const [ownerRequestFilter, setOwnerRequestFilter] = useState('All')
  const [availabilityUpdating, setAvailabilityUpdating] = useState({})
  const [ownerProfile, setOwnerProfile] = useState({
    ownerAddress: '', ownerCity: '', ownerState: '', ownerPincode: '',
    verificationDocument: '', verificationDocumentName: '',
    ownerVerificationStatus: 'Pending', verificationNote: ''
  })
  const [verificationFile, setVerificationFile] = useState(null)
  const [ownerProfileLoading, setOwnerProfileLoading] = useState(false)
  const [ownerProfileSaving, setOwnerProfileSaving] = useState(false)
  const [ownerProfileMessage, setOwnerProfileMessage] = useState('')
  // CHAT STATES
  const [showChat, setShowChat] = useState(false)
  const [chatThreads, setChatThreads] = useState([])
  const [chatMessages, setChatMessages] = useState([])
  const [activeChat, setActiveChat] = useState(null)
  const [chatText, setChatText] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const [chatSending, setChatSending] = useState(false)
  const [chatError, setChatError] = useState('')
  const [typingUsers, setTypingUsers] = useState({})
  const userId = user?._id || user?.id
const socketRef = useRef(null)
  const token = localStorage.getItem('token')

const authHeaders = {
  Authorization: `Bearer ${token}`
}
  // CHAT: LOAD CONVERSATIONS
  const fetchChatThreads = async () => {
    try {
      setChatLoading(true)
      setChatError('')

      const response = await fetch(`${API}/api/chat/threads`, {
        headers: authHeaders
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load chats')

      setChatThreads(Array.isArray(data) ? data : [])
    } catch (error) {
      setChatError(error.message)
    } finally {
      setChatLoading(false)
    }
  }

  // CHAT: OPEN CONVERSATION
  const openChat = async (thread) => {
    const request = thread.request
    if (!request?._id) return

    setActiveChat(request)
    setShowChat(true)
    setChatMessages([])
    setChatError('')
    setChatLoading(true)

    try {
      const response = await fetch(
        `${API}/api/chat/${request._id}/messages`,
        { headers: authHeaders }
      )

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load messages')

      setChatMessages(Array.isArray(data) ? data : [])

      await fetch(`${API}/api/chat/${request._id}/read`, {
        method: 'PATCH',
        headers: authHeaders
      })

      fetchChatThreads()
    } catch (error) {
      setChatError(error.message)
    } finally {
      setChatLoading(false)
    }
  }

  // CHAT: SEND MESSAGE
  const sendChatMessage = async (event) => {
    event.preventDefault()

    const content = chatText.trim()
    if (!content || !activeChat?._id || chatSending) return

    try {
      setChatSending(true)

      const response = await fetch(
        `${API}/api/chat/${activeChat._id}/messages`,
        {
          method: 'POST',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ content })
        }
      )

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Message sending failed')

      setChatMessages((previous) =>
        previous.some((item) => item._id === data._id)
          ? previous
          : [...previous, data]
      )

      setChatText('')
      fetchChatThreads()
    } catch (error) {
      setChatError(error.message)
    } finally {
      setChatSending(false)
    }
  }
    // CHAT: SOCKET.IO REALTIME CONNECTION
  useEffect(() => {
    if (!userId || !token || !['tenant', 'owner'].includes(user?.role)) {
      return
    }

    const socket = io(API, {
      auth: { token },
      transports: ['websocket', 'polling']
    })

    socketRef.current = socket

    socket.on('connect_error', (error) => {
      setChatError('Chat connection failed: ' + error.message)
    })

    socket.on('new-message', (message) => {
      setChatMessages((previous) => {
        if (previous.some((item) => item._id === message._id)) {
          return previous
        }
        return [...previous, message]
      })
      fetchChatThreads()
    })

    socket.on('user-typing', (data) => {
      if (data?.requestId) {
        setTypingUsers((previous) => ({
          ...previous,
          [data.requestId]: data.name || 'User'
        }))
      }
    })

    socket.on('user-stop-typing', (data) => {
      if (data?.requestId) {
        setTypingUsers((previous) => {
          const updated = { ...previous }
          delete updated[data.requestId]
          return updated
        })
      }
    })

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [userId, token])

  // CHAT: JOIN SELECTED CONVERSATION ROOM
  useEffect(() => {
    const socket = socketRef.current

    if (!socket || !activeChat?._id) return

    const joinRoom = () => {
      socket.emit('join-chat', { requestId: activeChat._id })
    }

    if (socket.connected) joinRoom()
    socket.on('connect', joinRoom)

    return () => {
      socket.emit('leave-chat', { requestId: activeChat._id })
      socket.off('connect', joinRoom)
    }
  }, [activeChat?._id])
  // ADMIN: OPEN OWNER VERIFICATION DOCUMENT SECURELY
  const handleOpenOwnerDocument = async (owner) => {
    try {
      const response = await fetch(`${API}/api/users/admin/verification-document/${encodeURIComponent(owner.verificationDocument)}`, { headers: authHeaders })
      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        throw new Error(data.message || 'Unable to open verification document')
      }
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = objectUrl
      link.target = '_blank'
      link.rel = 'noreferrer'
      link.click()
      setTimeout(() => URL.revokeObjectURL(objectUrl), 60000)
    } catch (error) {
      alert(error.message)
    }
  }

  // OWNER: LOAD PROFILE AND VERIFICATION STATUS
  const fetchOwnerProfile = async () => {
    if (!user || user.role !== 'owner') return
    setOwnerProfileLoading(true)
    try {
      const response = await fetch(`${API}/api/users/owner/profile`, { headers: authHeaders })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load owner profile')
      const profile = data.user || {}
      setOwnerProfile((prev) => ({ ...prev, ...profile }))
    } catch (error) {
      setOwnerProfileMessage(error.message)
    } finally {
      setOwnerProfileLoading(false)
    }
  }

  useEffect(() => {
    if (user?.role === 'owner') fetchOwnerProfile()
  }, [user])

  const handleOwnerProfileSubmit = async (e) => {
    e.preventDefault()
    setOwnerProfileSaving(true)
    setOwnerProfileMessage('')
    try {
      const profileResponse = await fetch(`${API}/api/users/owner/profile`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ownerAddress: ownerProfile.ownerAddress,
          ownerCity: ownerProfile.ownerCity,
          ownerState: ownerProfile.ownerState,
          ownerPincode: ownerProfile.ownerPincode
        })
      })
      const profileData = await profileResponse.json()
      if (!profileResponse.ok) throw new Error(profileData.message || 'Unable to save owner profile')

      if (verificationFile) {
        const formData = new FormData()
        formData.append('document', verificationFile)
        const uploadResponse = await fetch(`${API}/api/users/owner/verification-document`, {
          method: 'POST', headers: authHeaders, body: formData
        })
        const uploadData = await uploadResponse.json()
        if (!uploadResponse.ok) throw new Error(uploadData.message || 'Document upload failed')
        setOwnerProfile((prev) => ({ ...prev, ...uploadData.user }))
        setVerificationFile(null)
      } else {
        setOwnerProfile((prev) => ({ ...prev, ...(profileData.user || {}) }))
      }

      const submitResponse = await fetch(`${API}/api/users/owner/submit-verification`, {
        method: 'POST', headers: authHeaders
      })
      const submitData = await submitResponse.json()
      if (!submitResponse.ok) throw new Error(submitData.message || 'Unable to submit verification')
      setOwnerProfile((prev) => ({ ...prev, ownerVerificationStatus: submitData.ownerVerificationStatus }))
      setUser((prev) => ({ ...prev, ownerVerificationStatus: submitData.ownerVerificationStatus }))
      setOwnerProfileMessage(submitData.message)
      await fetchOwnerProfile()
    } catch (error) {
      setOwnerProfileMessage(error.message)
    } finally {
      setOwnerProfileSaving(false)
    }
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

  // TENANT: LOAD AND MANAGE WISHLIST
  const fetchWishlist = async () => {
    if (user?.role !== 'tenant') return
    setWishlistLoading(true)
    try {
      const response = await fetch(`${API}/api/tenant/wishlist`, { headers: authHeaders })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load wishlist')
      setWishlistProperties(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('Wishlist loading error:', error)
      setWishlistProperties([])
    } finally {
      setWishlistLoading(false)
    }
  }

  // TENANT: LOAD ENQUIRY HISTORY FROM THE DATABASE
  const fetchTenantRequests = async () => {
    if (user?.role !== 'tenant') return
    setTenantRequestsLoading(true)
    setTenantRequestsError('')
    try {
      const response = await fetch(`${API}/api/tenant/requests/mine`, { headers: authHeaders })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load enquiry history')
      setTenantRequests(Array.isArray(data) ? data : data.requests || [])
    } catch (error) {
      setTenantRequestsError(error.message || 'Unable to load enquiry history')
      setTenantRequests([])
    } finally {
      setTenantRequestsLoading(false)
    }
  }

  // TENANT: CANCEL PENDING BOOKING
  const cancelTenantBooking = async (request) => {
    if (!request?._id || request.status !== 'Pending') return
    if (!window.confirm('Are you sure you want to cancel this booking?')) return

    setCancellingRequest(request._id)
    try {
      const response = await fetch(`${API}/api/tenant/requests/${request._id}/cancel`, {
        method: 'PATCH',
        headers: authHeaders
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to cancel booking')
      await fetchTenantRequests()
      alert('Booking cancelled successfully.')
    } catch (error) {
      alert(error.message || 'Unable to cancel booking')
    } finally {
      setCancellingRequest('')
    }
  }
  const toggleWishlist = async (property) => {
    if (user?.role !== 'tenant') {
      alert('Please login with a Tenant account to use Wishlist.')
      return
    }
    if (!property?._id) {
      alert('Only saved properties can be added to Wishlist.')
      return
    }
    const exists = wishlistProperties.some((item) => String(item._id) === String(property._id))
    setWishlistBusy((prev) => ({ ...prev, [property._id]: true }))
    try {
      const response = await fetch(`${API}/api/tenant/wishlist/${property._id}`, {
        method: exists ? 'DELETE' : 'POST',
        headers: authHeaders
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update wishlist')
      await fetchWishlist()
    } catch (error) {
      alert(error.message)
    } finally {
      setWishlistBusy((prev) => ({ ...prev, [property._id]: false }))
    }
  }

  useEffect(() => {
    if (user) fetchProperties()
    if (user?.role === 'tenant') {
      fetchWishlist()
      fetchTenantRequests()
    } else {
      setWishlistProperties([])
      setShowWishlist(false)
      setTenantRequests([])
      setShowEnquiryHistory(false)
    }
  }, [user])

  // OWNER: LOAD TENANT ENQUIRIES, VISITS AND BOOKINGS
  const fetchOwnerRequests = async () => {
    if (!user || user.role !== 'owner') return
    setOwnerRequestsLoading(true)
    setOwnerRequestsError('')
    try {
      const response = await fetch(`${API}/api/tenant/owner/requests`, { headers: authHeaders })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to load owner requests')
      setOwnerRequests(Array.isArray(data) ? data : [])
    } catch (error) {
      setOwnerRequestsError(error.message)
    } finally {
      setOwnerRequestsLoading(false)
    }
  }

  useEffect(() => {
    if (user?.role === 'owner') fetchOwnerRequests()
  }, [user])

  const handleOwnerRequestResponse = async (requestId, status) => {
    try {
      const response = await fetch(`${API}/api/tenant/owner/requests/${requestId}/respond`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, responseNote: ownerResponseNotes[requestId] || '' })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update request')
      await fetchOwnerRequests()
    } catch (error) {
      alert(error.message)
    }
  }


  // OWNER: UPDATE PROPERTY AVAILABILITY
  const handlePropertyAvailability = async (propertyId, availabilityStatus) => {
    setAvailabilityUpdating((prev) => ({ ...prev, [propertyId]: true }))
    try {
      const response = await fetch(`${API}/api/properties/${propertyId}/availability`, {
        method: 'PATCH',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify({ availabilityStatus })
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Unable to update availability')
      await fetchProperties()
    } catch (error) {
      alert(error.message)
    } finally {
      setAvailabilityUpdating((prev) => ({ ...prev, [propertyId]: false }))
    }
  }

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


  // TENANT: OPEN ENQUIRY, VISIT OR BOOKING REQUEST FORM
  const openTenantRequestForm = (requestType) => {
    setTenantRequestType(requestType)
    setTenantRequestDate('')
    setContactMessage(
      requestType === 'Visit'
        ? 'I would like to visit this property. Please confirm a suitable time.'
        : requestType === 'Booking'
          ? 'I would like to proceed with booking this property.'
          : 'I am interested in this property. Please contact me.'
    )
    setShowContactForm(true)
  }

  // TENANT: SUBMIT ENQUIRY, VISIT OR BOOKING REQUEST
  const handleContactOwner = async (e) => {
    e.preventDefault()
    if (user?.role !== 'tenant') {
      alert('Please login with a Tenant account to send a request.')
      return
    }
    if (!selectedProperty?._id) {
      alert('This is a sample property, not a saved listing. Please select a real approved property.')
      return
    }
    if (tenantRequestType !== 'Enquiry' && !tenantRequestDate) {
      alert(tenantRequestType === 'Visit' ? 'Please choose your preferred visit date.' : 'Please choose your preferred move-in date.')
      return
    }
    try {
      setContactSubmitting(true)
      const requestBody = {
        propertyId: selectedProperty._id,
        requestType: tenantRequestType,
        message: contactMessage,
        ...(tenantRequestType === 'Visit' ? { preferredVisitDate: tenantRequestDate } : {}),
        ...(tenantRequestType === 'Booking' ? { preferredMoveInDate: tenantRequestDate } : {})
      }
      const response = await fetch(`${API}/api/tenant/requests`, {
        method: 'POST',
        headers: { ...authHeaders, 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || `Unable to submit ${tenantRequestType.toLowerCase()} request`)
      alert(data.message || `${tenantRequestType} request submitted successfully.`)
      setShowContactForm(false)
      setTenantRequestDate('')
      fetchTenantRequests()
    } catch (error) {
      alert(error.message)
    } finally {
      setContactSubmitting(false)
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
    setCategory('Residential')
    setListingPurpose('Rent')
    setBedrooms('')
    setBathrooms('')
    setFurnishing('Unfurnished')
    setCarpetArea('')
    setSecurityDeposit('')
    setMaintenanceCharges('')
    setAddress('')
    setLocality('')
    setCity('')
    setState('')
    setAmenitiesText('')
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
    setWishlistProperties([])
    setShowWishlist(false)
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
    setRent(property.rent || property.price || '')
    setType(property.type || 'House')
    setCategory(property.category || 'Residential')
    setListingPurpose(property.listingPurpose || 'Rent')
    setBedrooms(property.bedrooms ?? '')
    setBathrooms(property.bathrooms ?? '')
    setFurnishing(property.furnishing || 'Unfurnished')
    setCarpetArea(property.carpetArea ?? '')
    setSecurityDeposit(property.securityDeposit ?? '')
    setMaintenanceCharges(property.maintenanceCharges ?? '')
    setAddress(property.address || '')
    setLocality(property.locality || '')
    setCity(property.city || '')
    setState(property.state || '')
    setAmenitiesText((property.amenities || []).join(', '))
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
      alert(listingPurpose === 'Sale' ? 'Please enter a valid sale price.' : 'Please enter a valid monthly rent.')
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
        rent: listingPurpose === 'Rent' ? Number(rent) : undefined,
        price: listingPurpose === 'Sale' ? Number(rent) : undefined,
        type,
        category,
        listingPurpose,
        bedrooms: Number(bedrooms || 0),
        bathrooms: Number(bathrooms || 0),
        furnishing,
        carpetArea: Number(carpetArea || 0),
        securityDeposit: Number(securityDeposit || 0),
        maintenanceCharges: Number(maintenanceCharges || 0),
        address: address.trim(),
        locality: locality.trim(),
        city: city.trim(),
        state: state.trim(),
        amenities: amenitiesText.split(',').map(item => item.trim()).filter(Boolean),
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
                  <option value="tenant">Tenant / Renter</option>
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
              {isLogin ? 'Login to RentNest â†’' : 'Create Account â†’'}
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

          <p className="auth-secure">â— Secure access to RentNest</p>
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
                    {(owner.ownerAddress || owner.ownerCity || owner.ownerState || owner.ownerPincode) && (
                      <p><strong>Address:</strong> {[owner.ownerAddress, owner.ownerCity, owner.ownerState, owner.ownerPincode].filter(Boolean).join(', ')}</p>
                    )}
                    {owner.verificationDocument && (
                      <p><button type="button" onClick={() => handleOpenOwnerDocument(owner)}>View verification document: {owner.verificationDocumentName || 'Open document'}</button></p>
                    )}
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
                      <p>â‚¹{property.rent || property.price}</p>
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
            â‚¹{selectedProperty.rent} / month
          </h3>

          <p>Type: {selectedProperty.type}</p>

          <p>{selectedProperty.description}</p>

          {user?.role === 'tenant' && selectedProperty._id && (
            <div className="tenant-request-buttons">
              <button type="button" onClick={() => openTenantRequestForm('Enquiry')}>Contact Owner</button>
              <button type="button" onClick={() => openTenantRequestForm('Visit')}>Request a Visit</button>
              <button type="button" onClick={() => openTenantRequestForm('Booking')}>Booking Request</button>
            </div>
          )}

          {user?.role !== 'tenant' && (
            <p className="contact-owner-note">Login with a Tenant account to contact the owner or request a visit/booking.</p>
          )}

          {showContactForm && user?.role === 'tenant' && (
            <form onSubmit={handleContactOwner} className="tenant-enquiry-form">
              <h3>{tenantRequestType === 'Visit' ? 'Request a Property Visit' : tenantRequestType === 'Booking' ? 'Submit Booking Request' : 'Send Property Enquiry'}</h3>
              {tenantRequestType !== 'Enquiry' && (
                <>
                  <label htmlFor="tenant-request-date">{tenantRequestType === 'Visit' ? 'Preferred Visit Date' : 'Preferred Move-in Date'}</label>
                  <input
                    id="tenant-request-date"
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={tenantRequestDate}
                    onChange={(e) => setTenantRequestDate(e.target.value)}
                    required
                  />
                </>
              )}
              <label htmlFor="tenant-enquiry-message">Message to owner</label>
              <textarea
                id="tenant-enquiry-message"
                rows="4"
                value={contactMessage}
                onChange={(e) => setContactMessage(e.target.value)}
                required
                maxLength={1000}
              />
              <div className="tenant-request-form-actions">
                <button type="submit" disabled={contactSubmitting}>
                  {contactSubmitting ? 'Submitting...' : tenantRequestType === 'Visit' ? 'Submit Visit Request' : tenantRequestType === 'Booking' ? 'Submit Booking Request' : 'Send Enquiry'}
                </button>
                <button type="button" className="tenant-request-cancel" onClick={() => setShowContactForm(false)}>Cancel</button>
              </div>
            </form>
          )}

          {user.role === 'owner' &&
            selectedProperty._id &&
            String(selectedProperty.owner?._id || selectedProperty.owner) ===
              String(userId) && (
              <div className="property-actions">
                <button
                  className="edit-property-button"
                  onClick={() => handleEditProperty(selectedProperty)}
                >
                  âœï¸ Edit Property
                </button>

                <button
                  className="delete-icon-button"
                  onClick={() => handleDeleteProperty(selectedProperty)}
                >
                  ðŸ—‘ï¸ Delete Property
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

              <label>{listingPurpose === 'Sale' ? 'Sale Price (â‚¹)' : 'Monthly Rent (â‚¹)'}</label>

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
                <option value="Office">Office</option>
                <option value="Shop">Shop</option>
                <option value="Plot">Plot</option>
                <option value="Other">Other</option>
              </select>

              <label>Property Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Land/Plot">Land / Plot</option>
              </select>

              <label>Listing Purpose</label>
              <select value={listingPurpose} onChange={(e) => setListingPurpose(e.target.value)}>
                <option value="Rent">Rent</option>
                <option value="Sale">Sale</option>
              </select>

              <label>BHK / Bedrooms</label>
              <input type="number" min="0" value={bedrooms} onChange={(e) => setBedrooms(e.target.value)} placeholder="Example: 2" />

              <label>Bathrooms</label>
              <input type="number" min="0" value={bathrooms} onChange={(e) => setBathrooms(e.target.value)} placeholder="Example: 2" />

              <label>Furnishing Status</label>
              <select value={furnishing} onChange={(e) => setFurnishing(e.target.value)}>
                <option value="Furnished">Furnished</option>
                <option value="Semi-Furnished">Semi-Furnished</option>
                <option value="Unfurnished">Unfurnished</option>
              </select>

              <label>Carpet Area (sq. ft.)</label>
              <input type="number" min="0" value={carpetArea} onChange={(e) => setCarpetArea(e.target.value)} placeholder="Enter carpet area" />

              <label>Security Deposit (â‚¹)</label>
              <input type="number" min="0" value={securityDeposit} onChange={(e) => setSecurityDeposit(e.target.value)} placeholder="Enter security deposit" />

              <label>Maintenance Charges (â‚¹)</label>
              <input type="number" min="0" value={maintenanceCharges} onChange={(e) => setMaintenanceCharges(e.target.value)} placeholder="Enter maintenance charges" />

              <h3>Property Address</h3>
              <label>Complete Address</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Door no., street, landmark" />

              <label>Locality</label>
              <input type="text" value={locality} onChange={(e) => setLocality(e.target.value)} placeholder="Enter locality" />

              <label>City</label>
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Enter city" />

              <label>State</label>
              <input type="text" value={state} onChange={(e) => setState(e.target.value)} placeholder="Enter state" />

              <label>Amenities (comma separated)</label>
              <input type="text" value={amenitiesText} onChange={(e) => setAmenitiesText(e.target.value)} placeholder="Parking, Water, Wi-Fi, Lift" />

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
                    <span>ï¼‹</span>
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
          {['tenant', 'owner'].includes(user.role) && (
            <button
              type="button"
              className="wishlist-nav-button"
              onClick={() => {
                setShowChat((previous) => !previous)
                fetchChatThreads()
              }}
            >
              💬 Messages
            </button>
          )}
          {user.role === 'tenant' && (
            <button type="button" className="wishlist-nav-button" onClick={() => setShowWishlist((value) => !value)}>
              â™¡ My Wishlist ({wishlistProperties.length})
            </button>
          )}
          {user.role === 'tenant' && (
            <button type="button" className="wishlist-nav-button" onClick={() => { setShowEnquiryHistory((value) => !value); if (!showEnquiryHistory) fetchTenantRequests() }}>
              My Enquiry History
            </button>
          )}

          {user.role === 'tenant' && (
            <button type="button" className="wishlist-nav-button" onClick={() => {
              setShowVisitBookingHistory((value) => !value)
              if (!showVisitBookingHistory) fetchTenantRequests()
            }}>
              My Visit & Booking History
            </button>
          )}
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

        {/* CHAT PANEL */}
{showChat && (
  <section className="chat-panel">
    <div className="chat-header">
      <h2>Messages</h2>
      <button type="button" onClick={() => setShowChat(false)}>✕</button>
    </div>

    {chatError && <p className="chat-error">{chatError}</p>}

    <div className="chat-layout">
      <div className="chat-threads">
        {chatLoading && <p>Loading...</p>}

        {chatThreads.map((thread) => {
          const request = thread.request
          const otherPerson = user.role === 'tenant'
            ? request.owner?.name
            : request.tenant?.name

          return (
            <button
              type="button"
              key={request._id}
              className={`chat-thread ${activeChat?._id === request._id ? 'active' : ''}`}
              onClick={() => openChat(thread)}
            >
              <strong>{request.property?.title || 'Property'}</strong>
              <span>{otherPerson || 'User'}</span>
              <small>{request.requestType} · {request.status}</small>
              {thread.unreadCount > 0 && (
                <span className="chat-unread">{thread.unreadCount}</span>
              )}
            </button>
          )
        })}

        {!chatLoading && chatThreads.length === 0 && (
          <p>No conversations yet.</p>
        )}
      </div>

      <div className="chat-conversation">
        {activeChat ? (
          <>
            <div className="chat-person">
              <strong>
                {activeChat.property?.title || 'Conversation'}
              </strong>
              <span>
                {user.role === 'tenant'
                  ? activeChat.owner?.name
                  : activeChat.tenant?.name}
              </span>
            </div>

            <div className="chat-messages">
              {chatMessages.map((message) => {
                const mine =
                  String(message.sender?._id || message.sender) === String(userId)

                return (
                  <div
                    key={message._id}
                    className={`chat-message ${mine ? 'mine' : 'theirs'}`}
                  >
                    <p>{message.content}</p>
                    <small>
                      {new Date(message.createdAt).toLocaleString()}
                    </small>
                  </div>
                )
              })}

              {typingUsers[activeChat._id] && (
                <p className="chat-typing">
                  {typingUsers[activeChat._id]} is typing...
                </p>
              )}
            </div>

            <form className="chat-compose" onSubmit={sendChatMessage}>
              <input
                type="text"
                value={chatText}
                onChange={(event) => {
                  const value = event.target.value
                  setChatText(value)

                  if (activeChat?._id && socketRef.current?.connected) {
                    socketRef.current.emit(
                      value.trim() ? 'typing' : 'stop-typing',
                      { requestId: activeChat._id }
                    )
                  }
                }}
                placeholder="Type your message..."
                maxLength={2000}
              />
              <button type="submit" disabled={chatSending || !chatText.trim()}>
                {chatSending ? 'Sending...' : 'Send'}
              </button>
            </form>
          </>
        ) : (
          <p className="chat-empty">Select a conversation to start chatting.</p>
        )}
      </div>
    </div>
  </section>
)}

      {user.role === 'owner' && (
        <section className="owner-profile-section">
          <div className="owner-profile-heading">
            <div>
              <h2>Owner Profile & Verification</h2>
              <p>Submit your address details and a PDF/JPG/PNG identity or ownership document for admin review.</p>
            </div>
            <span className={`owner-verification-badge ${String(ownerProfile.ownerVerificationStatus || user.ownerVerificationStatus || 'Pending').toLowerCase().replaceAll(' ', '-')}`}>
              {ownerProfile.ownerVerificationStatus || user.ownerVerificationStatus || 'Pending'}
            </span>
          </div>
          {ownerProfileLoading ? <p>Loading owner profile...</p> : (
            <form className="owner-profile-form" onSubmit={handleOwnerProfileSubmit}>
              <label>Address<input required value={ownerProfile.ownerAddress || ''} onChange={(e) => setOwnerProfile((p) => ({ ...p, ownerAddress: e.target.value }))} placeholder="House number, street, area" /></label>
              <div className="owner-profile-grid">
                <label>City<input required value={ownerProfile.ownerCity || ''} onChange={(e) => setOwnerProfile((p) => ({ ...p, ownerCity: e.target.value }))} /></label>
                <label>State<input required value={ownerProfile.ownerState || ''} onChange={(e) => setOwnerProfile((p) => ({ ...p, ownerState: e.target.value }))} /></label>
                <label>Pincode<input required maxLength="6" inputMode="numeric" pattern="[0-9]{6}" value={ownerProfile.ownerPincode || ''} onChange={(e) => setOwnerProfile((p) => ({ ...p, ownerPincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))} /></label>
              </div>
              <label>Verification document (PDF, JPG or PNG; max 5 MB)
                <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => setVerificationFile(e.target.files?.[0] || null)} />
              </label>
              {ownerProfile.verificationDocumentName && <p className="owner-document-current">Uploaded: {ownerProfile.verificationDocumentName}</p>}
              {ownerProfile.verificationNote && <p className="owner-verification-note">Admin note: {ownerProfile.verificationNote}</p>}
              {ownerProfileMessage && <p className="owner-profile-message">{ownerProfileMessage}</p>}
              <button type="submit" disabled={ownerProfileSaving}>
                {ownerProfileSaving ? 'Submitting...' : 'Save Profile & Submit for Verification'}
              </button>
            </form>
          )}
        </section>
      )}

      {user.role === 'owner' && (
        <section className="owner-requests-section">
          <div className="owner-requests-heading">
            <div>
              <h2>Owner Dashboard â€“ Tenant Requests</h2>
              <p>Review enquiries, property visits and booking requests.</p>
            </div>
            <button onClick={fetchOwnerRequests} disabled={ownerRequestsLoading}>
              {ownerRequestsLoading ? 'Refreshing...' : 'Refresh Requests'}
            </button>
          </div>
          {ownerRequestsError && <p className="owner-request-error">{ownerRequestsError}</p>}
          <div className="owner-request-filters">
            {['All', 'Enquiry', 'Visit', 'Booking'].map((filter) => (
              <button key={filter} type="button" className={ownerRequestFilter === filter ? 'active' : ''} onClick={() => setOwnerRequestFilter(filter)}>
                {filter === 'All' ? 'All Requests' : `${filter} Requests`}
              </button>
            ))}
          </div>
          {!ownerRequestsLoading && ownerRequests.filter((r) => ownerRequestFilter === 'All' || r.requestType === ownerRequestFilter).length === 0 && !ownerRequestsError && (
            <p className="owner-no-requests">No {ownerRequestFilter === 'All' ? 'tenant' : ownerRequestFilter.toLowerCase()} requests received yet.</p>
          )}
          <div className="owner-request-list">
            {ownerRequests.filter((r) => ownerRequestFilter === 'All' || r.requestType === ownerRequestFilter).map((request) => (
              <article className="owner-request-card" key={request._id}>
                <div className="owner-request-topline">
                  <h3>{request.requestType} â€“ {request.property?.title || 'Property'}</h3>
                  <span className={`request-status status-${String(request.status).toLowerCase()}`}>{request.status}</span>
                </div>
                <p><strong>Tenant:</strong> {request.tenant?.name || 'Tenant'} ({request.tenant?.email || 'No email'})</p>
                {request.tenant?.phone && <p><strong>Phone:</strong> {request.tenant.phone}</p>}
                <p><strong>Property:</strong> {request.property?.location || 'Location unavailable'}</p>
                <p><strong>Message:</strong> {request.message || 'No message provided.'}</p>
                {request.preferredVisitDate && <p><strong>Preferred visit:</strong> {new Date(request.preferredVisitDate).toLocaleDateString()}</p>}
                {request.preferredMoveInDate && <p><strong>Move-in date:</strong> {new Date(request.preferredMoveInDate).toLocaleDateString()}</p>}
                {request.responseNote && <p><strong>Your response:</strong> {request.responseNote}</p>}
                {request.status === 'Pending' && (
                  <div className="owner-request-actions">
                    <input
                      type="text"
                      placeholder="Optional response note"
                      value={ownerResponseNotes[request._id] || ''}
                      onChange={(e) => setOwnerResponseNotes((prev) => ({ ...prev, [request._id]: e.target.value }))}
                    />
                    <button onClick={() => handleOwnerRequestResponse(request._id, 'Accepted')}>Accept</button>
                    <button className="owner-reject-button" onClick={() => handleOwnerRequestResponse(request._id, 'Rejected')}>Reject</button>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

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
            <label>Minimum Rent (â‚¹)</label>

            <input
              type="number"
              min="0"
              placeholder="Minimum rent"
              value={minRent}
              onChange={(e) => setMinRent(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Maximum Rent (â‚¹)</label>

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

      {user.role === 'tenant' && showEnquiryHistory && (
        <section className="tenant-wishlist-section tenant-enquiry-history">
          <div className="tenant-wishlist-heading">
            <div>
              <h2>My Enquiry History</h2>
              <p>Track the enquiries you have sent to property owners.</p>
            </div>
            <button type="button" onClick={fetchTenantRequests} disabled={tenantRequestsLoading}>
              {tenantRequestsLoading ? 'Loading...' : 'Refresh History'}
            </button>
          </div>
          {tenantRequestsLoading ? <p>Loading your enquiries...</p> : tenantRequestsError ? (
            <p className="tenant-history-error">{tenantRequestsError}</p>
          ) : tenantRequests.filter((request) => (request.requestType || request.type || 'Enquiry').toLowerCase() === 'enquiry').length === 0 ? (
            <p className="tenant-wishlist-empty">No enquiries sent yet. Open a property and select Contact Owner to send an enquiry.</p>
          ) : (
            <div className="tenant-wishlist-list">
              {tenantRequests.filter((request) => (request.requestType || request.type || 'Enquiry').toLowerCase() === 'enquiry').map((request) => (
                <article className="tenant-history-item" key={request._id}>
                  <div className="tenant-history-item-top">
                    <div>
                      <h3>{request.property?.title || request.property?.name || request.propertyTitle || 'Property enquiry'}</h3>
                      <p>{request.property?.location || request.property?.city || 'Location not available'}</p>
                    </div>
                    <span className={`tenant-history-status status-${String(request.status || 'Pending').toLowerCase().replace(/\s+/g, '-')}`}>
                      {request.status || 'Pending'}
                    </span>
                  </div>
                  <p className="tenant-history-message">{request.message || 'No message provided.'}</p>
                  <div className="tenant-history-meta">
                    <span>Owner: {request.owner?.name || request.property?.owner?.name || 'Property owner'}</span>
                    <span>Sent: {request.createdAt ? new Date(request.createdAt).toLocaleString() : 'Date unavailable'}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {user.role === 'tenant' && showVisitBookingHistory && (
        <section className="tenant-wishlist-section tenant-enquiry-history">
          <div className="tenant-wishlist-heading">
            <div>
              <h2>My Visit & Booking History</h2>
              <p>Track your property visit and booking requests.</p>
            </div>
            <button type="button" onClick={fetchTenantRequests} disabled={tenantRequestsLoading}>
              {tenantRequestsLoading ? 'Loading...' : 'Refresh History'}
            </button>
          </div>

          {tenantRequestsLoading ? (
            <p>Loading your requests...</p>
          ) : tenantRequestsError ? (
            <p className="tenant-history-error">{tenantRequestsError}</p>
          ) : tenantRequests.filter((request) => {
            const type = String(request.requestType || request.type || '').toLowerCase()
            return type === 'visit' || type === 'booking'
          }).length === 0 ? (
            <p className="tenant-wishlist-empty">No visit or booking requests found.</p>
          ) : (
            <div className="tenant-wishlist-list">
              {tenantRequests.filter((request) => {
                const type = String(request.requestType || request.type || '').toLowerCase()
                return type === 'visit' || type === 'booking'
              }).map((request) => {
                const type = String(request.requestType || request.type || '').toLowerCase()
                return (
                  <article className="tenant-history-item" key={request._id}>
                    <div className="tenant-history-item-top">
                      <div>
                        <h3>{request.property?.title || request.property?.name || request.propertyTitle || 'Property request'}</h3>
                        <p>{request.property?.location || request.property?.city || 'Location not available'}</p>
                      </div>
                      <span className={`tenant-history-status status-${String(request.status || 'Pending').toLowerCase().replace(/\s+/g, '-')}`}>
                        {request.status || 'Pending'}
                      </span>
                    </div>
                    <p><strong>Request type:</strong> {type === 'visit' ? 'Property Visit' : 'Booking'}</p>
                    {request.message && <p className="tenant-history-message">{request.message}</p>}
                    <div className="tenant-history-meta">
                      <span>Owner: {request.owner?.name || request.property?.owner?.name || 'Property owner'}</span>
                      <span>Sent: {request.createdAt ? new Date(request.createdAt).toLocaleString() : 'Date unavailable'}</span>
                    </div>
                    {type === 'booking' && request.status === 'Pending' && (
                      <button
                        type="button"
                        className="wishlist-remove-button"
                        disabled={cancellingRequest === request._id}
                        onClick={() => cancelTenantBooking(request)}
                      >
                        {cancellingRequest === request._id ? 'Cancelling...' : 'Cancel Booking'}
                      </button>
                    )}
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}
      {user.role === 'tenant' && showWishlist && (
        <section className="tenant-wishlist-section">
          <div className="tenant-wishlist-heading">
            <div>
              <h2>My Wishlist</h2>
              <p>Properties you have saved for later.</p>
            </div>
            <button type="button" onClick={fetchWishlist} disabled={wishlistLoading}>
              {wishlistLoading ? 'Loading...' : 'Refresh Wishlist'}
            </button>
          </div>
          {wishlistLoading ? <p>Loading wishlist...</p> : wishlistProperties.length === 0 ? (
            <p className="tenant-wishlist-empty">Your wishlist is empty. Save a property using the â™¡ button.</p>
          ) : (
            <div className="tenant-wishlist-list">
              {wishlistProperties.map((property) => (
                <div className="tenant-wishlist-item" key={property._id}>
                  <img src={property.image} alt={property.title} />
                  <div className="tenant-wishlist-item-info">
                    <h3>{property.title}</h3>
                    <p>{property.location}</p>
                    <strong>â‚¹{property.rent} / month</strong>
                  </div>
                  <div className="tenant-wishlist-item-actions">
                    <button type="button" onClick={() => { setSelectedProperty(property); setShowWishlist(false) }}>View Details</button>
                    <button type="button" className="wishlist-remove-button" disabled={!!wishlistBusy[property._id]} onClick={() => toggleWishlist(property)}>
                      {wishlistBusy[property._id] ? 'Removing...' : 'Remove'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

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
                    â‚¹{property.rent} / month
                  </h3>

                  <p>{property.type}</p>

                  {isOwnerProperty && (
                    <div className="owner-availability-control">
                      <label htmlFor={`availability-${property._id}`}>Availability</label>
                      <select
                        id={`availability-${property._id}`}
                        value={property.availabilityStatus || 'Available'}
                        disabled={!!availabilityUpdating[property._id]}
                        onChange={(e) => handlePropertyAvailability(property._id, e.target.value)}
                      >
                        <option value="Available">Available</option>
                        <option value="Not Available">Not Available</option>
                        <option value="Under Discussion">Under Discussion</option>
                      </select>
                    </div>
                  )}

                  <div className="property-actions">

                    {user.role === 'tenant' && (
                      <button
                        type="button"
                        className="wishlist-toggle-button"
                        disabled={!!wishlistBusy[property._id]}
                        onClick={() => toggleWishlist(property)}
                      >
                        {wishlistBusy[property._id] ? 'Saving...' : wishlistProperties.some((item) => String(item._id) === String(property._id)) ? 'â™¥ Saved' : 'â™¡ Add to Wishlist'}
                      </button>
                    )}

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
                          âœï¸ Edit
                        </button>

                        <button
                          className="delete-icon-button"
                          title="Delete Property"
                          aria-label="Delete Property"
                          onClick={() => handleDeleteProperty(property)}
                        >
                          ðŸ—‘ï¸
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

