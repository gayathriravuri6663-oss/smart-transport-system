import { useEffect, useState } from 'react';
import { transportAPI } from '../../services/api';
import toast from 'react-hot-toast';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';

const emptyForm = {
  transportType: 'Bus',
  name: '',
  source: '',
  destination: '',
  departureTime: '',
  arrivalTime: '',
  duration: '',
  travelDate: new Date().toISOString().split('T')[0],
  availableSeats: 40,
  totalSeats: 40,
  price: 0,
  operator: '',
  amenities: '',
  isActive: true,
};

const AdminTransports = () => {
  const [transports, setTransports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState('');

  const fetchTransports = async () => {
    setLoading(true);
    try {
      const { data } = await transportAPI.getAll({ search, limit: 50 });
      setTransports(data.data);
    } catch {
      setTransports([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTransports(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      amenities: form.amenities ? form.amenities.split(',').map((a) => a.trim()) : [],
      availableSeats: parseInt(form.availableSeats),
      totalSeats: parseInt(form.totalSeats),
      price: parseFloat(form.price),
    };
    try {
      if (editing) {
        await transportAPI.update(editing, payload);
        toast.success('Transport updated!');
      } else {
        await transportAPI.create(payload);
        toast.success('Transport created!');
      }
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm);
      fetchTransports();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    }
  };

  const handleEdit = (t) => {
    setEditing(t._id);
    setForm({
      ...t,
      travelDate: new Date(t.travelDate).toISOString().split('T')[0],
      amenities: (t.amenities || []).join(', '),
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this transport?')) return;
    try {
      await transportAPI.delete(id);
      toast.success('Transport deleted');
      fetchTransports();
    } catch {
      toast.error('Delete failed');
    }
  };

  return (
    <>
      <Navbar />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Manage Transports</h1>
          <button
            onClick={() => { setShowForm(true); setEditing(null); setForm(emptyForm); }}
            className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white hover:bg-primary-700"
          >
            <Plus className="h-4 w-4" /> Add Transport
          </button>
        </div>

        <div className="mb-4 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search transports..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm"
            />
          </div>
          <button onClick={fetchTransports} className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-medium hover:bg-gray-200">
            Search
          </button>
        </div>

        {showForm && (
          <form onSubmit={handleSubmit} className="mb-6 rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 font-semibold">{editing ? 'Edit' : 'Add'} Transport</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <select value={form.transportType} onChange={(e) => setForm({ ...form, transportType: e.target.value })} className="rounded-lg border px-3 py-2 text-sm">
                {['Bus', 'Train', 'Flight', 'Car', 'Bike'].map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
              {['name', 'source', 'destination', 'departureTime', 'arrivalTime', 'duration', 'operator'].map((f) => (
                <input key={f} type="text" placeholder={f} required={['name', 'source', 'destination'].includes(f)} value={form[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })} className="rounded-lg border px-3 py-2 text-sm capitalize" />
              ))}
              <input type="date" value={form.travelDate} onChange={(e) => setForm({ ...form, travelDate: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
              <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
              <input type="number" placeholder="Available Seats" value={form.availableSeats} onChange={(e) => setForm({ ...form, availableSeats: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
              <input type="number" placeholder="Total Seats" value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
              <input type="text" placeholder="Amenities (comma separated)" value={form.amenities} onChange={(e) => setForm({ ...form, amenities: e.target.value })} className="rounded-lg border px-3 py-2 text-sm" />
            </div>
            <div className="mt-4 flex gap-2">
              <button type="submit" className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white">{editing ? 'Update' : 'Create'}</button>
              <button type="button" onClick={() => { setShowForm(false); setEditing(null); }} className="rounded-lg border px-4 py-2 text-sm">Cancel</button>
            </div>
          </form>
        )}

        {loading ? <LoadingSpinner /> : (
          <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Seats</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {transports.map((t) => (
                  <tr key={t._id} className="border-b hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium">{t.name}</td>
                    <td className="px-4 py-3">{t.transportType}</td>
                    <td className="px-4 py-3">{t.source} → {t.destination}</td>
                    <td className="px-4 py-3">₹{t.price}</td>
                    <td className="px-4 py-3">{t.availableSeats}/{t.totalSeats}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => handleEdit(t)} className="text-blue-600 hover:text-blue-800"><Pencil className="h-4 w-4" /></button>
                        <button onClick={() => handleDelete(t._id)} className="text-red-600 hover:text-red-800"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <Footer />
    </>
  );
};

export default AdminTransports;
