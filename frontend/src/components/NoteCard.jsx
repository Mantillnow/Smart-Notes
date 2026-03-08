import { HiOutlineTrash, HiOutlinePencil, HiOutlineDownload } from 'react-icons/hi';
import { BsPin, BsPinFill } from 'react-icons/bs';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const NoteCard = ({ note, onEdit, onDelete, onPin, allNotes }) => {
  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  const backlinks = allNotes?.filter(n =>
    n._id !== note._id && n.content?.includes(`[[${note.title}]]`)
  ) || [];

  const preview = (note.content || '').slice(0, 180);

  const exportPDF = (e) => {
    e.stopPropagation();
    import('html2pdf.js').then((module) => {
      const html2pdf = module.default;
      const element = document.createElement('div');
      element.style.padding = '30px';
      element.style.fontFamily = 'sans-serif';
      
      const tagHtml = note.tags?.map(t => `<span style="background:#eee;padding:4px 8px;border-radius:12px;margin-right:8px;font-size:12px;">${t}</span>`).join('') || '';
      
      element.innerHTML = `
        <h1 style="color: #111; margin-bottom: 20px;">${note.title}</h1>
        <div style="margin-bottom: 20px;">${tagHtml}</div>
        <div style="color: #333; line-height: 1.6; white-space: pre-wrap; font-size: 14px;">${note.content}</div>
        <div style="margin-top: 40px; font-size: 10px; color: #888; border-top: 1px solid #eee; padding-top: 10px;">Exported from Smart Notes application.</div>
      `;
      
      const opt = {
        margin:       10,
        filename:     `${note.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.pdf`,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2 },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
      };
      
      html2pdf().set(opt).from(element).save();
    });
  };

  return (
    <div className="note-card" style={{ '--accent': note.color || '#FFCC02' }} onClick={() => onEdit(note)}>
      <div className="note-card-top">
        <h3>{note.title}</h3>
        <button className={`pin-btn ${note.isPinned ? 'pinned' : ''}`}
          onClick={e => { e.stopPropagation(); onPin(note._id); }}>
          {note.isPinned ? <BsPinFill /> : <BsPin />}
        </button>
      </div>

      <div className="note-card-body">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{preview}</ReactMarkdown>
      </div>

      {note.tags?.length > 0 && (
        <div className="note-card-tags">
          {note.tags.map((t, i) => <span key={i} className="chip">{t}</span>)}
        </div>
      )}

      {backlinks.length > 0 && (
        <div className="note-backlink-badge">
          🔗 {backlinks.length} backlink{backlinks.length > 1 ? 's' : ''}
        </div>
      )}

      <div className="note-card-footer">
        <span className="note-date">{formatDate(note.updatedAt)}</span>
        <div className="note-card-actions">
          <button onClick={exportPDF} title="Export as PDF"><HiOutlineDownload /></button>
          <button onClick={e => { e.stopPropagation(); onEdit(note); }} title="Edit Note"><HiOutlinePencil /></button>
          <button className="delete" onClick={e => { e.stopPropagation(); if(window.confirm('Delete this note?')) onDelete(note._id); }} title="Delete Note">
            <HiOutlineTrash />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
