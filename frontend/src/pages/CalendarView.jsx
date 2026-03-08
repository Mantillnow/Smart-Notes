import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import NoteModal from '../components/NoteModal';
import toast from 'react-hot-toast';
import { HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi';

const API = '/api';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const CalendarView = () => {
  const { token } = useAuth();
  const [notes, setNotes] = useState([]);
  const [current, setCurrent] = useState(new Date());
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState(null);

  const headers = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };

  useEffect(() => {
    fetch(`${API}/notes`, { headers }).then(r => r.json()).then(setNotes).catch(() => {});
  }, []);

  const today = new Date();

  const { cells, notesByDay } = useMemo(() => {
    const y = current.getFullYear(), m = current.getMonth();
    const first = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const map = {};
    notes.forEach(n => {
      const d = new Date(n.createdAt);
      if (d.getMonth() === m && d.getFullYear() === y) {
        const day = d.getDate();
        if (!map[day]) map[day] = [];
        map[day].push(n);
      }
    });
    const cells = [];
    for (let i = 0; i < first; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return { cells, notesByDay: map };
  }, [current, notes]);

  const isToday = (day) => day && today.getDate() === day && today.getMonth() === current.getMonth() && today.getFullYear() === current.getFullYear();

  const prevMonth = () => setCurrent(new Date(current.getFullYear(), current.getMonth() - 1, 1));
  const nextMonth = () => setCurrent(new Date(current.getFullYear(), current.getMonth() + 1, 1));
  const goToday = () => { setCurrent(new Date()); setSelected(today.getDate()); };

  const handleSubmit = async (noteData) => {
    try {
      await fetch(`${API}/notes/${editNote._id}`, { method: 'PUT', headers, body: JSON.stringify(noteData) });
      toast.success('Updated');
      setShowModal(false);
      setEditNote(null);
      const res = await fetch(`${API}/notes`, { headers });
      setNotes(await res.json());
    } catch { toast.error('Failed'); }
  };

  const selectedNotes = selected ? (notesByDay[selected] || []) : [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Calendar</h1>
          <p className="page-subtitle">Notes by date</p>
        </div>
      </div>

      <div className="calendar-wrapper">
        <div className="calendar-top-bar">
          <button className="icon-btn" onClick={prevMonth}><HiOutlineChevronLeft /></button>
          <div className="calendar-month-label">
            <span>{MONTHS[current.getMonth()]} {current.getFullYear()}</span>
            <button className="btn-small" onClick={goToday}>Today</button>
          </div>
          <button className="icon-btn" onClick={nextMonth}><HiOutlineChevronRight /></button>
        </div>

        <div className="calendar-row day-headers">
          {DAYS.map(d => <div key={d} className="cal-header-cell">{d}</div>)}
        </div>

        <div className="calendar-grid-body">
          {cells.map((day, i) => (
            <div
              key={i}
              className={`cal-day ${!day ? 'blank' : ''} ${isToday(day) ? 'today' : ''} ${selected === day ? 'active' : ''} ${notesByDay[day] ? 'has-notes' : ''}`}
              onClick={() => day && setSelected(day)}
            >
              {day && (
                <>
                  <span className="day-number">{day}</span>
                  {notesByDay[day] && (
                    <div className="day-dots">
                      {notesByDay[day].slice(0, 3).map((n, j) => (
                        <span key={j} className="day-dot" style={{ background: n.color || '#007AFF' }} />
                      ))}
                      {notesByDay[day].length > 3 && <span className="day-more">+{notesByDay[day].length - 3}</span>}
                    </div>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      </div>

      {selected && selectedNotes.length > 0 && (
        <div className="cal-detail-panel">
          <h3>{MONTHS[current.getMonth()]} {selected}</h3>
          <div className="cal-detail-list">
            {selectedNotes.map(note => (
              <div key={note._id} className="cal-detail-item"
                onClick={() => { setEditNote(note); setShowModal(true); }}
                style={{ '--item-color': note.color || '#007AFF' }}
              >
                <h4>{note.title}</h4>
                <p>{(note.content || '').slice(0, 100)}</p>
                {note.tags?.length > 0 && (
                  <div className="chips small">
                    {note.tags.map((t, i) => <span key={i} className="chip mini">{t}</span>)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {showModal && <NoteModal note={editNote} onSubmit={handleSubmit} onClose={() => { setShowModal(false); setEditNote(null); }} />}
    </div>
  );
};

export default CalendarView;
