import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import API from '../api/axios';
import { RiStickyNoteLine } from 'react-icons/ri';
import { HiOutlineDocumentDownload } from 'react-icons/hi';

const SharedNoteView = () => {
  const { id } = useParams();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await API.get(`/notes/public/${id}`);
        setNote(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Note not found or is no longer public.');
      } finally {
        setLoading(false);
      }
    };
    fetchNote();
  }, [id]);

  const processContent = (text) => text.replace(/\[\[(.+?)\]\]/g, '**🔗 $1**');

  const exportPDF = () => {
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
        <div style="margin-top: 40px; font-size: 10px; color: #888; border-top: 1px solid #eee; padding-top: 10px;">Shared via Smart Notes • Author: ${note.user?.name || 'Unknown'}</div>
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

  if (loading) {
    return (
      <div className="loading-state">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  if (error || !note) {
    return (
      <div className="shared-page" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <RiStickyNoteLine style={{ fontSize: '64px', color: 'var(--text-tertiary)', marginBottom: '24px' }} />
        <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--text-primary)', marginBottom: '8px' }}>Unavailable</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', textAlign: 'center', maxWidth: '400px' }}>{error}</p>
        <Link to="/" className="btn-primary" style={{ padding: '12px 24px' }}>Return to Smart Notes</Link>
      </div>
    );
  }

  return (
    <div className="shared-page">
      <header className="shared-header">
        <Link to="/" className="shared-brand">
          <RiStickyNoteLine />
          Smart Notes
        </Link>
        <div>
          <button onClick={exportPDF} className="btn-ghost" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px', padding: '8px 16px' }}>
            <HiOutlineDocumentDownload size={18} /> Export PDF
          </button>
        </div>
      </header>

      <main className="shared-main">
        <div className="shared-container">
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '8px', background: note.color || '#FFCC02' }}></div>
          
          <h1 className="shared-title">{note.title}</h1>
          
          <div className="shared-meta">
            <span>By <strong>{note.user?.name || 'Unknown'}</strong></span>
            <span>•</span>
            <span>{new Date(note.updatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>

          <div className="md-preview prose prose-invert max-w-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {processContent(note.content)}
            </ReactMarkdown>
          </div>

          {note.tags?.length > 0 && (
            <div style={{ marginTop: '48px', paddingTop: '24px', borderTop: '1px solid var(--separator)', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {note.tags.map((t, idx) => (
                <span key={idx} className="chip">
                  #{t}
                </span>
              ))}
            </div>
          )}
          
          {note.attachments?.length > 0 && (
            <div className="shared-attachments">
              <h3>Attachments</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {note.attachments.map((att, idx) => (
                  <div key={idx}>
                    <a 
                      href={`http://localhost:5000${att.url}`} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="attachment-link"
                    >
                      📎 {att.name} <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginLeft: '8px' }}>{(att.size / 1024).toFixed(1)} KB</span>
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default SharedNoteView;
