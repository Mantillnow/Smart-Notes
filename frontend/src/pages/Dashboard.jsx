import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import NoteCard from '../components/NoteCard';
import NoteModal from '../components/NoteModal';
import toast from 'react-hot-toast';
import { HiOutlinePlus, HiOutlineSearch, HiOutlineX } from 'react-icons/hi';

const API = '/api';

const Dashboard = () => {
  const { user, token } = useAuth();
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState(null);

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  useEffect(() => { fetchNotes(); }, []);

  const fetchNotes = async () => {
    try {
      const res = await fetch(`${API}/notes`, { headers });
      const data = await res.json();
      setNotes(data);
    } catch { toast.error('Failed to load notes'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (noteData) => {
    try {
      const url = editNote ? `${API}/notes/${editNote._id}` : `${API}/notes`;
      const method = editNote ? 'PUT' : 'POST';
      const res = await fetch(url, { method, headers, body: JSON.stringify(noteData) });
      if (!res.ok) throw new Error();
      toast.success(editNote ? 'Note updated' : 'Note created');
      setShowModal(false);
      setEditNote(null);
      fetchNotes();
    } catch { toast.error('Something went wrong'); }
  };

  const handleDeleteNote = async (id) => {
    try {
      await fetch(`${API}/notes/${id}`, { method: 'DELETE', headers });
      toast.success('Note deleted');
      fetchNotes();
    } catch { toast.error('Failed to delete'); }
  };

  const handlePinNote = async (id) => {
    try {
      await fetch(`${API}/notes/${id}/pin`, { method: 'PUT', headers });
      fetchNotes();
    } catch { toast.error('Failed to pin'); }
  };

  const handleEdit = (note) => { setEditNote(note); setShowModal(true); };

  const filtered = notes.filter(n =>
    n.title.toLowerCase().includes(search.toLowerCase()) ||
    n.content.toLowerCase().includes(search.toLowerCase()) ||
    n.tags?.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  const pinned = filtered.filter(n => n.isPinned);
  const others = filtered.filter(n => !n.isPinned);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Notes</h1>
          <p className="page-subtitle">{notes.length} note{notes.length !== 1 ? 's' : ''}</p>
        </div>
        <div className="page-actions">
          <div className="search-wrapper">
            <HiOutlineSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="search-clear" onClick={() => setSearch('')}>
                <HiOutlineX />
              </button>
            )}
          </div>
          <button className="btn-primary" onClick={() => { setEditNote(null); setShowModal(true); }}>
            <HiOutlinePlus />
            <span>New Note</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h2>No notes yet</h2>
          <p>Create your first note to get started</p>
          <button className="btn-primary" onClick={() => { setEditNote(null); setShowModal(true); }}>
            <HiOutlinePlus /> New Note
          </button>
        </div>
      ) : (
        <div className="notes-container">
          {pinned.length > 0 && (
            <section>
              <h2 className="section-label">Pinned</h2>
              <div className="notes-grid">
                {pinned.map(note => (
                  <NoteCard key={note._id} note={note} allNotes={notes}
                    onEdit={handleEdit} onDelete={handleDeleteNote} onPin={handlePinNote} />
                ))}
              </div>
            </section>
          )}
          <section>
            {pinned.length > 0 && <h2 className="section-label">All Notes</h2>}
            <div className="notes-grid">
              {others.map(note => (
                <NoteCard key={note._id} note={note} allNotes={notes}
                  onEdit={handleEdit} onDelete={handleDeleteNote} onPin={handlePinNote} />
              ))}
            </div>
          </section>
        </div>
      )}

      {showModal && (
        <NoteModal
          note={editNote}
          onSubmit={handleSubmit}
          onClose={() => { setShowModal(false); setEditNote(null); }}
        />
      )}
    </div>
  );
};

export default Dashboard;
