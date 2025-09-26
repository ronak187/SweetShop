import React, { useState, useEffect, createContext, useContext } from 'react';
import { ShoppingCart, User, Search, Plus, Edit, Trash2, RefreshCw, LogOut, Eye, EyeOff, Star } from 'lucide-react';

// Context for authentication
const AuthContext = createContext(null);

// Mock API service (replace with your actual API)
const API_BASE = 'http://localhost:8080/api';

const apiService = {
  async login(credentials) {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return response.json();
  },
  
  async register(userData) {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    return response.json();
  },
  
  async getSweets(token) {
    const response = await fetch(`${API_BASE}/sweets`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },
  
  async searchSweets(query, token) {
    const response = await fetch(`${API_BASE}/sweets/search?q=${query}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  },
  
  async purchaseSweet(id, token) {
    const response = await fetch(`${API_BASE}/sweets/${id}/purchase`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.json();
  }
};

// Mock data for demonstration
const mockSweets = [
  { id: 1, name: "Gulab Jamun", category: "Fried", price: 250, quantity: 15, image: "🍯" },
  { id: 2, name: "Rasgulla", category: "Syrup", price: 180, quantity: 20, image: "⚪" },
  { id: 3, name: "Kaju Katli", category: "Dry", price: 450, quantity: 8, image: "💎" },
  { id: 4, name: "Jalebi", category: "Fried", price: 200, quantity: 12, image: "🟡" },
  { id: 5, name: "Barfi", category: "Milk", price: 320, quantity: 10, image: "🟫" },
  { id: 6, name: "Ladoo", category: "Gram", price: 280, quantity: 18, image: "🟠" }
];

// Authentication Provider
const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, [token]);

  const login = async (credentials) => {
    try {
      // For demo, using mock authentication
      if (credentials.email === 'admin@sweetshop.com' && credentials.password === 'admin123') {
        const mockUser = { id: 1, email: credentials.email, role: 'ADMIN', name: 'Admin User' };
        const mockToken = 'mock-jwt-token-admin';
        
        setUser(mockUser);
        setToken(mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        localStorage.setItem('token', mockToken);
        return { success: true };
      } else if (credentials.email === 'user@sweetshop.com' && credentials.password === 'user123') {
        const mockUser = { id: 2, email: credentials.email, role: 'USER', name: 'Regular User' };
        const mockToken = 'mock-jwt-token-user';
        
        setUser(mockUser);
        setToken(mockToken);
        localStorage.setItem('user', JSON.stringify(mockUser));
        localStorage.setItem('token', mockToken);
        return { success: true };
      }
      return { success: false, error: 'Invalid credentials' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const register = async (userData) => {
    try {
      // Mock registration
      const mockUser = { id: Date.now(), email: userData.email, role: 'USER', name: userData.name };
      const mockToken = 'mock-jwt-token-new-user';
      
      setUser(mockUser);
      setToken(mockToken);
      localStorage.setItem('user', JSON.stringify(mockUser));
      localStorage.setItem('token', mockToken);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook to use auth context
const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

// Login Component
const LoginForm = ({ onSwitchToRegister }) => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    const result = await login(formData);
    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-6xl animate-bounce delay-100">🍯</div>
          <div className="absolute top-20 right-20 text-5xl animate-pulse delay-200">💎</div>
          <div className="absolute bottom-20 left-20 text-7xl animate-bounce delay-300">🟡</div>
          <div className="absolute bottom-10 right-10 text-6xl animate-pulse delay-400">⚪</div>
          <div className="absolute top-1/2 left-1/4 text-5xl animate-bounce delay-500">🟠</div>
          <div className="absolute top-1/3 right-1/3 text-6xl animate-pulse delay-600">🟫</div>
        </div>
      </div>
      
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Sweet Shop</h1>
          <p className="text-gray-600">Welcome back! Please sign in.</p>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your email"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all pr-12"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-200 disabled:opacity-50"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Don't have an account?{' '}
            <button
              onClick={onSwitchToRegister}
              className="text-orange-600 hover:text-orange-700 font-semibold"
            >
              Sign Up
            </button>
          </p>
        </div>
        
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm font-medium text-blue-800 mb-2">Demo Credentials:</p>
          <p className="text-xs text-blue-700">Admin: admin@sweetshop.com / admin123</p>
          <p className="text-xs text-blue-700">User: user@sweetshop.com / user123</p>
        </div>
      </div>
    </div>
  );
};

// Register Component
const RegisterForm = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    setLoading(true);
    setError('');
    
    const result = await register(formData);
    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleInputChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-400 via-pink-500 to-orange-600">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 text-6xl animate-bounce delay-100">🍯</div>
          <div className="absolute top-20 right-20 text-5xl animate-pulse delay-200">💎</div>
          <div className="absolute bottom-20 left-20 text-7xl animate-bounce delay-300">🟡</div>
          <div className="absolute bottom-10 right-10 text-6xl animate-pulse delay-400">⚪</div>
        </div>
      </div>
      
      <div className="bg-white/95 backdrop-blur-sm rounded-2xl shadow-2xl p-8 w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Join Sweet Shop</h1>
          <p className="text-gray-600">Create your account to get started.</p>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your full name"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
              placeholder="Enter your email"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                value={formData.password}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all pr-12"
                placeholder="Create a password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              required
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all"
              placeholder="Confirm your password"
            />
          </div>
          
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white py-3 rounded-lg font-semibold hover:from-purple-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-200 disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <p className="text-gray-600">
            Already have an account?{' '}
            <button
              onClick={onSwitchToLogin}
              className="text-purple-600 hover:text-purple-700 font-semibold"
            >
              Sign In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Sweet Card Component
const SweetCard = ({ sweet, onPurchase, onEdit, onDelete, onRestock, isAdmin }) => {
  const [loading, setLoading] = useState(false);
  
  const handlePurchase = async () => {
    setLoading(true);
    await onPurchase(sweet.id);
    setLoading(false);
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      <div className="relative p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="text-4xl mb-2">{sweet.image}</div>
          <div className="flex space-x-1">
            {[1,2,3,4,5].map((star) => (
              <Star key={star} size={16} className="text-yellow-400 fill-current" />
            ))}
          </div>
        </div>
        
        <h3 className="text-xl font-bold text-gray-800 mb-2">{sweet.name}</h3>
        <p className="text-sm text-gray-600 mb-3 bg-gray-100 px-2 py-1 rounded-full inline-block">
          {sweet.category}
        </p>
        
        <div className="flex justify-between items-center mb-4">
          <span className="text-2xl font-bold text-orange-600">₹{sweet.price}</span>
          <span className={`text-sm px-2 py-1 rounded-full ${
            sweet.quantity > 5 ? 'bg-green-100 text-green-800' : 
            sweet.quantity > 0 ? 'bg-yellow-100 text-yellow-800' : 
            'bg-red-100 text-red-800'
          }`}>
            {sweet.quantity > 0 ? `${sweet.quantity} in stock` : 'Out of stock'}
          </span>
        </div>
        
        <div className="flex flex-col space-y-2">
          <button
            onClick={handlePurchase}
            disabled={sweet.quantity === 0 || loading}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 px-4 rounded-lg font-semibold hover:from-orange-600 hover:to-red-600 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 flex items-center justify-center"
          >
            {loading ? <RefreshCw className="animate-spin mr-2" size={18} /> : <ShoppingCart className="mr-2" size={18} />}
            {loading ? 'Processing...' : 'Purchase'}
          </button>
          
          {isAdmin && (
            <div className="flex space-x-2">
              <button
                onClick={() => onEdit(sweet)}
                className="flex-1 bg-blue-500 text-white py-2 px-3 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center"
              >
                <Edit size={16} className="mr-1" />
                Edit
              </button>
              <button
                onClick={() => onRestock(sweet)}
                className="flex-1 bg-green-500 text-white py-2 px-3 rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center"
              >
                <RefreshCw size={16} className="mr-1" />
                Restock
              </button>
              <button
                onClick={() => onDelete(sweet.id)}
                className="flex-1 bg-red-500 text-white py-2 px-3 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center"
              >
                <Trash2 size={16} />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Add/Edit Sweet Modal
const SweetModal = ({ sweet, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    quantity: '',
    image: '🍯'
  });

  useEffect(() => {
    if (sweet) {
      setFormData(sweet);
    } else {
      setFormData({
        name: '',
        category: '',
        price: '',
        quantity: '',
        image: '🍯'
      });
    }
  }, [sweet]);

  const sweetEmojis = ['🍯', '⚪', '💎', '🟡', '🟫', '🟠', '🔴', '🟣', '🟢'];

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity)
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          {sweet ? 'Edit Sweet' : 'Add New Sweet'}
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              placeholder="Sweet name"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
            <select
              required
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
            >
              <option value="">Select category</option>
              <option value="Fried">Fried</option>
              <option value="Syrup">Syrup</option>
              <option value="Dry">Dry</option>
              <option value="Milk">Milk</option>
              <option value="Gram">Gram</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹)</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData(prev => ({ ...prev, price: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              placeholder="Price"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
            <input
              type="number"
              required
              min="0"
              value={formData.quantity}
              onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              placeholder="Quantity"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Icon</label>
            <div className="flex flex-wrap gap-2">
              {sweetEmojis.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, image: emoji }))}
                  className={`text-2xl p-2 rounded-lg border-2 hover:scale-110 transition-transform ${
                    formData.image === emoji ? 'border-orange-500 bg-orange-50' : 'border-gray-200'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>
          
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white py-2 px-4 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all"
            >
              {sweet ? 'Update' : 'Add'} Sweet
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Restock Modal
const RestockModal = ({ sweet, isOpen, onClose, onRestock }) => {
  const [quantity, setQuantity] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onRestock(sweet.id, parseInt(quantity));
    setQuantity('');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-sm mx-4">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Restock Sweet</h2>
        <p className="text-gray-600 mb-4">
          Current stock: <span className="font-semibold">{sweet?.quantity || 0}</span> units
        </p>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Add Quantity
            </label>
            <input
              type="number"
              required
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none"
              placeholder="Quantity to add"
            />
          </div>
          
          <div className="flex space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-500 text-white py-2 px-4 rounded-lg hover:bg-gray-600 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600 transition-colors"
            >
              Restock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main Dashboard Component
const Dashboard = () => {
  const { user, logout } = useAuth();
  const [sweets, setSweets] = useState(mockSweets);
  const [filteredSweets, setFilteredSweets] = useState(mockSweets);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSweet, setEditingSweet] = useState(null);
  const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
  const [restockingSweet, setRestockingSweet] = useState(null);
  const [loading, setLoading] = useState(false);

  const categories = ['All', 'Fried', 'Syrup', 'Dry', 'Milk', 'Gram'];
  const isAdmin = user?.role === 'ADMIN';

  useEffect(() => {
    filterSweets();
  }, [searchQuery, selectedCategory, sweets]);

  const filterSweets = () => {
    let filtered = sweets;
    
    if (searchQuery) {
      filtered = filtered.filter(sweet =>
        sweet.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sweet.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedCategory && selectedCategory !== 'All') {
      filtered = filtered.filter(sweet => sweet.category === selectedCategory);
    }
    
    setFilteredSweets(filtered);
  };

  const handlePurchase = async (sweetId) => {
    setSweets(prev => prev.map(sweet => 
      sweet.id === sweetId && sweet.quantity > 0
        ? { ...sweet, quantity: sweet.quantity - 1 }
        : sweet
    ));
  };

  const handleAddSweet = () => {
    setEditingSweet(null);
    setIsModalOpen(true);
  };

  const handleEditSweet = (sweet) => {
    setEditingSweet(sweet);
    setIsModalOpen(true);
  };

  const handleSaveSweet = (sweetData) => {
    if (editingSweet) {
      setSweets(prev => prev.map(sweet => 
        sweet.id === editingSweet.id 
          ? { ...sweet, ...sweetData }
          : sweet
      ));
    } else {
      const newSweet = {
        ...sweetData,
        id: Date.now()
      };
      setSweets(prev => [...prev, newSweet]);
    }
    setIsModalOpen(false);
    setEditingSweet(null);
  };

  const handleDeleteSweet = (sweetId) => {
    if (window.confirm('Are you sure you want to delete this sweet?')) {
      setSweets(prev => prev.filter(sweet => sweet.id !== sweetId));
    }
  };

  const handleRestockSweet = (sweet) => {
    setRestockingSweet(sweet);
    setIsRestockModalOpen(true);
  };

  const handleRestock = (sweetId, quantity) => {
    setSweets(prev => prev.map(sweet => 
      sweet.id === sweetId 
        ? { ...sweet, quantity: sweet.quantity + quantity }
        : sweet
    ));
    setIsRestockModalOpen(false);
    setRestockingSweet(null);
  };

  return (
    <div className="min-h-screen relative">
      {/* Animated background with sweet patterns */}
      <div className="fixed inset-0 bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-10 left-10 text-6xl animate-bounce delay-100">🍯</div>
          <div className="absolute top-20 right-20 text-5xl animate-pulse delay-200">💎</div>
          <div className="absolute bottom-20 left-20 text-7xl animate-bounce delay-300">🟡</div>
          <div className="absolute bottom-10 right-10 text-6xl animate-pulse delay-400">⚪</div>
          <div className="absolute top-1/2 left-1/4 text-5xl animate-bounce delay-500">🟠</div>
          <div className="absolute top-1/3 right-1/3 text-6xl animate-pulse delay-600">🟫</div>
          <div className="absolute top-3/4 left-3/4 text-5xl animate-bounce delay-700">🔴</div>
          <div className="absolute top-1/4 right-1/4 text-6xl animate-pulse delay-800">🟣</div>
        </div>
      </div>

      {/* Header */}
      <header className="relative z-10 bg-white/80 backdrop-blur-md shadow-lg sticky top-0">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="text-3xl">🍯</div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Sweet Shop</h1>
                <p className="text-sm text-gray-600">Delicious sweets for everyone</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="text-gray-600" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-800">{user?.name}</p>
                  <p className="text-xs text-gray-600">{user?.role}</p>
                </div>
              </div>
              
              <button
                onClick={logout}
                className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors flex items-center space-x-2"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-8">
        {/* Search and Filters */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              {/* Search */}
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search sweets..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
                />
              </div>
              
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
              >
                {categories.map(category => (
                  <option key={category} value={category === 'All' ? '' : category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Add Sweet Button (Admin only) */}
            {isAdmin && (
              <button
                onClick={handleAddSweet}
                className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-blue-600 transition-all flex items-center space-x-2 transform hover:scale-105"
              >
                <Plus size={20} />
                <span>Add Sweet</span>
              </button>
            )}
          </div>
        </div>

        {/* Stats Cards (Admin only) */}
        {isAdmin && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100">Total Sweets</p>
                  <p className="text-3xl font-bold">{sweets.length}</p>
                </div>
                <div className="text-4xl opacity-80">🍯</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100">In Stock</p>
                  <p className="text-3xl font-bold">{sweets.filter(s => s.quantity > 0).length}</p>
                </div>
                <div className="text-4xl opacity-80">✅</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-yellow-500 to-orange-500 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100">Low Stock</p>
                  <p className="text-3xl font-bold">{sweets.filter(s => s.quantity > 0 && s.quantity <= 5).length}</p>
                </div>
                <div className="text-4xl opacity-80">⚠️</div>
              </div>
            </div>
            
            <div className="bg-gradient-to-br from-red-500 to-red-600 text-white p-6 rounded-xl shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-red-100">Out of Stock</p>
                  <p className="text-3xl font-bold">{sweets.filter(s => s.quantity === 0).length}</p>
                </div>
                <div className="text-4xl opacity-80">❌</div>
              </div>
            </div>
          </div>
        )}

        {/* Sweets Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {loading ? (
            <div className="col-span-full flex justify-center items-center py-20">
              <RefreshCw className="animate-spin text-orange-500" size={48} />
            </div>
          ) : filteredSweets.length > 0 ? (
            filteredSweets.map(sweet => (
              <SweetCard
                key={sweet.id}
                sweet={sweet}
                onPurchase={handlePurchase}
                onEdit={handleEditSweet}
                onDelete={handleDeleteSweet}
                onRestock={handleRestockSweet}
                isAdmin={isAdmin}
              />
            ))
          ) : (
            <div className="col-span-full text-center py-20">
              <div className="text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-700 mb-2">No sweets found</h3>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="mt-16 text-center py-8">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6">
            <p className="text-gray-600 mb-2">
              Made with ❤️ for sweet lovers everywhere
            </p>
            <div className="flex justify-center space-x-2 text-2xl">
              <span className="animate-bounce delay-100">🍯</span>
              <span className="animate-bounce delay-200">💎</span>
              <span className="animate-bounce delay-300">🟡</span>
              <span className="animate-bounce delay-400">⚪</span>
              <span className="animate-bounce delay-500">🟠</span>
            </div>
          </div>
        </footer>
      </main>

      {/* Modals */}
      <SweetModal
        sweet={editingSweet}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingSweet(null);
        }}
        onSave={handleSaveSweet}
      />

      <RestockModal
        sweet={restockingSweet}
        isOpen={isRestockModalOpen}
        onClose={() => {
          setIsRestockModalOpen(false);
          setRestockingSweet(null);
        }}
        onRestock={handleRestock}
      />
    </div>
  );
};

// Auth Layout Component
const AuthLayout = () => {
  const [isLogin, setIsLogin] = useState(true);

  return isLogin ? (
    <LoginForm onSwitchToRegister={() => setIsLogin(false)} />
  ) : (
    <RegisterForm onSwitchToLogin={() => setIsLogin(true)} />
  );
};

// Main App Component
const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600">
        <div className="text-center">
          <RefreshCw className="animate-spin text-white mb-4 mx-auto" size={48} />
          <p className="text-white text-xl">Loading Sweet Shop...</p>
        </div>
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthLayout />;
};

// Root Component
const SweetShopApp = () => {
  return (
    <AuthProvider>
      <App />
    </AuthProvider>
  );
};

export default SweetShopApp;