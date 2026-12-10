import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getInitials, getSafeUrl } from '../lib/url';
import {
  blankFounder,
  blankStartup,
  DEFAULT_STARTUP_SETTINGS,
  deleteStartup,
  readDirectory,
  saveRows,
  saveStartup,
  saveStartupSettings,
  STARTUP_STAGES,
} from './data';
import { importStartups } from './import';
import { accepted, uploadPicture } from './pictures';
import { Photo } from './StartupPages';
import './startups.css';

function UploadButton({ label, onFile, multiple = false, disabled = false }) {
  return (
    <label className="upload-label">
      {label}
      <input
        className="venture-file"
        type="file"
        accept={accepted}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          const picked = Array.from(e.target.files || []);
          e.target.value = '';
          if (!picked.length) return;
          onFile(multiple ? picked : picked[0]);
        }}
      />
    </label>
  );
}

function FocusPreview({ item, shape, update }) {
  function move(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const percent = (n) => Math.min(100, Math.max(0, Math.round(n * 100)));
    update({
      x: percent((event.clientX - rect.left) / rect.width),
      y: percent((event.clientY - rect.top) / rect.height),
    });
  }

  return (
    <div
      className={`venture-preview venture-pattern ${shape}`}
      data-initial={getInitials(item.name || 'S')}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
    >
      <Photo picture={item.background} focus={item.focus} />
      <i style={{ left: `${item.focus.x}%`, top: `${item.focus.y}%` }} />
      <span>
        <b>{item.name || (shape === 'card' ? 'Card preview' : 'Detail hero')}</b>
        <small>{item.tagline}</small>
      </span>
    </div>
  );
}

export default function StartupAdmin() {
  const [data, setData] = useState(null);
  const [editingItem, setEditingItem] = useState(null); // null = list view, object = add/edit form
  const [isNew, setIsNew] = useState(false);
  const [busyCount, setBusyCount] = useState(0);
  const busy = busyCount > 0;
  const [status, setStatus] = useState({ text: '', type: '' });
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  // Settings & manager inputs
  const [heroInput, setHeroInput] = useState(DEFAULT_STARTUP_SETTINGS.hero);
  const [aboutInput, setAboutInput] = useState(DEFAULT_STARTUP_SETTINGS.about);
  const [newSector, setNewSector] = useState('');
  const [newBatch, setNewBatch] = useState('');

  // Bulk CSV import state
  const [csv, setCsv] = useState(null);
  const [files, setFiles] = useState([]);

  const editorRef = useRef(null);

  const syncSettingsInputs = (settings) => {
    setHeroInput(settings?.hero || DEFAULT_STARTUP_SETTINGS.hero);
    setAboutInput(settings?.about || DEFAULT_STARTUP_SETTINGS.about);
  };

  const reloadDirectory = async () => {
    const fresh = await readDirectory(true);
    setData(fresh);
    syncSettingsInputs(fresh.settings);
    return fresh;
  };

  useEffect(() => {
    let active = true;
    readDirectory(true)
      .then((value) => {
        if (!active) return;
        setData(value);
        syncSettingsInputs(value.settings);
      })
      .catch((err) => {
        if (active) setStatus({ text: err.message || 'Could not load startups.', type: 'error' });
      });
    return () => {
      active = false;
    };
  }, []);

  async function run(action) {
    setBusyCount((c) => c + 1);
    setStatus({ text: '', type: '' });
    try {
      const msg = await action();
      if (msg) setStatus({ text: msg, type: 'success' });
    } catch (err) {
      setStatus({ text: err?.message || 'Operation failed.', type: 'error' });
    } finally {
      setBusyCount((c) => Math.max(0, c - 1));
    }
  }

  const updateField = (key, value) => {
    setEditingItem((prev) => ({ ...prev, [key]: value }));
  };

  const updateSocial = (key, value) => {
    setEditingItem((prev) => ({
      ...prev,
      socialLinks: { ...(prev.socialLinks || {}), [key]: value },
    }));
  };

  const openAddStartup = () => {
    const item = blankStartup();
    setEditingItem(item);
    setIsNew(true);
    setConfirmDeleteId('');
    window.setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const openEditStartup = (startup) => {
    setEditingItem({
      ...startup,
      socialLinks: {
        linkedin: '',
        instagram: '',
        twitter: '',
        github: '',
        youtube: '',
        ...(startup.socialLinks || {}),
      },
      founders: (startup.founders || []).map((f) => ({ ...f })),
      achievements: [...(startup.achievements || [])],
      services: [...(startup.services || [])],
      gallery: [...(startup.gallery || [])],
      focus: { x: startup.focus?.x ?? 50, y: startup.focus?.y ?? 40 },
    });
    setIsNew(false);
    setConfirmDeleteId('');
    window.setTimeout(() => {
      editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 30);
  };

  const handleSaveStartup = (e) => {
    e.preventDefault();
    run(async () => {
      await saveStartup(editingItem);
      await reloadDirectory();
      const savedName = editingItem.name.trim();
      setEditingItem(null);
      setIsNew(false);
      return editingItem.published
        ? `"${savedName}" saved and published to the live site.`
        : `"${savedName}" saved as a draft (hidden from public visitors).`;
    });
  };

  const handleTogglePublished = (startup) => {
    run(async () => {
      const next = { ...startup, published: !startup.published };
      await saveStartup(next);
      await reloadDirectory();
      if (editingItem?.id === startup.id) {
        setEditingItem((prev) => ({ ...prev, published: next.published }));
      }
      return next.published
        ? `"${startup.name}" is now published.`
        : `"${startup.name}" moved to drafts (unpublished).`;
    });
  };

  const handleToggleFeatured = (startup) => {
    run(async () => {
      const next = { ...startup, featured: !startup.featured };
      await saveStartup(next);
      await reloadDirectory();
      if (editingItem?.id === startup.id) {
        setEditingItem((prev) => ({ ...prev, featured: next.featured }));
      }
      return next.featured
        ? `"${startup.name}" marked as Featured.`
        : `"${startup.name}" removed from Featured.`;
    });
  };

  const handleDeleteStartup = (startup) => {
    if (confirmDeleteId !== startup.id) {
      setConfirmDeleteId(startup.id);
      return;
    }
    run(async () => {
      await deleteStartup(startup.id);
      setConfirmDeleteId('');
      if (editingItem?.id === startup.id) {
        setEditingItem(null);
        setIsNew(false);
      }
      await reloadDirectory();
      return `"${startup.name}" deleted.`;
    });
  };

  // Image uploads for current startup form
  const handleUploadSingle = (key, kind, file) => {
    run(async () => {
      const picture = await uploadPicture(file, kind);
      updateField(key, picture);
      return 'Image uploaded. Click "Save startup" to apply.';
    });
  };

  const handleUploadGallery = (pickedFiles) => {
    run(async () => {
      const uploaded = [];
      for (const file of pickedFiles) {
        uploaded.push(await uploadPicture(file, 'gallery'));
      }
      setEditingItem((prev) => ({
        ...prev,
        gallery: [...(prev.gallery || []), ...uploaded],
      }));
      return `${uploaded.length} gallery image${uploaded.length > 1 ? 's' : ''} uploaded. Click "Save startup" to apply.`;
    });
  };

  // Founders list manipulation
  const addFounderRow = () => {
    setEditingItem((prev) => ({
      ...prev,
      founders: [...(prev.founders || []), blankFounder()],
    }));
  };

  const updateFounderField = (founderIndex, key, value) => {
    setEditingItem((prev) => ({
      ...prev,
      founders: prev.founders.map((f, idx) => (idx === founderIndex ? { ...f, [key]: value } : f)),
    }));
  };

  const uploadFounderPhoto = (founderIndex, file) => {
    run(async () => {
      const picture = await uploadPicture(file, 'founder');
      updateFounderField(founderIndex, 'photo', picture);
      return 'Founder photo uploaded. Click "Save startup" to apply.';
    });
  };

  const removeFounderRow = (founderIndex) => {
    setEditingItem((prev) => ({
      ...prev,
      founders: prev.founders.filter((_, idx) => idx !== founderIndex),
    }));
  };

  // Sectors & Batches management
  const saveSettingsPatch = (patch, successText) => {
    run(async () => {
      const merged = { ...(data?.settings || DEFAULT_STARTUP_SETTINGS), ...patch };
      await saveStartupSettings(merged);
      await reloadDirectory();
      return successText;
    });
  };

  const handleAddSector = (e) => {
    e.preventDefault();
    const val = newSector.trim();
    if (!val) return;
    const current = data?.settings?.sectors || [];
    if (current.some((s) => s.toLowerCase() === val.toLowerCase())) {
      setStatus({ text: `Sector "${val}" already exists.`, type: 'error' });
      return;
    }
    setNewSector('');
    saveSettingsPatch({ sectors: [...current, val] }, `Added sector "${val}".`);
  };

  const handleRemoveSector = (sectorToRemove) => {
    const current = data?.settings?.sectors || [];
    saveSettingsPatch(
      { sectors: current.filter((s) => s !== sectorToRemove) },
      `Removed sector "${sectorToRemove}".`
    );
  };

  const handleAddBatch = (e) => {
    e.preventDefault();
    const val = newBatch.trim();
    if (!val) return;
    const current = data?.settings?.batches || [];
    if (current.some((b) => b.toLowerCase() === val.toLowerCase())) {
      setStatus({ text: `Batch "${val}" already exists.`, type: 'error' });
      return;
    }
    setNewBatch('');
    saveSettingsPatch({ batches: [...current, val] }, `Added batch "${val}".`);
  };

  const handleRemoveBatch = (batchToRemove) => {
    const current = data?.settings?.batches || [];
    saveSettingsPatch(
      { batches: current.filter((b) => b !== batchToRemove) },
      `Removed batch "${batchToRemove}".`
    );
  };

  const handleSaveText = (e) => {
    e.preventDefault();
    saveSettingsPatch(
      { hero: heroInput.trim() || DEFAULT_STARTUP_SETTINGS.hero, about: aboutInput.trim() || DEFAULT_STARTUP_SETTINGS.about },
      'Hero and About text saved.'
    );
  };

  const handleSitePicture = (slot, file) => {
    run(async () => {
      const picture = file ? await uploadPicture(file, 'site') : null;
      await saveRows([{ id: `@${slot}`, published: true, content: { picture } }]);
      await reloadDirectory();
      return file ? 'Hero background image saved.' : 'Hero background image removed.';
    });
  };

  const sectorChoices = useMemo(() => {
    const base = data?.settings?.sectors || DEFAULT_STARTUP_SETTINGS.sectors;
    if (editingItem?.sector && !base.includes(editingItem.sector)) {
      return [editingItem.sector, ...base];
    }
    return base;
  }, [data?.settings?.sectors, editingItem?.sector]);

  const batchChoices = useMemo(() => {
    const base = data?.settings?.batches || DEFAULT_STARTUP_SETTINGS.batches;
    if (editingItem?.batch && !base.includes(editingItem.batch)) {
      return [editingItem.batch, ...base];
    }
    return base;
  }, [data?.settings?.batches, editingItem?.batch]);

  return (
    <section className="admin-panel venture-admin" role="tabpanel" id="startups-panel">
      <div className="venture-admin-topbar">
        <div>
          <h2>Entrepreneurship &amp; Startups</h2>
          <p className="admin-help">
            Add, edit, publish, feature, or remove campus startups. Changes appear on the live
            website immediately without redeploying.
          </p>
        </div>
        <div className="venture-admin-actions">
          <button
            type="button"
            className="venture-primary"
            disabled={busy}
            onClick={openAddStartup}
          >
            + Add Startup
          </button>
          <Link to="/startups" className="admin-secondary-button" style={{ textDecoration: 'none' }}>
            View Startups Page ↗
          </Link>
        </div>
      </div>

      {status.text && (
        <p
          role="status"
          className={`admin-message${status.type ? ` ${status.type}` : ''}`}
          aria-live="polite"
        >
          {status.text}
        </p>
      )}

      {data && (
        <div className={`venture-admin-fieldset${busy ? ' is-busy' : ''}`}>
          {/* Add / Edit Startup Form */}
          {editingItem && (
            <div ref={editorRef} className="venture-editor-card">
              <div className="venture-editor-head">
                <h3>{isNew ? 'Add Startup' : `Edit: ${editingItem.name || 'Startup'}`}</h3>
                <button
                  type="button"
                  className="admin-secondary-button"
                  onClick={() => {
                    setEditingItem(null);
                    setIsNew(false);
                  }}
                >
                  Cancel
                </button>
              </div>
              <p className="admin-help">
                Only <strong>Startup name</strong> is required to save a draft. Drafts are hidden
                from public visitors by database row-level security.
              </p>

              <form className="venture-form-grid" onSubmit={handleSaveStartup}>
                <label>
                  Startup name *
                  <input
                    required
                    maxLength={140}
                    placeholder="e.g. CampusLabs"
                    value={editingItem.name}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                </label>

                <label>
                  One-line pitch / tagline
                  <input
                    maxLength={200}
                    placeholder="Short elevator pitch"
                    value={editingItem.tagline}
                    onChange={(e) => updateField('tagline', e.target.value)}
                  />
                </label>

                <label>
                  Sector
                  <select
                    value={editingItem.sector}
                    onChange={(e) => updateField('sector', e.target.value)}
                  >
                    <option value="">— Select sector (optional) —</option>
                    {sectorChoices.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Batch
                  <select
                    value={editingItem.batch}
                    onChange={(e) => updateField('batch', e.target.value)}
                  >
                    <option value="">— Select batch (optional) —</option>
                    {batchChoices.map((bat) => (
                      <option key={bat} value={bat}>
                        {bat}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Stage
                  <select
                    value={editingItem.stage}
                    onChange={(e) => updateField('stage', e.target.value)}
                  >
                    <option value="">— Select stage (optional) —</option>
                    {editingItem.stage && !STARTUP_STAGES.includes(editingItem.stage) && (
                      <option value={editingItem.stage}>{editingItem.stage}</option>
                    )}
                    {STARTUP_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Founded year
                  <input
                    maxLength={20}
                    placeholder="e.g. 2025"
                    value={editingItem.year}
                    onChange={(e) => updateField('year', e.target.value)}
                  />
                </label>

                <label className="full-width">
                  Website URL
                  <input
                    type="url"
                    placeholder="https://..."
                    value={editingItem.website}
                    onChange={(e) => updateField('website', e.target.value)}
                  />
                </label>

                <label className="full-width">
                  Description
                  <textarea
                    rows={4}
                    placeholder="Tell visitors what this startup builds and the problem it solves."
                    value={editingItem.description}
                    onChange={(e) => updateField('description', e.target.value)}
                  />
                </label>

                <div className="full-width venture-subbox">
                  <h4>Social Links</h4>
                  <div className="venture-form-grid">
                    <label>
                      LinkedIn
                      <input
                        type="url"
                        placeholder="https://linkedin.com/company/..."
                        value={editingItem.socialLinks?.linkedin || ''}
                        onChange={(e) => updateSocial('linkedin', e.target.value)}
                      />
                    </label>
                    <label>
                      Instagram
                      <input
                        type="url"
                        placeholder="https://instagram.com/..."
                        value={editingItem.socialLinks?.instagram || ''}
                        onChange={(e) => updateSocial('instagram', e.target.value)}
                      />
                    </label>
                    <label>
                      X / Twitter
                      <input
                        type="url"
                        placeholder="https://x.com/..."
                        value={editingItem.socialLinks?.twitter || ''}
                        onChange={(e) => updateSocial('twitter', e.target.value)}
                      />
                    </label>
                    <label>
                      GitHub
                      <input
                        type="url"
                        placeholder="https://github.com/..."
                        value={editingItem.socialLinks?.github || ''}
                        onChange={(e) => updateSocial('github', e.target.value)}
                      />
                    </label>
                    <label>
                      YouTube
                      <input
                        type="url"
                        placeholder="https://youtube.com/..."
                        value={editingItem.socialLinks?.youtube || ''}
                        onChange={(e) => updateSocial('youtube', e.target.value)}
                      />
                    </label>
                  </div>
                </div>

                <label className="full-width">
                  Achievements (one per line)
                  <textarea
                    rows={3}
                    placeholder="e.g. Winner — Innovation Ignite 4.0&#10;SIH 2025 Finalist"
                    value={(editingItem.achievements || []).join('\n')}
                    onChange={(e) =>
                      updateField('achievements', e.target.value.split('\n'))
                    }
                  />
                </label>

                <label className="full-width">
                  What we do / services (optional, one per line)
                  <textarea
                    rows={3}
                    placeholder="Optional list of key products or services"
                    value={(editingItem.services || []).join('\n')}
                    onChange={(e) => updateField('services', e.target.value.split('\n'))}
                  />
                </label>

                {/* Founders section */}
                <div className="full-width venture-subbox">
                  <div className="venture-subbox-head">
                    <h4>Founders ({editingItem.founders?.length || 0})</h4>
                    <button type="button" onClick={addFounderRow}>
                      + Add Founder
                    </button>
                  </div>
                  <datalist id="startup-batch-datalist">
                    {(data.settings?.batches || []).map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>

                  {(editingItem.founders || []).length === 0 ? (
                    <p className="admin-help" style={{ margin: 0 }}>
                      No founders added yet. Click &ldquo;+ Add Founder&rdquo; to add founder cards.
                    </p>
                  ) : (
                    <div className="venture-founders-editor">
                      {editingItem.founders.map((founder, idx) => (
                        <div key={founder.id || idx} className="venture-founder-edit-row">
                          <div className="venture-founder-edit-fields">
                            <label>
                              Name
                              <input
                                placeholder="Founder full name"
                                value={founder.name}
                                onChange={(e) => updateFounderField(idx, 'name', e.target.value)}
                              />
                            </label>
                            <label>
                              Role
                              <input
                                placeholder="e.g. Co-Founder & CEO"
                                value={founder.role}
                                onChange={(e) => updateFounderField(idx, 'role', e.target.value)}
                              />
                            </label>
                            <label>
                              Batch
                              <input
                                list="startup-batch-datalist"
                                placeholder="e.g. 2022-2026"
                                value={founder.batch}
                                onChange={(e) => updateFounderField(idx, 'batch', e.target.value)}
                              />
                            </label>
                            <label>
                              LinkedIn URL
                              <input
                                type="url"
                                placeholder="https://linkedin.com/in/..."
                                value={founder.linkedin}
                                onChange={(e) => updateFounderField(idx, 'linkedin', e.target.value)}
                              />
                            </label>
                          </div>

                          <div className="venture-founder-photo-row">
                            <div className="venture-thumb-box">
                              {getSafeUrl(founder.photo?.large, true) ? (
                                <Photo picture={founder.photo} sizes="48px" />
                              ) : (
                                <span>{getInitials(founder.name || 'F')}</span>
                              )}
                            </div>
                            <UploadButton
                              label={founder.photo ? 'Replace photo' : 'Upload photo'}
                              onFile={(file) => uploadFounderPhoto(idx, file)}
                            />
                            {founder.photo && (
                              <button
                                type="button"
                                onClick={() => updateFounderField(idx, 'photo', null)}
                              >
                                Remove photo
                              </button>
                            )}
                            <button
                              type="button"
                              className="danger"
                              onClick={() => removeFounderRow(idx)}
                            >
                              Delete founder
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Images: Logo, Cover, Gallery */}
                <div className="full-width venture-subbox">
                  <h4>Logo, Cover &amp; Gallery Images</h4>
                  <p className="admin-help">
                    JPG, PNG, or WebP up to 3 MB. Images are optimized to WebP in your browser.
                  </p>

                  <div className="venture-upload-block">
                    <strong>Logo</strong>
                    <div className="venture-admin-list">
                      {getSafeUrl(editingItem.logo?.large, true) && (
                        <div className="venture-thumb-box">
                          <Photo picture={editingItem.logo} sizes="52px" />
                        </div>
                      )}
                      <UploadButton
                        label={editingItem.logo ? 'Replace logo' : 'Upload logo'}
                        onFile={(f) => handleUploadSingle('logo', 'logo', f)}
                      />
                      {editingItem.logo && (
                        <button type="button" onClick={() => updateField('logo', null)}>
                          Remove logo
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="venture-upload-block">
                    <strong>Cover image (optional — gradient shown if blank)</strong>
                    <div className="venture-admin-list">
                      <UploadButton
                        label={editingItem.background ? 'Replace cover' : 'Upload cover'}
                        onFile={(f) => handleUploadSingle('background', 'cover', f)}
                      />
                      {editingItem.background && (
                        <button type="button" onClick={() => updateField('background', null)}>
                          Remove cover
                        </button>
                      )}
                    </div>
                    {editingItem.background && (
                      <>
                        <div className="venture-previews">
                          {['card', 'hero'].map((shape) => (
                            <FocusPreview
                              key={shape}
                              shape={shape}
                              item={editingItem}
                              update={(v) => updateField('focus', v)}
                            />
                          ))}
                        </div>
                        <div className="venture-form-grid">
                          {['x', 'y'].map((axis) => (
                            <label key={axis}>
                              Focus {axis.toUpperCase()} ({editingItem.focus[axis]}%)
                              <input
                                type="range"
                                min="0"
                                max="100"
                                value={editingItem.focus[axis]}
                                onChange={(e) =>
                                  updateField('focus', {
                                    ...editingItem.focus,
                                    [axis]: Number(e.target.value),
                                  })
                                }
                              />
                            </label>
                          ))}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="venture-upload-block">
                    <strong>Gallery images ({editingItem.gallery?.length || 0})</strong>
                    <div className="venture-admin-list">
                      <UploadButton
                        label="Upload gallery image(s)"
                        multiple
                        onFile={handleUploadGallery}
                      />
                    </div>
                    {(editingItem.gallery || []).length > 0 && (
                      <div className="venture-gallery-admin-grid">
                        {editingItem.gallery.map((pic, index) => (
                          <div key={`${pic.large}-${index}`} className="venture-gallery-admin-item">
                            <Photo picture={pic} sizes="110px" />
                            <div className="venture-gallery-admin-actions">
                              <button
                                type="button"
                                onClick={() => updateField('background', pic)}
                              >
                                Use as cover
                              </button>
                              <button
                                type="button"
                                className="danger"
                                onClick={() =>
                                  updateField(
                                    'gallery',
                                    editingItem.gallery.filter((_, i) => i !== index)
                                  )
                                }
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Visibility switches */}
                <div className="full-width venture-switches-row">
                  <label className="venture-switch">
                    <input
                      type="checkbox"
                      checked={Boolean(editingItem.published)}
                      onChange={(e) => updateField('published', e.target.checked)}
                    />
                    <span>
                      <strong>{editingItem.published ? 'Published' : 'Draft'}</strong>
                      <small>
                        {editingItem.published
                          ? 'Visible to all website visitors'
                          : 'Saved as draft (admin-only)'}
                      </small>
                    </span>
                  </label>

                  <label className="venture-switch">
                    <input
                      type="checkbox"
                      checked={Boolean(editingItem.featured)}
                      onChange={(e) => updateField('featured', e.target.checked)}
                    />
                    <span>
                      <strong>Featured</strong>
                      <small>Highlight under Featured startups</small>
                    </span>
                  </label>
                </div>

                <div className="full-width venture-form-submit-row">
                  <button className="venture-primary" type="submit">
                    {editingItem.published ? 'Save & Publish Startup' : 'Save Draft'}
                  </button>
                  <button
                    type="button"
                    className="admin-secondary-button"
                    onClick={() => {
                      setEditingItem(null);
                      setIsNew(false);
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Startups List */}
          <div className="venture-admin-section">
            <h3>Startups ({data.startups.length})</h3>
            {data.startups.length === 0 ? (
              <p className="admin-help">No startups yet. Click &ldquo;+ Add Startup&rdquo; above.</p>
            ) : (
              <div className="venture-startup-rows">
                {data.startups.map((s) => {
                  const thumb = getSafeUrl(s.logo?.large || s.background?.large, true);
                  return (
                    <article key={s.id} className="admin-member-row venture-startup-row">
                      <div className="venture-startup-row-info">
                        <div className="venture-thumb-box">
                          {thumb ? (
                            <img src={thumb} alt="" />
                          ) : (
                            <span>{getInitials(s.name)}</span>
                          )}
                        </div>
                        <div>
                          <strong>
                            {s.name}{' '}
                            <span
                              className={`venture-badge ${s.published ? 'is-live' : 'is-draft'}`}
                            >
                              {s.published ? 'Published' : 'Draft'}
                            </span>
                            {s.featured && (
                              <span className="venture-badge is-feat">Featured</span>
                            )}
                          </strong>
                          <span>
                            {[
                              s.sector || 'No sector',
                              s.batch || 'No batch',
                              s.stage,
                              s.founders?.length ? `${s.founders.length} founder(s)` : '',
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </span>
                        </div>
                      </div>
                      <div className="admin-row-actions">
                        <button type="button" onClick={() => handleTogglePublished(s)}>
                          {s.published ? 'Unpublish' : 'Publish'}
                        </button>
                        <button type="button" onClick={() => handleToggleFeatured(s)}>
                          {s.featured ? 'Unfeature' : 'Feature'}
                        </button>
                        <button type="button" onClick={() => openEditStartup(s)}>
                          Edit
                        </button>
                        {confirmDeleteId === s.id ? (
                          <>
                            <button
                              type="button"
                              className="danger"
                              onClick={() => handleDeleteStartup(s)}
                            >
                              Confirm delete
                            </button>
                            <button type="button" onClick={() => setConfirmDeleteId('')}>
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            className="danger"
                            onClick={() => handleDeleteStartup(s)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          {/* Sectors & Batches Managers */}
          <div className="venture-managers-grid">
            <form className="venture-subbox" onSubmit={handleAddSector}>
              <h3>Sectors</h3>
              <div className="venture-chips-manage">
                {(data.settings?.sectors || []).map((sec) => (
                  <span key={sec} className="venture-manage-chip">
                    {sec}
                    <button
                      type="button"
                      aria-label={`Remove sector ${sec}`}
                      onClick={() => handleRemoveSector(sec)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="venture-inline-add">
                <input
                  aria-label="New sector"
                  placeholder="New sector (e.g. AgriTech)"
                  value={newSector}
                  onChange={(e) => setNewSector(e.target.value)}
                />
                <button type="submit">Add sector</button>
              </div>
            </form>

            <form className="venture-subbox" onSubmit={handleAddBatch}>
              <h3>Batches</h3>
              <div className="venture-chips-manage">
                {(data.settings?.batches || []).map((bat) => (
                  <span key={bat} className="venture-manage-chip">
                    {bat}
                    <button
                      type="button"
                      aria-label={`Remove batch ${bat}`}
                      onClick={() => handleRemoveBatch(bat)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="venture-inline-add">
                <input
                  aria-label="New batch"
                  placeholder="New batch (e.g. 2025-2029)"
                  value={newBatch}
                  onChange={(e) => setNewBatch(e.target.value)}
                />
                <button type="submit">Add batch</button>
              </div>
            </form>
          </div>

          {/* Hero & About Text Editor */}
          <form className="venture-subbox" onSubmit={handleSaveText}>
            <h3>Page Text (Hero &amp; About)</h3>
            <div className="venture-form-grid">
              <label className="full-width">
                Hero text
                <textarea
                  rows={3}
                  value={heroInput}
                  onChange={(e) => setHeroInput(e.target.value)}
                />
              </label>
              <label className="full-width">
                About text
                <textarea
                  rows={3}
                  value={aboutInput}
                  onChange={(e) => setAboutInput(e.target.value)}
                />
              </label>
            </div>
            <button type="submit" className="venture-primary" style={{ marginTop: '10px' }}>
              Save page text
            </button>
          </form>

          {/* Optional Advanced: Hero Banner Image & CSV Bulk Import */}
          <details className="venture-advanced-details">
            <summary>Optional: Custom Hero Banner Picture &amp; CSV Bulk Import</summary>
            <div className="venture-advanced-body">
              <div className="venture-site-row">
                <div className="site-pic venture-placeholder is-home">
                  <Photo picture={data.pictures?.home} />
                </div>
                <strong>Optional Hero Background Picture</strong>
                <UploadButton
                  label="Upload hero picture"
                  onFile={(f) => handleSitePicture('home', f)}
                />
                <button
                  type="button"
                  disabled={!data.pictures?.home}
                  onClick={() => handleSitePicture('home', null)}
                >
                  Use default gradient
                </button>
              </div>

              <hr />

              <h4>Bulk import drafts from CSV</h4>
              <p className="admin-help">
                CSV with <code>name</code> and <code>picture</code> columns (optional: tagline,
                sector, batch, story, website).
              </p>
              <div className="venture-form-grid">
                <label>
                  CSV file
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) => setCsv(e.target.files?.[0] || null)}
                  />
                </label>
                <label>
                  Picture folder
                  <input
                    type="file"
                    webkitdirectory=""
                    multiple
                    onChange={(e) => setFiles(Array.from(e.target.files || []))}
                  />
                </label>
              </div>
              <button
                type="button"
                disabled={!csv}
                style={{ marginTop: '8px' }}
                onClick={() =>
                  run(async () => {
                    const { imported, errors } = await importStartups(csv, files, data.startups);
                    if (imported.length) {
                      await saveRows(imported);
                      await reloadDirectory();
                    }
                    return [`${imported.length} drafts imported.`, ...errors].join('\n');
                  })
                }
              >
                Import CSV drafts
              </button>
            </div>
          </details>
        </div>
      )}
    </section>
  );
}
