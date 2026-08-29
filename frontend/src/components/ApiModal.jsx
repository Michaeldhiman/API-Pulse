import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, Globe, Clock, ShieldAlert, AlertCircle, Sparkles, Layers, Sliders } from 'lucide-react';
import { apiService } from '../services/apiService.js';
import { Button } from './ui/Button.jsx';
import { useToastStore } from '../stores/toastStore.js';
import { useApiStore } from '../stores/apiStore.js';

export const ApiModal = ({ isOpen, onClose, initialData = null, onSuccess }) => {
  const isEdit = Boolean(initialData);
  const toast = useToastStore();
  const addCachedApi = useApiStore((s) => s.addCachedApi);
  const updateCachedApi = useApiStore((s) => s.updateCachedApi);
  const invalidateApiCache = useApiStore((s) => s.invalidateApiCache);

  const [activeTab, setActiveTab] = useState('general'); // 'general' | 'thresholds' | 'advanced'
  const [formData, setFormData] = useState({
    name: '',
    url: '',
    method: 'GET',
    check_interval: 60,
    timeout: 5000,
    expected_status: 200,
    degraded_threshold: 1500,
    headers: '',
    body: '',
    is_active: true,
    failure_threshold: 3,
    email_enabled: true,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return;

    if (initialData) {
      let formattedHeaders = '';
      if (initialData.headers) {
        try {
          formattedHeaders =
            typeof initialData.headers === 'string'
              ? initialData.headers
              : JSON.stringify(initialData.headers, null, 2);
        } catch {
          formattedHeaders = '';
        }
      }

      setFormData({
        name: initialData.name || '',
        url: initialData.url || '',
        method: initialData.method || 'GET',
        check_interval: Number(initialData.check_interval) || 60,
        timeout: Number(initialData.timeout) || 5000,
        expected_status: Number(initialData.expected_status) || 200,
        degraded_threshold: Number(initialData.degraded_threshold) || 1500,
        headers: formattedHeaders,
        body: initialData.body || '',
        is_active: initialData.is_active !== undefined ? initialData.is_active : true,
        failure_threshold: initialData.alert_config?.failure_threshold || 3,
        email_enabled:
          initialData.alert_config?.email_enabled !== undefined
            ? initialData.alert_config.email_enabled
            : true,
      });
    } else {
      setFormData({
        name: '',
        url: '',
        method: 'GET',
        check_interval: 60,
        timeout: 5000,
        expected_status: 200,
        degraded_threshold: 1500,
        headers: '',
        body: '',
        is_active: true,
        failure_threshold: 3,
        email_enabled: true,
      });
      setActiveTab('general');
    }
    setError(null);
  }, [isOpen]);

  // ESC key listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      let parsedHeaders = null;
      if (formData.headers && formData.headers.trim()) {
        try {
          parsedHeaders = JSON.parse(formData.headers.trim());
        } catch {
          throw new Error('Headers must be valid JSON format (e.g. {"Authorization": "Bearer token"})');
        }
      }

      const payload = {
        name: formData.name.trim(),
        url: formData.url.trim(),
        method: formData.method,
        check_interval: Number(formData.check_interval),
        timeout: Number(formData.timeout),
        expected_status: Number(formData.expected_status),
        degraded_threshold: Number(formData.degraded_threshold || 1500),
        headers: parsedHeaders,
        body: formData.body && formData.body.trim() ? formData.body.trim() : null,
        is_active: formData.is_active,
        failure_threshold: Number(formData.failure_threshold),
        email_enabled: formData.email_enabled,
      };

      if (isEdit) {
        const res = await apiService.updateApi(initialData.id, payload);
        const updatedApiData = res.data || { ...initialData, ...payload };
        updateCachedApi(initialData.id, updatedApiData);
        toast.success('Endpoint updated', `${payload.name} configuration saved`);
        if (onSuccess) onSuccess(updatedApiData);
      } else {
        const res = await apiService.createApi(payload);
        const createdApi = res.data || { ...payload, id: `temp-${Date.now()}` };
        addCachedApi(createdApi);
        toast.success('Endpoint registered', `${payload.name} added to monitoring queue`);
        if (onSuccess) onSuccess(createdApi);
      }

      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save monitored API.');
    } finally {
      setIsLoading(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl border border-slate-800 bg-[#0d131f] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col my-auto animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5 bg-slate-900/60 shrink-0">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-white">
              {isEdit ? 'Edit Monitored Endpoint' : 'Register New API Endpoint'}
            </h3>
            <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 border border-slate-700">
              {formData.method}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center border-b border-slate-800 bg-slate-950/40 px-5 text-xs font-medium shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`py-2.5 px-3 border-b-2 transition-all ${
              activeTab === 'general'
                ? 'border-sky-500 text-sky-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            General Target
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('thresholds')}
            className={`py-2.5 px-3 border-b-2 transition-all ${
              activeTab === 'thresholds'
                ? 'border-sky-500 text-sky-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Intervals & Alerts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('advanced')}
            className={`py-2.5 px-3 border-b-2 transition-all flex items-center gap-1 ${
              activeTab === 'advanced'
                ? 'border-sky-500 text-sky-400 font-semibold'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>Payload & Headers</span>
            {['POST', 'PUT', 'PATCH'].includes(formData.method) && (
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
            )}
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs overflow-y-auto flex-1">
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {activeTab === 'general' && (
            <div className="space-y-4">
              <div>
                <label className="block font-semibold text-slate-200 mb-1">
                  API Endpoint Name <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="e.g. Stripe Payment Webhook, Auth Gateway, User Microservice"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-slate-500">A recognizable name for this service in your alerts and charts.</p>
              </div>

              <div>
                <label className="block font-semibold text-slate-200 mb-1">
                  Target API URL <span className="text-rose-400">*</span>
                </label>
                <div className="flex gap-2">
                  <select
                    name="method"
                    value={formData.method}
                    onChange={handleChange}
                    className="w-24 rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-2 text-white font-mono font-bold focus:border-sky-500 focus:outline-none"
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                    <option value="PUT">PUT</option>
                    <option value="PATCH">PATCH</option>
                    <option value="DELETE">DELETE</option>
                  </select>
                  <input
                    type="url"
                    name="url"
                    required
                    placeholder="https://api.example.com/health"
                    value={formData.url}
                    onChange={handleChange}
                    className="flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono placeholder-slate-500 focus:border-sky-500 focus:outline-none"
                  />
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  Must be a valid HTTP or HTTPS endpoint (e.g. <span className="font-mono text-slate-400">https://api.example.com/health</span>).
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block font-semibold text-slate-200 mb-1">Expected HTTP Status</label>
                  <input
                    type="number"
                    name="expected_status"
                    min="100"
                    max="599"
                    value={formData.expected_status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono focus:border-sky-500 focus:outline-none"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">Default: 200 (Any status other than this is treated as a failure)</p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-200 mb-1">Request Timeout (ms)</label>
                  <input
                    type="number"
                    name="timeout"
                    min="500"
                    max="60000"
                    value={formData.timeout}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono focus:border-sky-500 focus:outline-none"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">Aborts health check if no response is received in time (e.g. 5000ms)</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'thresholds' && (
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-200 mb-1">Check Frequency</label>
                  <select
                    name="check_interval"
                    value={String(formData.check_interval)}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono focus:border-sky-500 focus:outline-none"
                  >
                    <option value="10">Every 10 seconds (High Precision)</option>
                    <option value="15">Every 15 seconds</option>
                    <option value="20">Every 20 seconds</option>
                    <option value="30">Every 30 seconds</option>
                    <option value="60">Every 1 minute (Standard)</option>
                    <option value="120">Every 2 minutes</option>
                    <option value="300">Every 5 minutes</option>
                    <option value="600">Every 10 minutes</option>
                    <option value="900">Every 15 minutes</option>
                    <option value="1800">Every 30 minutes</option>
                    <option value="3600">Every 1 hour</option>
                  </select>
                  <p className="mt-1 text-[10px] text-slate-500">How often the background worker evaluates this endpoint</p>
                </div>

                <div>
                  <label className="block font-semibold text-slate-200 mb-1">Degraded Latency (ms)</label>
                  <input
                    type="number"
                    name="degraded_threshold"
                    min="50"
                    max="60000"
                    value={formData.degraded_threshold}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 text-white font-mono focus:border-sky-500 focus:outline-none"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">Flags service as DEGRADED when latency exceeds this limit (Default: 1500ms)</p>
                </div>
              </div>

              {/* Thresholds & Notifications */}
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="pr-4">
                    <p className="font-semibold text-slate-200">Failure Alert Threshold</p>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Number of consecutive failed checks required before creating an incident and sending alerts.
                    </p>
                  </div>
                  <input
                    type="number"
                    name="failure_threshold"
                    min="1"
                    max="10"
                    value={formData.failure_threshold}
                    onChange={handleChange}
                    className="w-16 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-center font-mono text-white text-xs focus:border-sky-500 focus:outline-none shrink-0"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                  <div className="pr-4">
                    <p className="font-semibold text-slate-200">Email Notifications (SMTP)</p>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      Receive immediate email alerts when an outage starts and when the service automatically recovers.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    name="email_enabled"
                    checked={formData.email_enabled}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-sky-500 shrink-0"
                  />
                </div>

                <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                  <div className="pr-4">
                    <p className="font-semibold text-slate-200">Active Monitoring Enabled</p>
                    <p className="text-[11px] text-slate-400 leading-snug">
                      When enabled, the automated cron worker actively pings this endpoint.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={formData.is_active}
                    onChange={handleChange}
                    className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-sky-500 focus:ring-sky-500 shrink-0"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'advanced' && (
            <div className="space-y-3">
              <div>
                <label className="block font-medium text-slate-300 mb-1">
                  Custom Request Headers (JSON format)
                </label>
                <textarea
                  name="headers"
                  rows="3"
                  value={formData.headers}
                  onChange={handleChange}
                  placeholder={`{\n  "Authorization": "Bearer token123",\n  "x-api-key": "secret_key"\n}`}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-[11px] text-white placeholder-slate-600 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">
                  Request Body Payload (JSON format)
                </label>
                <textarea
                  name="body"
                  rows="4"
                  value={formData.body}
                  onChange={handleChange}
                  placeholder={`{\n  "event": "ping",\n  "timestamp": 1234567890\n}`}
                  className="w-full rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-[11px] text-white placeholder-slate-600 focus:border-sky-500 focus:outline-none"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Payload is automatically dispatched with POST, PUT, and PATCH health checks.
                </p>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-800 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="sm"
              isLoading={isLoading}
            >
              {isEdit ? 'Save Changes' : 'Register Endpoint'}
            </Button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
};
