// api/listings.api.js: calls to /api/listings.
import api from './client';

// Browse returns both the listings and the pagination info
export const getListings = (params) => api.get('/listings', { params }).then((res) => res.data);

export const getListing = (id) => api.get(`/listings/${id}`).then((res) => res.data.data);
export const getContact = (id) => api.get(`/listings/${id}/contact`).then((res) => res.data.data);
export const getMyListings = () => api.get('/listings/mine').then((res) => res.data.data);

export const createListing = (body) => api.post('/listings', body).then((res) => res.data.data);
export const updateListing = (id, body) => api.put(`/listings/${id}`, body).then((res) => res.data.data);
export const updateStatus = (id, status) =>
  api.patch(`/listings/${id}/status`, { status }).then((res) => res.data.data);
export const refreshListing = (id) => api.patch(`/listings/${id}/refresh`).then((res) => res.data.data);
export const deleteListing = (id) => api.delete(`/listings/${id}`).then((res) => res.data);
