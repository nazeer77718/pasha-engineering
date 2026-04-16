import React, { useState, useEffect } from 'react';
import './ProfileModal.css';

const ProfileModal = ({ isOpen, profile, onClose, onSave }) => {
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [photoFile, setPhotoFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        email: profile.email || '',
        phone: profile.phone || '',
      });
    } else {
      setFormData({ name: '', email: '', phone: '' });
    }
    setPhotoFile(null);
    setError('');
  }, [profile, isOpen]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setPhotoFile(file);
      setError('');
    } else {
      setError('Please select a valid image file');
      setPhotoFile(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await onSave(formData, photoFile);
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="profile-modal-overlay">
      <div className="profile-modal">
        <h2>Admin Profile</h2>
        <form onSubmit={handleSubmit} className="profile-form">
          <label>
            Name
            <input
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              placeholder="Admin name"
            />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              placeholder="admin@example.com"
            />
          </label>
          <label>
            Phone
            <input
              name="phone"
              type="text"
              value={formData.phone}
              onChange={handleChange}
              disabled={loading}
              placeholder="+91 98765 43210"
            />
          </label>
          <label className="file-input-label">
            {photoFile ? photoFile.name : 'Upload profile photo (optional)'}
            <input type="file" accept="image/*" onChange={handleFileChange} disabled={loading} />
          </label>
          {error && <div className="error-message">{error}</div>}
          <div className="profile-actions">
            <button type="submit" className="btn-primary-full" disabled={loading}>
              {loading ? 'Saving...' : 'Save Profile'}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileModal;
