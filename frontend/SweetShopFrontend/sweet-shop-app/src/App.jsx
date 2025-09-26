import React, { useState, useEffect, createContext, useContext } from 'react';
import axios from 'axios';
import { ShoppingCart, User, Search, Plus, Edit, Trash2, RefreshCw, LogOut, Eye, EyeOff, Star, X } from 'lucide-react';

// ==================================
// API & AUTH SETUP
// ==================================
const AuthContext = createContext(null);
const API_BASE = 'http://localhost:8088/api';

const apiService = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

apiService.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const { data } = await apiService.post('/auth/login', credentials);
    if (data.token) {
      // THIS IS THE FIX: Decode the token to get the role
      const decodedToken = JSON.parse(atob(data.token.split('.')[1]));
      const loggedInUser = {
        email: decodedToken.sub,
        role: decodedToken.roles && decodedToken.roles.length > 0 ? decodedToken.roles[0] : 'ROLE_USER',
      };
      setUser(loggedInUser);
      localStorage.setItem('user', JSON.stringify(loggedInUser));
      localStorage.setItem('token', data.token);
    }
  };

  const register = async (userData) => {
    await apiService.post('/auth/register', userData);
    await login({ email: userData.email, password: userData.password });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

const useAuth = () => useContext(AuthContext);

// ==================================
// UI COMPONENTS
// ==================================

const Hero = () => (
  <div className="relative rounded-3xl overflow-hidden h-64 md:h-80 mb-12 shadow-2xl shadow-orange-200/50">
    <img
      src="https://bakewithzoha.com/wp-content/uploads/2023/04/gulab-jamun-3-scaled.jpg"
      alt="Delicious Gulab Jamun banner"
      className="w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
    <div className="absolute bottom-0 left-0 p-6 md:p-10">
      <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2 drop-shadow-lg">
        Taste of Tradition
      </h1>
      <p className="text-lg text-white/90 drop-shadow-md max-w-lg">
        Experience authentic Indian sweets, crafted with love and delivered right to you.
      </p>
    </div>
  </div>
);

const SweetCard = ({ sweet, onPurchase, isAdmin, onEdit, onDelete, onRestock }) => {
  const [isPurchasing, setIsPurchasing] = useState(false);

  const handlePurchase = async () => {
    setIsPurchasing(true);
    try {
      await onPurchase(sweet.id);
    } catch (error) {
      console.error("Purchase failed", error);
    }
    setIsPurchasing(false);
  };

  return (
    <div className="bg-white/70 backdrop-blur-md rounded-2xl shadow-lg hover:shadow-2xl hover:shadow-orange-200/50 transform hover:-translate-y-2 transition-all duration-300 overflow-hidden flex flex-col group">
      <div className="relative h-48">
        <img src={sweet.image} alt={sweet.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
             onError={(e) => { e.target.onerror = null; e.target.src='https://placehold.co/600x400/FFF0F5/FF69B4?text=Sweet+Image'; }}
        />
        <div className="absolute top-3 right-3 bg-gradient-to-r from-pink-500 to-orange-400 text-white px-3 py-1 text-xs font-bold rounded-full shadow-md">
          {sweet.category}
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <h3 className="text-xl font-bold text-gray-800 mb-2 truncate">{sweet.name}</h3>
        
        <div className="flex justify-between items-center mb-4">
          <span className="text-2xl font-bold text-gray-800">₹{sweet.price.toFixed(2)}</span>
          <span className={`text-sm font-semibold px-2.5 py-1 rounded-full ${
            sweet.quantity > 5 ? 'bg-green-100 text-green-800' : 
            sweet.quantity > 0 ? 'bg-yellow-100 text-yellow-800' : 
            'bg-red-100 text-red-800'
          }`}>
            {sweet.quantity > 0 ? `${sweet.quantity} in stock` : 'Out of stock'}
          </span>
        </div>

        <div className="mt-auto space-y-2">
          <button
            onClick={handlePurchase}
            disabled={sweet.quantity === 0 || isPurchasing}
            className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white py-2.5 px-4 rounded-lg font-semibold hover:from-orange-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 transition-all duration-200 flex items-center justify-center"
          >
            {isPurchasing ? <RefreshCw className="animate-spin mr-2" size={18} /> : <ShoppingCart className="mr-2" size={18} />}
            {isPurchasing ? 'Processing...' : 'Purchase'}
          </button>
          
          {isAdmin && (
            <div className="flex space-x-2">
              <button onClick={() => onEdit(sweet)} className="flex-1 bg-gray-200 text-gray-700 py-2 px-3 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center text-sm"><Edit size={16} className="mr-1.5" />Edit</button>
              <button onClick={() => onRestock(sweet)} className="flex-1 bg-gray-200 text-gray-700 py-2 px-3 rounded-lg hover:bg-gray-300 transition-colors flex items-center justify-center text-sm"><RefreshCw size={16} className="mr-1.5" />Restock</button>
              <button onClick={() => onDelete(sweet.id)} className="flex-1 bg-red-500 text-white py-2 px-3 rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center text-sm"><Trash2 size={16} className="mr-1.5" />Delete</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AuthForm = ({ isLogin, onSwitch, onSubmit, loading: formLoading, error }) => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-200 via-pink-200 to-purple-200 p-4">
            <div className="w-full max-w-md bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-500">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 mb-2">{isLogin ? 'Welcome Back!' : 'Create Account'}</h1>
                    <p className="text-gray-600">{isLogin ? 'Sign in to your sweet paradise.' : 'Join the world of sweets.'}</p>
                </div>

                {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-r-lg" role="alert"><p>{error}</p></div>}

                <form onSubmit={handleSubmit} className="space-y-6">
                    {!isLogin && (
                        <div>
                            <label className="block text-gray-700 text-sm font-bold mb-2">Name</label>
                            <input type="text" name="name" onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all" placeholder="Your Name" />
                        </div>
                    )}
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
                        <input type="email" name="email" onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all" placeholder="you@example.com" />
                    </div>
                    <div>
                        <label className="block text-gray-700 text-sm font-bold mb-2">Password</label>
                        <div className="relative">
                            <input type={showPassword ? "text" : "password"} name="password" onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all pr-12" placeholder="••••••••" />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"><Eye size={20} /></button>
                        </div>
                    </div>
                    <button type="submit" disabled={formLoading} className="w-full bg-gradient-to-r from-orange-500 to-pink-500 text-white py-3 rounded-lg font-semibold hover:from-orange-600 hover:to-pink-600 transform hover:scale-105 transition-all duration-200 disabled:opacity-50 flex justify-center items-center">
                        {formLoading ? <RefreshCw className="animate-spin" size={24}/> : (isLogin ? 'Sign In' : 'Sign Up')}
                    </button>
                </form>
                <div className="mt-6 text-center">
                    <p className="text-gray-600">
                        {isLogin ? "Don't have an account?" : "Already have an account?"}{' '}
                        <button onClick={onSwitch} className="text-orange-600 hover:text-orange-700 font-semibold">{isLogin ? 'Sign Up' : 'Sign In'}</button>
                    </p>
                </div>
            </div>
        </div>
    );
};

const SweetModal = ({ sweet, isOpen, onClose, onSave }) => {
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(false);
  
    useEffect(() => {
        setFormData(sweet || { name: '', category: '', price: '', quantity: '', image: 'https://placehold.co/600x400/FFF0F5/FF69B4?text=Sweet+Image' });
    }, [sweet, isOpen]);

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onSave({ ...formData, price: parseFloat(formData.price), quantity: parseInt(formData.quantity) });
        } catch(e) { console.error(e) }
        setLoading(false);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 w-full max-w-lg mx-4 shadow-2xl animate-in fade-in-0 zoom-in-95">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">{sweet ? 'Edit Sweet' : 'Add New Sweet'}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
                </div>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                        <input name="name" value={formData.name || ''} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
                        <input name="category" value={formData.category || ''} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Price (₹)</label>
                        <input type="number" name="price" value={formData.price || ''} onChange={handleChange} required min="0" step="0.01" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                        <input type="number" name="quantity" value={formData.quantity || ''} onChange={handleChange} required min="0" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"/>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Image URL</label>
                        <input name="image" value={formData.image || ''} onChange={handleChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"/>
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-700 py-2 px-5 rounded-lg hover:bg-gray-300 font-semibold">Cancel</button>
                        <button type="submit" disabled={loading} className="bg-gradient-to-r from-orange-500 to-pink-500 text-white py-2 px-5 rounded-lg hover:from-orange-600 hover:to-pink-600 disabled:opacity-50 font-semibold flex items-center">{loading ? <><RefreshCw className="animate-spin mr-2" size={18}/> Saving...</> : 'Save'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const RestockModal = ({ sweet, isOpen, onClose, onRestock }) => {
    const [amount, setAmount] = useState(10);
    const [loading, setLoading] = useState(false);
  
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await onRestock(sweet.id, amount);
        } catch(e) { console.error(e) }
        setLoading(false);
    };
    
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 w-full max-w-sm mx-4 shadow-2xl animate-in fade-in-0 zoom-in-95">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold text-gray-800">Restock: {sweet.name}</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600"><X size={24}/></button>
                </div>
                <p className="text-gray-600 mb-4">Current stock: <span className="font-bold">{sweet.quantity}</span></p>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Quantity to Add</label>
                        <input type="number" value={amount} onChange={(e) => setAmount(parseInt(e.target.value) || 1)} required min="1" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"/>
                    </div>
                    <div className="flex justify-end space-x-3">
                        <button type="button" onClick={onClose} className="bg-gray-200 text-gray-700 py-2 px-5 rounded-lg hover:bg-gray-300 font-semibold">Cancel</button>
                        <button type="submit" disabled={loading} className="bg-green-500 text-white py-2 px-5 rounded-lg hover:bg-green-600 disabled:opacity-50 font-semibold flex items-center">{loading ? <><RefreshCw className="animate-spin mr-2" size={18}/> Restocking...</> : 'Restock'}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};


// ==================================
// MAIN APP & DASHBOARD
// ==================================
const Dashboard = () => {
    const { user, logout } = useAuth();
    const [sweets, setSweets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    const [isSweetModalOpen, setIsSweetModalOpen] = useState(false);
    const [editingSweet, setEditingSweet] = useState(null);
    const [isRestockModalOpen, setIsRestockModalOpen] = useState(false);
    const [restockingSweet, setRestockingSweet] = useState(null);

    const isAdmin = user?.role === 'ROLE_ADMIN';

    const fetchSweets = async () => {
        try {
            setLoading(true);
            const response = await apiService.get('/sweets');
            setSweets(response.data);
            setError('');
        } catch (err) {
            setError(err.response?.data?.message || err.message || 'Failed to fetch sweets.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSweets();
    }, []);

    const handleSaveSweet = async (sweetData) => {
        try {
            if (editingSweet) {
                await apiService.put(`/sweets/${editingSweet.id}`, sweetData);
            } else {
                await apiService.post('/sweets', sweetData);
            }
            setIsSweetModalOpen(false);
            setEditingSweet(null);
            fetchSweets();
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this sweet?')) {
            try {
                await apiService.delete(`/sweets/${id}`);
                fetchSweets();
            } catch (err) {
                setError(err.response?.data?.message || err.message);
            }
        }
    };

    const handleRestock = async (id, amount) => {
        try {
            await apiService.post(`/sweets/${id}/restock?amount=${amount}`);
            setIsRestockModalOpen(false);
            setRestockingSweet(null);
            fetchSweets();
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        }
    };
    
    const handlePurchase = async (id) => {
        try {
            await apiService.post(`/sweets/${id}/purchase`);
            fetchSweets();
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        }
    };

    const openEditModal = (sweet) => {
        setEditingSweet(sweet);
        setIsSweetModalOpen(true);
    };

    const openRestockModal = (sweet) => {
        setRestockingSweet(sweet);
        setIsRestockModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-orange-50/50">
            <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-40">
                <div className="container mx-auto px-6 py-4 flex justify-between items-center">
                    <div className="flex items-center space-x-3">
                        <span className="text-3xl animate-bounce">🍬</span>
                        <h1 className="text-2xl font-bold text-gray-800">AI Kata Sweet Shop</h1>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="text-right">
                            <p className="font-semibold text-gray-700">{user.email}</p>
                            <p className="text-sm text-gray-500 font-bold">{user.role}</p>
                        </div>
                        <button onClick={logout} className="bg-red-500 text-white p-2 rounded-full hover:bg-red-600 transition-colors transform hover:scale-110">
                            <LogOut size={20} />
                        </button>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-6 py-8">
                <Hero />

                {error && <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-r-lg" role="alert"><p>{error}</p></div>}
                
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <h2 className="text-3xl font-bold text-gray-700">Our Collection</h2>
                    {isAdmin && (
                        <button onClick={() => { setEditingSweet(null); setIsSweetModalOpen(true); }} className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-5 py-2.5 rounded-lg font-semibold hover:from-orange-600 hover:to-pink-600 flex items-center space-x-2 transition-transform transform hover:scale-105 shadow-lg hover:shadow-xl">
                            <Plus size={20}/>
                            <span>Add New Sweet</span>
                        </button>
                    )}
                </div>

                {loading ? (
                    <div className="text-center py-20">
                        <RefreshCw className="animate-spin text-orange-500 mx-auto" size={48} />
                        <p className="mt-4 text-gray-600">Loading delicious sweets...</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {sweets.map(sweet => (
                            <SweetCard 
                                key={sweet.id} 
                                sweet={sweet} 
                                onPurchase={handlePurchase}
                                isAdmin={isAdmin}
                                onEdit={openEditModal}
                                onDelete={handleDelete}
                                onRestock={openRestockModal}
                            />
                        ))}
                    </div>
                )}
            </main>

            <SweetModal 
                isOpen={isSweetModalOpen}
                onClose={() => { setIsSweetModalOpen(false); setEditingSweet(null); }}
                onSave={handleSaveSweet}
                sweet={editingSweet}
            />
            
            <RestockModal
                isOpen={!!restockingSweet}
                onClose={() => setRestockingSweet(null)}
                onRestock={handleRestock}
                sweet={restockingSweet}
            />
        </div>
    );
};
  
const App = () => {
    const { user, login, register, loading } = useAuth();
    const [isLoginView, setIsLoginView] = useState(true);
    const [error, setError] = useState('');
    const [formLoading, setFormLoading] = useState(false);
  
    const handleAuthSubmit = async (formData) => {
      setError('');
      setFormLoading(true);
      try {
        if (isLoginView) {
          await login({ email: formData.email, password: formData.password });
        } else {
          await register({ name: formData.name, email: formData.email, password: formData.password });
        }
      } catch (err) {
        setError(err.response?.data || err.message || 'Authentication failed. Please check your credentials.');
      }
      setFormLoading(false);
    };
    
    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-orange-100">
            <RefreshCw className="animate-spin text-orange-500" size={48}/>
        </div>
    );
  
    return user ? <Dashboard /> : <AuthForm 
                                      isLogin={isLoginView} 
                                      onSwitch={() => setIsLoginView(!isLoginView)} 
                                      onSubmit={handleAuthSubmit}
                                      error={error}
                                      loading={formLoading}
                                   />;
};
  
// Root Component
const SweetShopApp = () => (
    <AuthProvider>
        <App />
    </AuthProvider>
);
  
export default SweetShopApp;

