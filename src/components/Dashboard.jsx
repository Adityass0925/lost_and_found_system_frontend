import { useEffect, useState } from 'react';
import API from '../api';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState('');
    const [newItem, setNewItem] = useState({ 
        itemName: '', description: '', type: 'Lost', location: '', contactInfo: '' 
    });
    const navigate = useNavigate();

    // Fetch all items from the database
    const fetchItems = async () => {
        try {
            const res = await API.get('/items');
            setItems(res.data);
        } catch (err) {
            console.error("Failed to fetch items", err);
        }
    };

    // Handle Search functionality (Q1.b & Q2.a)
    const handleSearch = async () => {
        try {
            const res = await API.get(`/items/search?name=${search}`);
            setItems(res.data);
        } catch (err) {
            alert("Search failed");
        }
    };

    // Add a new Lost or Found item
    const handleAddItem = async (e) => {
        e.preventDefault();
        try {
            await API.post('/items', newItem);
            alert("Item reported successfully!");
            setNewItem({ itemName: '', description: '', type: 'Lost', location: '', contactInfo: '' });
            fetchItems(); // Refresh the list
        } catch (err) {
            alert("Unauthorized: Please login again.");
        }
    };

    // Delete an item entry
    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this report?")) {
            try {
                await API.delete(`/items/${id}`);
                fetchItems();
            } catch (err) {
                alert("Could not delete item");
            }
        }
    };

    // Logout and clear JWT token (Q2.b)
    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login'); // Protect route: Redirect if not logged in
        } else {
            fetchItems();
        }
    }, [navigate]);

    return (
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto', fontFamily: 'Arial' }}>
            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>
                <h2>Campus Lost & Found</h2>
                <button onClick={handleLogout} style={{ padding: '8px 15px', background: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Logout
                </button>
            </header>

            {/* --- Search Section --- */}
            <div style={{ margin: '20px 0', display: 'flex', gap: '10px' }}>
                <input 
                    type="text" 
                    placeholder="Search by item name..." 
                    style={{ flex: 1, padding: '10px' }} 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)} 
                />
                <button onClick={handleSearch} style={{ padding: '10px 20px', background: '#007bff', color: 'white', border: 'none' }}>Search</button>
                <button onClick={fetchItems} style={{ padding: '10px 10px' }}>Reset</button>
            </div>

            {/* --- Add Item Form --- */}
            <section style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '30px' }}>
                <h3>Report a New Item</h3>
                <form onSubmit={handleAddItem} style={{ display: 'grid', gridTemplateColumns: '1-fr 1-fr', gap: '10px' }}>
                    <input type="text" placeholder="Item Name" value={newItem.itemName} onChange={(e) => setNewItem({...newItem, itemName: e.target.value})} required />
                    <select value={newItem.type} onChange={(e) => setNewItem({...newItem, type: e.target.value})}>
                        <option value="Lost">Lost</option>
                        <option value="Found">Found</option>
                    </select>
                    <input type="text" placeholder="Location" value={newItem.location} onChange={(e) => setNewItem({...newItem, location: e.target.value})} required />
                    <input type="text" placeholder="Contact (Phone/Email)" value={newItem.contactInfo} onChange={(e) => setNewItem({...newItem, contactInfo: e.target.value})} required />
                    <textarea 
                        placeholder="Description" 
                        style={{ gridColumn: 'span 2', padding: '10px' }} 
                        value={newItem.description} 
                        onChange={(e) => setNewItem({...newItem, description: e.target.value})} 
                        required 
                    />
                    <button type="submit" style={{ gridColumn: 'span 2', padding: '10px', background: '#28a745', color: 'white', border: 'none', fontWeight: 'bold' }}>
                        Submit Entry
                    </button>
                </form>
            </section>

            {/* --- Items List --- */}
            <section>
                <h3>Recent Reports</h3>
                <div style={{ display: 'grid', gap: '15px' }}>
                    {items.length > 0 ? items.map(item => (
                        <div key={item._id} style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '5px', position: 'relative' }}>
                            <span style={{ 
                                float: 'right', 
                                padding: '3px 8px', 
                                borderRadius: '10px', 
                                fontSize: '12px', 
                                background: item.type === 'Lost' ? '#ffeeba' : '#d4edda' 
                            }}>
                                {item.type}
                            </span>
                            <h4>{item.itemName}</h4>
                            <p style={{ margin: '5px 0' }}>{item.description}</p>
                            <div style={{ fontSize: '13px', color: '#666' }}>
                                <strong>Location:</strong> {item.location} | <strong>Contact:</strong> {item.contactInfo}
                            </div>
                            <button 
                                onClick={() => handleDelete(item._id)} 
                                style={{ marginTop: '10px', background: 'none', border: 'none', color: '#dc3545', cursor: 'pointer', textDecoration: 'underline' }}
                            >
                                Delete My Entry
                            </button>
                        </div>
                    )) : <p>No items found.</p>}
                </div>
            </section>
        </div>
    );
};

export default Dashboard;