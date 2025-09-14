
import { vi } from 'vitest';

export const fetchCustomers = vi.fn().mockResolvedValue([]);
export const fetchProducts = vi.fn().mockResolvedValue([]);
export const fetchOrders = vi.fn().mockResolvedValue([]);
export const fetchAuditLog = vi.fn().mockResolvedValue([]);
export const fetchLayout = vi.fn().mockResolvedValue({ aisles: [] });
export const fetchLocationConfigs = vi.fn().mockResolvedValue({});

export const addCustomer = vi.fn().mockImplementation(customer => Promise.resolve({ id: 'mock-id', ...customer }));
export const updateCustomer = vi.fn().mockResolvedValue(undefined);
export const deleteCustomer = vi.fn().mockResolvedValue(undefined);

export const addProduct = vi.fn().mockImplementation(product => Promise.resolve({ id: 'mock-id', ...product }));
export const updateProduct = vi.fn().mockResolvedValue(undefined);
export const deleteProduct = vi.fn().mockResolvedValue(undefined);
export const addMultipleProducts = vi.fn().mockImplementation(products => Promise.resolve(products.map(p => ({ id: 'mock-id', ...p }))));

export const addOrder = vi.fn().mockImplementation(order => Promise.resolve({ id: 'mock-id', ...order }));
export const updateOrder = vi.fn().mockResolvedValue(undefined);
export const deleteOrder = vi.fn().mockResolvedValue(undefined);

export const addAuditLog = vi.fn().mockImplementation(log => Promise.resolve({ id: 'mock-id', ...log, timestamp: new Date() }));

export const updateLayout = vi.fn().mockResolvedValue(undefined);
export const updateLocationConfigs = vi.fn().mockResolvedValue(undefined);
