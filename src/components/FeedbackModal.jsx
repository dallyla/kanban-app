import { useState } from 'react';

export default function FeedbackModal({ onClose }) {
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        {submitted ? (
          <div style={{ textAlign: 'center', padding: '1rem 0' }}>
            <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>🎉</div>
            <h3 className="modal-title">Thanks for your feedback!</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
              We appreciate you taking the time to share your thoughts.
            </p>
            <button className="btn-modal primary" onClick={onClose}>Close</button>
          </div>
        ) : (
          <>
            <h3 className="modal-title">Share Feedback</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Your feedback</label>
                <textarea
                  className="form-textarea"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What's on your mind? Bug reports, ideas, or anything else..."
                  rows={5}
                  autoFocus
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-modal secondary" onClick={onClose}>Cancel</button>
                <button type="submit" className="btn-modal primary" disabled={!message.trim()}>
                  Submit
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
