import { useState, useEffect, useRef } from 'react';
import { HiOutlineX, HiOutlineEye, HiOutlinePencilAlt, HiOutlinePaperClip, HiOutlineUsers, HiOutlineBell, HiOutlineDocumentText } from 'react-icons/hi';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import API from '../api/axios';
import toast from 'react-hot-toast';

const COLORS = [
  '#FFCC02', '#FF9500', '#FF3B30', '#FF2D55', '#AF52DE',
  '#5856D6', '#007AFF', '#34C759', '#00C7BE', '#8E8E93'
];

const NoteModal = ({ note, onSubmit, onClose }) => {
  const [activeTab, setActiveTab] = useState('editor');
  
  // Editor State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [color, setColor] = useState('#FFCC02');
  const [preview, setPreview] = useState(false);

  // Advanced feature state
  const [attachments, setAttachments] = useState([]);
  const [isPublic, setIsPublic] = useState(false);
  const [collaborators, setCollaborators] = useState([]);
  const [reminders, setReminders] = useState([]);
  
  // Temp inputs
  const [collabEmail, setCollabEmail] = useState('');
  const [reminderDate, setReminderDate] = useState('');
  const fileInputRef = useRef();

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setTags(note.tags || []);
      setColor(note.color || '#FFCC02');
      setAttachments(note.attachments || []);
      setIsPublic(note.isPublic || false);
      setCollaborators(note.collaborators || []);
      setReminders(note.reminders || []);
    }
  }, [note]);

  const addTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const t = tagInput.trim().toLowerCase();
      if (!tags.includes(t)) setTags([...tags, t]);
      setTagInput('');
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onSubmit({ title: title.trim(), content: content.trim(), tags, color });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !note) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await API.post(`/notes/${note._id}/attachments`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setAttachments([...attachments, res.data.attachment]);
      toast.success('File uploaded');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    }
  };

  const handleToggleShare = async () => {
    if (!note) return;
    try {
      const res = await API.put(`/notes/${note._id}/share`);
      setIsPublic(res.data.isPublic);
      toast.success(res.data.message);
      if (res.data.isPublic) {
        navigator.clipboard.writeText(`${window.location.origin}/shared/${note._id}`);
        toast.success('Public link copied to clipboard!');
      }
    } catch (error) {
      toast.error('Failed to toggle share');
    }
  };

  const handleAddCollaborator = async (e) => {
    e.preventDefault();
    if (!note || !collabEmail) return;
    try {
      const res = await API.post(`/notes/${note._id}/collaborators`, { email: collabEmail });
      setCollaborators(res.data.collaborators);
      setCollabEmail('');
      toast.success('Collaborator added');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add collaborator');
    }
  };

  const handleAddReminder = async (e) => {
    e.preventDefault();
    if (!note || !reminderDate) return;
    try {
      const res = await API.post(`/notes/${note._id}/reminders`, { date: reminderDate });
      setReminders(res.data.reminders);
      setReminderDate('');
      toast.success('Reminder set');
    } catch (error) {
      toast.error('Failed to set reminder');
    }
  };

  const processContent = (text) => text.replace(/\[\[(.+?)\]\]/g, '**🔗 $1**');

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px', width: '90%' }}>
        <div className="modal-bar">
          <h2>{note ? 'Edit Note' : 'New Note'}</h2>
          <div className="modal-bar-actions">
            <button className="close-btn" onClick={onClose}><HiOutlineX /></button>
          </div>
        </div>

        {note && (
          <div className="modal-tabs">
            <button 
              className={`modal-tab ${activeTab === 'editor' ? 'active' : ''}`}
              onClick={() => setActiveTab('editor')}
              type="button"
            >
              <HiOutlineDocumentText /> Editor
            </button>
            <button 
              className={`modal-tab ${activeTab === 'attachments' ? 'active' : ''}`}
              onClick={() => setActiveTab('attachments')}
              type="button"
            >
              <HiOutlinePaperClip /> Attachments ({attachments.length})
            </button>
            <button 
              className={`modal-tab ${activeTab === 'collab' ? 'active' : ''}`}
              onClick={() => setActiveTab('collab')}
              type="button"
            >
              <HiOutlineUsers /> Collaborate
            </button>
            <button 
              className={`modal-tab ${activeTab === 'reminders' ? 'active' : ''}`}
              onClick={() => setActiveTab('reminders')}
              type="button"
            >
              <HiOutlineBell /> Reminders
            </button>
          </div>
        )}

        <div className="modal-body pb-0">
          {activeTab === 'editor' && (
            <form id="note-form" onSubmit={submit}>
              <input
                className="modal-title-input"
                type="text"
                placeholder="Title"
                value={title}
                onChange={e => setTitle(e.target.value)}
                autoFocus
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
                 <button
                    className={`toggle-btn ${preview ? 'on' : ''}`}
                    onClick={() => setPreview(!preview)}
                    type="button"
                  >
                    {preview ? <><HiOutlinePencilAlt /> Write</> : <><HiOutlineEye /> Preview</>}
                  </button>
              </div>

              {preview ? (
                <div className="md-preview">
                  {content ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {processContent(content)}
                    </ReactMarkdown>
                  ) : (
                    <p className="placeholder-text">Nothing to preview</p>
                  )}
                </div>
              ) : (
                <textarea
                  className="modal-content-input"
                  placeholder="Start writing… (Markdown supported)"
                  value={content}
                  onChange={e => setContent(e.target.value)}
                />
              )}

              <div className="modal-meta mt-4">
                <div className="tags-area">
                  <div className="chips">
                    {tags.map((t, i) => (
                      <span key={i} className="chip removable">
                        {t}
                        <button type="button" onClick={() => setTags(tags.filter(x => x !== t))}>×</button>
                      </span>
                    ))}
                  </div>
                  <input
                    className="tag-field"
                    type="text"
                    placeholder="Add tag ↵"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={addTag}
                  />
                </div>

                <div className="color-row">
                  {COLORS.map(c => (
                    <button
                      key={c}
                      type="button"
                      className={`color-swatch ${color === c ? 'selected' : ''}`}
                      style={{ background: c }}
                      onClick={() => setColor(c)}
                    />
                  ))}
                </div>
              </div>
            </form>
          )}

          {activeTab === 'attachments' && (
             <div>
               <div className="setting-group">
                 <div className="setting-info">
                   <h3>Upload File</h3>
                   <p>Images and documents up to 10MB.</p>
                 </div>
                 <input type="file" ref={fileInputRef} style={{ display: 'none' }} onChange={handleFileUpload} />
                 <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-primary">
                   Select File
                 </button>
               </div>
               
               {attachments.length > 0 ? (
                 <div className="item-list">
                   {attachments.map((att, idx) => (
                     <div key={idx} className="item-row">
                       <a href={`http://localhost:5000${att.url}`} target="_blank" rel="noreferrer" style={{ color: 'var(--blue)', textDecoration: 'none', fontWeight: '500' }}>
                         {att.name}
                       </a>
                       <span className="item-subtitle">{(att.size / 1024).toFixed(1)} KB</span>
                     </div>
                   ))}
                 </div>
               ) : (
                 <div className="placeholder-text" style={{ border: '1px dashed var(--separator)', borderRadius: 'var(--radius-md)' }}>
                    No attachments yet.
                 </div>
               )}
             </div>
          )}

          {activeTab === 'collab' && (
            <div>
               <div className="setting-group">
                 <div className="setting-info">
                   <h3>Public Sharing</h3>
                   <p>Anyone with the link can view this note.</p>
                 </div>
                 <button onClick={handleToggleShare} type="button" className={isPublic ? 'btn-danger-ghost' : 'btn-ghost'}>
                   {isPublic ? 'Make Private' : 'Make Public'}
                 </button>
               </div>

               <div style={{ marginTop: '24px' }}>
                 <div className="section-label">Collaborators ({collaborators.length})</div>
                 <form onSubmit={handleAddCollaborator} className="input-row">
                   <div className="input-wrapper">
                     <input 
                        type="email" 
                        placeholder="Collaborator's email address" 
                        className="input-field"
                        value={collabEmail}
                        onChange={e => setCollabEmail(e.target.value)}
                     />
                   </div>
                   <button type="submit" className="btn-primary">Invite</button>
                 </form>

                 <div className="item-list">
                   {collaborators.map((c, idx) => (
                     <div key={idx} className="item-row">
                       <span>{c.user}</span>
                       <span className="chip">{c.role}</span>
                     </div>
                   ))}
                 </div>
               </div>
            </div>
          )}

          {activeTab === 'reminders' && (
             <div>
                <form onSubmit={handleAddReminder} className="input-row" style={{ alignItems: 'flex-end', background: 'var(--bg-tertiary)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--separator)' }}>
                  <div className="input-wrapper">
                    <label>Date & Time</label>
                    <input 
                       type="datetime-local" 
                       className="input-field"
                       value={reminderDate}
                       onChange={e => setReminderDate(e.target.value)}
                    />
                  </div>
                  <button type="submit" className="btn-primary">Set Reminder</button>
                </form>

                <div className="item-list" style={{ marginTop: '24px' }}>
                   {reminders.map((r, idx) => (
                     <div key={idx} className="item-row">
                       <span style={{ fontWeight: '500' }}>{new Date(r.date).toLocaleString()}</span>
                       <span className="chip" style={{ background: r.isNotified ? 'rgba(52, 199, 89, 0.15)' : 'rgba(0, 122, 255, 0.15)', color: r.isNotified ? 'var(--green)' : 'var(--blue)' }}>
                         {r.isNotified ? 'Notified' : 'Pending'}
                       </span>
                     </div>
                   ))}
                   {reminders.length === 0 && <p className="placeholder-text">No reminders set.</p>}
                 </div>
             </div>
          )}
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
          {activeTab === 'editor' && (
            <button type="submit" form="note-form" className="btn-primary" disabled={!title.trim() || !content.trim()}>
              {note ? 'Save Changes' : 'Create Note'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default NoteModal;
