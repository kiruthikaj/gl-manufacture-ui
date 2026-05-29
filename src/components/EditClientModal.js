import React, { useEffect, useState } from 'react';
import ClientPhoneInput from './ClientPhoneInput';

function EditClientModal({ editingClient, editFormRef, onSubmit, onClose }) {
  const clientId = editingClient?.id || '';
  const [isPhoneValid, setIsPhoneValid] = useState(true);

  useEffect(() => {
    setIsPhoneValid(true);
  }, [clientId]);

  if (!editingClient) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3 className="card-title">Edit Client - {editingClient.id}</h3>
        <form ref={editFormRef} className="edit-form" onSubmit={onSubmit} key={editingClient.id}>
          <label>
            Name
            <input name="name" defaultValue={editingClient.name} required />
          </label>
          <label>
            Contact
            <input name="contact" defaultValue={editingClient.contact} required />
          </label>
          <ClientPhoneInput
            key={editingClient.id}
            defaultPhone={editingClient.phone}
            onValidityChange={setIsPhoneValid}
          />
          <label>
            City
            <input name="city" defaultValue={editingClient.city} required />
          </label>
          <label>
            Orders
            <input name="orders" type="number" min="0" defaultValue={editingClient.orders} required />
          </label>
          <label>
            Total Spent
            <input name="totalSpent" defaultValue={editingClient.totalSpent} required />
          </label>
          <label>
            Status
            <select name="status" defaultValue={editingClient.status}>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
              <option value="New">New</option>
            </select>
          </label>

          <div className="modal-actions">
            <button type="submit" className="btn-primary" disabled={!isPhoneValid}>Update</button>
            <button type="button" className="btn-link" onClick={onClose}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EditClientModal;
