// src/App.jsx
import React, { useEffect, useState } from 'react';
import { supabase } from './supabaseClient';

export default function App() {
  const [inventory, setInventory] = useState([]);
  const [itemName, setItemName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch data from Supabase when the app loads
  useEffect(() => {
    if (!supabase) {
      setErrorMsg('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to mini-erp/.env and restart the dev server.');
      return;
    }
    fetchInventory();
  }, []);

  async function fetchInventory() {
    if (!supabase) {
      setErrorMsg('Cannot fetch inventory because Supabase is not initialized.');
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('inventory')
      .select('*')
      .order('id', { ascending: true });
    
    if (error) {
      console.error('Error fetching data:', error);
      setErrorMsg(error.message || 'Error fetching inventory');
      setInventory([]);
    } else {
      setInventory(data || []);
      setErrorMsg('');
    }
    setLoading(false);
  }

  // Insert a new item into the database
  async function addItem(e) {
    e.preventDefault();
    if (!supabase) {
      setErrorMsg('Cannot add item because Supabase is not initialized.');
      return;
    }
    if (!itemName || !quantity || !price) return;

    const { error } = await supabase
      .from('inventory')
      .insert([{ item_name: itemName, quantity: parseInt(quantity), price: parseFloat(price) }]);

    if (error) {
      console.error('Error adding item:', error);
      setErrorMsg(error.message || 'Error adding item');
    } else {
      setItemName('');
      setQuantity('');
      setPrice('');
      setErrorMsg('');
      fetchInventory(); // Refresh the list
    }
  }

  // Delete an item from the database
  async function deleteItem(id) {
    if (!supabase) {
      setErrorMsg('Cannot delete item because Supabase is not initialized.');
      return;
    }

    const { error } = await supabase
      .from('inventory')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting item:', error);
      setErrorMsg(error.message || 'Error deleting item');
    } else {
      setErrorMsg('');
      fetchInventory(); // Refresh the list
    }
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1>🏭 Mini ERP: Inventory Dashboard</h1>
      </header>

      {/* Add Item Form */}
      <form onSubmit={addItem} style={styles.form}>
        <h3>Add New Stock Item</h3>
        <input 
          type="text" placeholder="Item Name" value={itemName}
          onChange={(e) => setItemName(e.target.value)} style={styles.input} required 
        />
        <input 
          type="number" placeholder="Quantity" value={quantity}
          onChange={(e) => setQuantity(e.target.value)} style={styles.input} required 
        />
        <input 
          type="number" step="0.01" placeholder="Price ($)" value={price}
          onChange={(e) => setPrice(e.target.value)} style={styles.input} required 
        />
        <button type="submit" style={styles.button}>Add Item</button>
      </form>

      {errorMsg && <div style={styles.error}>{errorMsg}</div>}
      {/* Inventory Display Grid */}
      <h3>Current Stock Records</h3>
      {loading ? <p>Loading inventory...</p> : (
        <table style={styles.table}>
          <thead>
            <tr style={styles.thRow}>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Item Name</th>
              <th style={styles.th}>Quantity</th>
              <th style={styles.th}>Price</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((item) => (
              <tr key={item.id} style={styles.tr}>
                <td style={styles.td}>{item.id}</td>
                <td style={styles.td}><strong>{item.item_name}</strong></td>
                <td style={styles.td}>{item.quantity} units</td>
                <td style={styles.td}>${parseFloat(item.price).toFixed(2)}</td>
                <td style={styles.td}>
                  <button onClick={() => deleteItem(item.id)} style={styles.deleteBtn}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

// Basic structural styles to keep it organized
const styles = {
  container: { maxWidth: '800px', margin: '0 auto', padding: '20px', fontFamily: 'Segoe UI, sans-serif' },
  header: { borderBottom: '2px solid #eaeaea', marginBottom: '20px', paddingBottom: '10px' },
  form: { display: 'flex', flexDirection: 'column', gap: '10px', backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '6px', marginBottom: '30px' },
  input: { padding: '10px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc' },
  button: { padding: '10px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '10px' },
  thRow: { backgroundColor: '#374151', color: 'white' },
  th: { padding: '12px', textAlign: 'left' },
  tr: { borderBottom: '1px solid #e5e7eb' },
  td: { padding: '12px' },
  deleteBtn: { backgroundColor: '#ef4444', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' },
  error: { marginBottom: '20px', padding: '12px', borderRadius: '6px', backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' }
};