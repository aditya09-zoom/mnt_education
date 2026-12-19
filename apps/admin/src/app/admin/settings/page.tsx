'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { FormSection, FormField } from '@/components/ui/FormSection';
import { ErrorState, LoadingSkeleton } from '@/components/ui/States';
import { useToast } from '@/components/ui/ToastNotification';

const inputClass =
  'w-full rounded-lg border border-brand-border bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-blue focus:outline-none';

export default function SettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [profileName, setProfileName] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [branding, setBranding] = useState({
    platformName: 'CampusGuide',
    tagline: '',
    primaryColor: '#14213D',
    accentColor: '#2457C5',
  });
  const [contact, setContact] = useState({ email: '', phone: '', address: '' });
  const [social, setSocial] = useState({ linkedin: '', instagram: '', youtube: '', twitter: '' });

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/settings');
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Failed to load settings');
      setProfileName(json.profile?.fullName || '');
      setProfileEmail(json.profile?.email || '');

      for (const s of json.settings || []) {
        if (s.setting_key === 'branding') setBranding((prev) => ({ ...prev, ...s.setting_value }));
        if (s.setting_key === 'contact') setContact((prev) => ({ ...prev, ...s.setting_value }));
        if (s.setting_key === 'social') setSocial((prev) => ({ ...prev, ...s.setting_value }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const saveGroup = async (key: string, group: string, value: Record<string, string>) => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ setting_key: key, setting_group: group, setting_value: value }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || 'Save failed');
      toast({ title: 'Settings saved', variant: 'success' });
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'Error', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ full_name: profileName }),
      });
      if (!res.ok) throw new Error('Profile update failed');
      toast({ title: 'Admin profile updated', variant: 'success' });
    } catch (err) {
      toast({ title: err instanceof Error ? err.message : 'Error', variant: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Manage CampusGuide branding, contact details, social links, and admin profile."
        breadcrumbs={[{ label: 'Settings' }]}
      />

      {error ? (
        <ErrorState message={error} onRetry={fetchSettings} />
      ) : loading ? (
        <LoadingSkeleton rows={6} />
      ) : (
        <div className="space-y-6">
          <FormSection title="Admin Profile">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Full Name">
                <input type="text" value={profileName} onChange={(e) => setProfileName(e.target.value)} className={inputClass} />
              </FormField>
              <FormField label="Email Address">
                <input type="email" disabled value={profileEmail} className={`${inputClass} bg-brand-bg text-brand-secondary`} />
              </FormField>
            </div>
            <div className="flex justify-end">
              <button type="button" disabled={saving} onClick={saveProfile} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                <Save className="h-3.5 w-3.5" /> Update Profile
              </button>
            </div>
          </FormSection>

          <FormSection title="CampusGuide Branding">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="Platform Name">
                <input type="text" value={branding.platformName} onChange={(e) => setBranding({ ...branding, platformName: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Tagline">
                <input type="text" value={branding.tagline} onChange={(e) => setBranding({ ...branding, tagline: e.target.value })} className={inputClass} />
              </FormField>
            </div>
            <div className="flex justify-end">
              <button type="button" disabled={saving} onClick={() => saveGroup('branding', 'branding', branding)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                <Save className="h-3.5 w-3.5" /> Save Branding
              </button>
            </div>
          </FormSection>

          <FormSection title="Contact Information">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Support Email">
                <input type="email" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Phone">
                <input type="text" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Office Address">
                <input type="text" value={contact.address} onChange={(e) => setContact({ ...contact, address: e.target.value })} className={inputClass} />
              </FormField>
            </div>
            <div className="flex justify-end">
              <button type="button" disabled={saving} onClick={() => saveGroup('contact', 'contact', contact)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                <Save className="h-3.5 w-3.5" /> Save Contact Info
              </button>
            </div>
          </FormSection>

          <FormSection title="Social Links">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="LinkedIn">
                <input type="url" value={social.linkedin} onChange={(e) => setSocial({ ...social, linkedin: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Instagram">
                <input type="url" value={social.instagram} onChange={(e) => setSocial({ ...social, instagram: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="YouTube">
                <input type="url" value={social.youtube} onChange={(e) => setSocial({ ...social, youtube: e.target.value })} className={inputClass} />
              </FormField>
              <FormField label="Twitter / X">
                <input type="url" value={social.twitter} onChange={(e) => setSocial({ ...social, twitter: e.target.value })} className={inputClass} />
              </FormField>
            </div>
            <div className="flex justify-end">
              <button type="button" disabled={saving} onClick={() => saveGroup('social', 'social', social)} className="inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                <Save className="h-3.5 w-3.5" /> Save Social Links
              </button>
            </div>
          </FormSection>
        </div>
      )}
    </div>
  );
}
