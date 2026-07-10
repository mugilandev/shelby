import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Camera, Key, Check } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { auth, db } from '@/lib/firebase';
import { updateProfile, updatePassword, reauthenticateWithCredential, EmailAuthProvider } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import GlassCard from '@/components/ui/GlassCard';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, setUser } = useAuthStore();
  const [name, setName] = useState(user?.name || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.photoURL || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty');
      return;
    }
    setUpdatingProfile(true);
    try {
      const firebaseUser = auth.currentUser;
      if (firebaseUser) {
        // Update Firebase Auth profile
        await updateProfile(firebaseUser, {
          displayName: name,
          photoURL: avatarUrl,
        });

        // Update Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        await updateDoc(userRef, {
          name,
          photoURL: avatarUrl,
        });

        // Update Zustand store
        if (user) {
          setUser({
            ...user,
            name,
            photoURL: avatarUrl,
          });
        }
        toast.success('Profile updated successfully');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('Please enter both current and new passwords');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('New password must be at least 6 characters');
      return;
    }

    setUpdatingPassword(true);
    try {
      const firebaseUser = auth.currentUser;
      if (firebaseUser && firebaseUser.email) {
        // Reauthenticate
        const credential = EmailAuthProvider.credential(firebaseUser.email, currentPassword);
        await reauthenticateWithCredential(firebaseUser, credential);

        // Update Password
        await updatePassword(firebaseUser, newPassword);
        toast.success('Password updated successfully');
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (err: any) {
      toast.error(err.message || 'Reauthentication failed. Check current password.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      <div>
        <h1 className="text-white text-2xl font-bold">User Profile</h1>
        <p className="text-white/40 text-sm">Manage your personal settings, password, and public display info</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Side: Avatar Panel */}
        <div className="md:col-span-1 space-y-6">
          <GlassCard className="text-center p-6 flex flex-col items-center">
            <div className="relative group">
              <img
                src={avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'U')}&background=3B82F6&color=fff`}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border-2 border-primary/20"
              />
              <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera size={18} className="text-white" />
              </div>
            </div>
            <h3 className="text-white font-bold mt-4">{user?.name}</h3>
            <p className="text-white/40 text-xs mt-1 lowercase">{user?.email}</p>

            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              <span className="text-xs bg-white/5 border border-white/10 px-2 py-0.5 rounded-full text-white/60 flex items-center gap-1">
                <Shield size={10} className="text-primary" /> Role: {user?.role}
              </span>
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Account Details & Password */}
        <div className="md:col-span-2 space-y-6">
          <GlassCard>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <User size={18} className="text-primary" /> Profile Details
            </h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-white/50 uppercase tracking-wide mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 transition-all"
                  placeholder="Your Name"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-white/50 uppercase tracking-wide mb-1.5 block">Profile Photo URL</label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 transition-all"
                  placeholder="https://example.com/avatar.jpg"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-white/50 uppercase tracking-wide mb-1.5 block">Email Address (Read Only)</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                  <input
                    type="text"
                    value={user?.email || ''}
                    disabled
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white/40 text-sm cursor-not-allowed"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={updatingProfile}
                className="px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm transition-all flex items-center gap-2 disabled:opacity-60"
              >
                {updatingProfile ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Check size={16} />
                )}
                Save Changes
              </button>
            </form>
          </GlassCard>

          {/* Password update (Only if email provider is used, Google users can skip or update elsewhere) */}
          <GlassCard>
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Key size={18} className="text-accent" /> Security & Password
            </h3>
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-white/50 uppercase tracking-wide mb-1.5 block">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 transition-all"
                  placeholder="••••••••"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-white/50 uppercase tracking-wide mb-1.5 block">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 transition-all"
                  placeholder="Min. 6 characters"
                />
              </div>

              <button
                type="submit"
                disabled={updatingPassword}
                className="px-6 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-white font-semibold text-sm transition-all flex items-center gap-2 disabled:opacity-60"
              >
                {updatingPassword ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Key size={16} />
                )}
                Change Password
              </button>
            </form>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
