import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import NoteModal from '../components/NoteModal';
import toast from 'react-hot-toast';
import { HiOutlinePlus } from 'react-icons/hi';

const API = '/api';

const COLUMNS = [
  { id: 'todo', label: 'To Do', color: '#FF9500', emoji: '📋' },
  { id: 'in-progress', label: 'In Progress', color: '#007AFF', emoji: '🔄' },
  { id: 'done', label: 'Done', color: '#34C759', emoji: '✅' },
];

const KanbanBoard = () => {
  const { token } = useAuth();
  const [notes, setNotes] = useState([]);
  const [dragOverCol, setDragOverCol] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState(null);

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  useEffect(() => { fetchNotes(); }, []);

  const fetchNotes = async () => {
    try {
      const res = await fetch(`${API}/notes`, { headers });
      setNotes(await res.json());
    } catch {}
  };

  const handleDragStart = (e, noteId) => {
    e.dataTransfer.setData('text/plain', noteId);
    e.currentTarget.classList.add('dragging');
  };

  const handleDragEnd = (e) => {
    e.currentTarget.classList.remove('dragging');
    setDragOverCol(null);
  };

  const handleDrop = async (e, status) => {
    e.preventDefault();
    setDragOverCol(null);
    const noteId = e.dataTransfer.getData('text/plain');
    try {
      await fetch(`${API}/notes/${noteId}`, { method: 'PUT', headers, body: JSON.stringify({ status }) });
      fetchNotes();
    } catch { toast.error('Failed to move note'); }
  };

  const handleSubmit = async (noteData) => {
    try {
      const url = editNote ? `${API}/notes/${editNote._id}` : `${API}/notes`;
      const method = editNote ? 'PUT' : 'POST';
      const body = editNote ? noteData : { ...noteData, status: 'todo' };
      await fetch(url, { method, headers, body: JSON.stringify(body) });
      toast.success(editNote ? 'Updated' : 'Task created');
      setShowModal(false);
      setEditNote(null);
      fetchNotes();
    } catch { toast.error('Something went wrong'); }
  };

  const uncategorized = notes.filter(n => !n.status || n.status === 'none');

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Kanban</h1>
          <p className="page-subtitle">Drag and drop to organize</p>
        </div>
        <button className="btn-primary" onClick={() => { setEditNote(null); setShowModal(true); }}>
          <HiOutlinePlus /> New Task
        </button>
      </div>

      <div className="kanban-columns">
        {COLUMNS.map(col => {
          const colNotes = notes.filter(n => n.status === col.id);
          return (
            <div
              key={col.id}
              className={`kanban-col ${dragOverCol === col.id ? 'drop-target' : ''}`}
              onDragOver={e => { e.preventDefault(); setDragOverCol(col.id); }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={e => handleDrop(e, col.id)}
            >
              <div className="kanban-col-head" style={{ borderColor: col.color }}>
                <span>{col.emoji} {col.label}</span>
                <span className="kanban-badge">{colNotes.length}</span>
              </div>
              <div className="kanban-col-body">
                {colNotes.length === 0 ? (
                  <div className="kanban-drop-zone">Drop here</div>
                ) : (
                  colNotes.map(note => (
                    <div
                      key={note._id}
                      className="kanban-item"
                      draggable
                      onDragStart={e => handleDragStart(e, note._id)}
                      onDragEnd={handleDragEnd}
                      onClick={() => { setEditNote(note); setShowModal(true); }}
                      style={{ '--item-color': note.color || col.color }}
                    >
                      <h4>{note.title}</h4>
                      <p>{(note.content || '').slice(0, 80)}</p>
                      {note.tags?.length > 0 && (
                        <div className="chips small">
                          {note.tags.slice(0, 3).map((t, i) => <span key={i} className="chip mini">{t}</span>)}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {uncategorized.length > 0 && (
        <div className="kanban-uncategorized-section">
          <h3 className="section-label">Uncategorized — drag to a column</h3>
          <div className="kanban-uncategorized-grid">
            {uncategorized.map(note => (
              <div
                key={note._id}
                className="kanban-item"
                draggable
                onDragStart={e => handleDragStart(e, note._id)}
                onDragEnd={handleDragEnd}
                style={{ '--item-color': note.color || '#8E8E93' }}
              >
                <h4>{note.title}</h4>
                <p>{(note.content || '').slice(0, 60)}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {showModal && <NoteModal note={editNote} onSubmit={handleSubmit} onClose={() => { setShowModal(false); setEditNote(null); }} />}
    </div>
  );
};

export default KanbanBoard;
