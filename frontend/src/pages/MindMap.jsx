import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { ReactFlow, useNodesState, useEdgesState, Background, Controls, MiniMap } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import NoteModal from '../components/NoteModal';
import toast from 'react-hot-toast';

const API = '/api';
const TAG_COLORS = ['#FFCC02', '#FF9500', '#34C759', '#007AFF', '#AF52DE', '#FF2D55', '#00C7BE', '#5856D6'];

const MindMap = () => {
  const { token } = useAuth();
  const [notes, setNotes] = useState([]);
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState(null);

  const headers = useMemo(() => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }), [token]);

  const fetchNotes = useCallback(async () => {
    try {
      const res = await fetch(`${API}/notes`, { headers });
      const data = await res.json();
      setNotes(data);
    } catch {}
  }, [headers]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  useEffect(() => {
    if (!notes.length) return;
    const allTags = [...new Set(notes.flatMap(n => n.tags || []))];
    const cx = 500, cy = 400;
    const noteRadius = 280;
    const tagRadius = 140;

    const tagNodes = allTags.map((tag, i) => {
      const angle = (2 * Math.PI * i) / Math.max(allTags.length, 1);
      return {
        id: `tag-${tag}`,
        data: { label: `#${tag}` },
        position: { x: cx + tagRadius * Math.cos(angle) - 50, y: cy + tagRadius * Math.sin(angle) - 18 },
        className: 'mind-tag-node',
        style: {
          background: TAG_COLORS[i % TAG_COLORS.length],
          color: '#1c1c1e',
          borderRadius: 20,
          padding: '8px 18px',
          fontWeight: 600,
          fontSize: 13,
          border: 'none',
          boxShadow: `0 2px 8px ${TAG_COLORS[i % TAG_COLORS.length]}40`,
        },
      };
    });

    const noteNodes = notes.map((note, i) => {
      const angle = (2 * Math.PI * i) / notes.length;
      return {
        id: note._id,
        data: { label: note.title },
        position: { x: cx + noteRadius * Math.cos(angle) - 70, y: cy + noteRadius * Math.sin(angle) - 22 },
        style: {
          background: '#2c2c2e',
          color: '#f5f5f7',
          borderRadius: 12,
          padding: '10px 16px',
          fontSize: 13,
          fontWeight: 500,
          border: `2px solid ${note.color || '#3a3a3c'}`,
          cursor: 'pointer',
          maxWidth: 160,
        },
      };
    });

    const edgeList = [];
    notes.forEach(note => {
      (note.tags || []).forEach(tag => {
        edgeList.push({
          id: `e-${note._id}-${tag}`,
          source: note._id,
          target: `tag-${tag}`,
          style: { stroke: '#48484a', strokeWidth: 1.5 },
          animated: true,
          type: 'default',
        });
      });
    });

    setNodes([...tagNodes, ...noteNodes]);
    setEdges(edgeList);
  }, [notes, setNodes, setEdges]);

  const handleNodeClick = useCallback((_, node) => {
    if (node.id.startsWith('tag-')) return;
    const note = notes.find(n => n._id === node.id);
    if (note) { setEditNote(note); setShowModal(true); }
  }, [notes]);

  const handleSubmit = async (noteData) => {
    try {
      await fetch(`${API}/notes/${editNote._id}`, { method: 'PUT', headers, body: JSON.stringify(noteData) });
      toast.success('Note updated');
      setShowModal(false);
      setEditNote(null);
      fetchNotes();
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div className="page mindmap-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Mind Map</h1>
          <p className="page-subtitle">{notes.length} note{notes.length !== 1 ? 's' : ''} — click to edit</p>
        </div>
      </div>
      <div className="mindmap-canvas">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={handleNodeClick}
          fitView
          minZoom={0.3}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#2c2c2e" gap={24} />
          <Controls showInteractive={false} />
          <MiniMap nodeColor={() => '#007AFF'} maskColor="rgba(0,0,0,0.7)"
            style={{ background: '#1c1c1e', borderRadius: 8, border: '1px solid #3a3a3c' }} />
        </ReactFlow>
      </div>
      {showModal && <NoteModal note={editNote} onSubmit={handleSubmit} onClose={() => { setShowModal(false); setEditNote(null); }} />}
    </div>
  );
};

export default MindMap;
