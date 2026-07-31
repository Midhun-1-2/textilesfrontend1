import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { createProduct, getProduct, updateProduct } from '../../api/products';
import { useAuth } from '../../context/useAuth';
import { useCategories } from '../../hooks/useCategories';
import { useSections } from '../../hooks/useSections';
import { notifyCatalogChange } from '../../lib/catalogBus';
import './AddProduct.css';

const initialForm = {
  name: '',
  category: '',
  fabric: '',
  price: '',
  mrp: '',
  quantity: '',
};

export default function AddProduct() {
  const { user, initializing, isAuthenticated } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const activeCategories = useCategories().filter((c) => c.is_active);
  const sections = useSections();

  const [form, setForm] = useState(initialForm);
  const [colors, setColors] = useState([]);
  const [pendingColor, setPendingColor] = useState('#800020');
  const [sectionSlugs, setSectionSlugs] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [loadingProduct, setLoadingProduct] = useState(isEditMode);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isEditMode) return;
    getProduct(id)
      .then((data) => {
        setForm({
          name: data.name,
          category: data.category,
          fabric: data.fabric,
          price: String(data.price),
          mrp: String(data.mrp),
          quantity: String(data.quantity ?? ''),
        });
        setColors(data.colors ? data.colors.split(',').map((c) => c.trim()).filter(Boolean) : []);
        setSectionSlugs(data.sections || []);
        setImagePreview(data.image || '');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingProduct(false));
  }, [id, isEditMode]);

  useEffect(() => {
    return () => {
      if (imageFile && imagePreview) URL.revokeObjectURL(imagePreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imagePreview]);

  if (!initializing && (!isAuthenticated || !user?.is_staff)) {
    return <Navigate to="/" replace />;
  }

  const price = Number(form.price);
  const mrp = Number(form.mrp);
  const hasValidPricing = form.price && form.mrp && mrp > 0;
  const discount = hasValidPricing && mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
    setSuccess('');
  }

  function toggleSection(slug) {
    setSectionSlugs((list) => (list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]));
  }

  function addColor() {
    if (colors.includes(pendingColor)) return;
    setColors((list) => [...list, pendingColor]);
    setSuccess('');
  }

  function removeColor(hex) {
    setColors((list) => list.filter((c) => c !== hex));
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0] || null;
    if (imageFile && imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(file);
    setImagePreview(file ? URL.createObjectURL(file) : '');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isEditMode && !imageFile) {
      setError('Please choose a product image.');
      return;
    }
    if (mrp > 0 && price > mrp) {
      setError('Selling price cannot be higher than MRP.');
      return;
    }
    if (colors.length === 0) {
      setError('Add at least one color.');
      return;
    }

    const formData = new FormData();
    formData.append('name', form.name.trim());
    formData.append('category', form.category);
    formData.append('fabric', form.fabric.trim());
    formData.append('price', form.price);
    formData.append('mrp', form.mrp);
    formData.append('colors', colors.join(','));
    formData.append('quantity', form.quantity || '0');
    sectionSlugs.forEach((slug) => formData.append('sections', slug));
    if (imageFile) formData.append('image', imageFile);

    setLoading(true);
    try {
      if (isEditMode) {
        await updateProduct(id, formData);
        setSuccess('Product updated successfully.');
        notifyCatalogChange();
      } else {
        await createProduct(formData);
        setSuccess('Product added successfully! It’s now live in the shop.');
        setForm(initialForm);
        setColors([]);
        setSectionSlugs([]);
        notifyCatalogChange();
        if (imageFile) URL.revokeObjectURL(imagePreview);
        setImageFile(null);
        setImagePreview('');
        e.target.reset();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (loadingProduct) {
    return (
      <div className="container add-product-page">
        <div className="add-product-card">
          <p className="add-product-subtitle">Loading product…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container add-product-page">
      <div className="add-product-card">
        <h1>{isEditMode ? 'Edit Product' : 'Add Product'}</h1>
        <p className="add-product-subtitle">
          {isEditMode ? 'Update this saree’s details.' : 'List a new saree in the storefront.'}
        </p>

        {error && <div className="form-banner form-banner-error">{error}</div>}
        {success && <div className="form-banner form-banner-success">{success}</div>}

        <form className="add-product-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="ap-name">Product Name</label>
            <input
              id="ap-name"
              className="form-input"
              type="text"
              required
              placeholder="e.g. Cream Banarasi Silk Saree With Blouse Piece"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
            />
          </div>

          <div className="ap-grid">
            <div className="form-group">
              <label className="form-label" htmlFor="ap-category">Category</label>
              <select
                id="ap-category"
                className="form-input form-select"
                required
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
              >
                <option value="">Select category</option>
                {activeCategories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ap-fabric">Fabric</label>
              <input
                id="ap-fabric"
                className="form-input"
                type="text"
                required
                placeholder="e.g. Pure Banarasi Silk"
                value={form.fabric}
                onChange={(e) => updateField('fabric', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ap-price">Buying Rate (₹)</label>
              <input
                id="ap-price"
                className="form-input"
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="Selling price"
                value={form.price}
                onChange={(e) => updateField('price', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ap-mrp">Strike Rate / MRP (₹)</label>
              <input
                id="ap-mrp"
                className="form-input"
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="Original price"
                value={form.mrp}
                onChange={(e) => updateField('mrp', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="ap-quantity">Quantity</label>
              <input
                id="ap-quantity"
                className="form-input"
                type="number"
                min="0"
                step="1"
                required
                placeholder="Stock quantity"
                value={form.quantity}
                onChange={(e) => updateField('quantity', e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Colors</label>
            <div className="ap-color-row">
              <input
                className="ap-color-input"
                type="color"
                value={pendingColor}
                onChange={(e) => setPendingColor(e.target.value)}
              />
              <span className="ap-color-value">{pendingColor}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={addColor}>
                Add Color
              </button>
            </div>
            {colors.length > 0 && (
              <div className="ap-color-chip-row">
                {colors.map((hex) => (
                  <span className="ap-color-chip" key={hex}>
                    <span className="ap-color-chip-swatch" style={{ background: hex }} />
                    {hex}
                    <button type="button" className="ap-color-chip-remove" onClick={() => removeColor(hex)} aria-label={`Remove ${hex}`}>
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Sections</label>
            <div className="ap-checkbox-row">
              {sections.map((s) => (
                <label className="ap-checkbox" key={s.slug}>
                  <input
                    type="checkbox"
                    checked={sectionSlugs.includes(s.slug)}
                    onChange={() => toggleSection(s.slug)}
                  />
                  {s.name}
                </label>
              ))}
              {sections.length === 0 && <span className="ap-no-sections">No sections yet — add one in Section Master.</span>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="ap-image">Product Image{isEditMode ? ' (leave blank to keep current)' : ''}</label>
            <input
              id="ap-image"
              className="form-input"
              type="file"
              accept="image/*"
              required={!isEditMode}
              onChange={handleImageChange}
            />
            {imagePreview && (
              <div className="ap-image-preview">
                <img src={imagePreview} alt="Product preview" />
              </div>
            )}
          </div>

          {hasValidPricing && (
            <div className="discount-preview">
              <span className="discount-preview-label">Live Preview</span>
              <div className="discount-preview-body">
                {imagePreview && <img src={imagePreview} alt="" className="discount-preview-image" />}
                <div className="discount-preview-info">
                  <p className="discount-preview-name">{form.name || 'Your product name'}</p>
                  {colors.length > 0 && (
                    <div className="discount-preview-colors">
                      {colors.map((hex) => (
                        <span className="ap-color-dot" style={{ background: hex }} key={hex} />
                      ))}
                    </div>
                  )}
                  <div className="discount-preview-price-row">
                    <span className="product-price">₹ {price.toLocaleString('en-IN')}</span>
                    {mrp > price && <span className="product-mrp">MRP ₹ {mrp.toLocaleString('en-IN')}</span>}
                    {discount > 0 && <span className="discount-preview-badge">{discount}% OFF</span>}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="ap-actions">
            {isEditMode && (
              <button type="button" className="btn btn-outline btn-block" onClick={() => navigate(-1)}>
                Back
              </button>
            )}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Saving…' : isEditMode ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
