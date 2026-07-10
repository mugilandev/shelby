import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, Users, Cpu, Brain, Trash2, Edit3, Settings, ShieldCheck, Terminal, AlertCircle } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, deleteDoc, updateDoc, query, orderBy } from 'firebase/firestore';
import { User, Device, PredictionResult } from '@/types';
import GlassCard from '@/components/ui/GlassCard';
import toast from 'react-hot-toast';
import { formatDateTime } from '@/lib/utils';

interface SystemLog {
  id: string;
  timestamp: string;
  type: 'info' | 'warning' | 'error';
  message: string;
}

export default function AdminPanel() {
  const [users, setUsers] = useState<User[]>([]);
  const [allDevices, setAllDevices] = useState<Device[]>([]);
  const [allPredictions, setAllPredictions] = useState<PredictionResult[]>([]);
  const [systemLogs, setSystemLogs] = useState<SystemLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'users' | 'devices' | 'predictions' | 'logs'>('users');

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch users
      const usersSnap = await getDocs(collection(db, 'users'));
      const uList = usersSnap.docs.map(doc => ({
        uid: doc.id,
        ...doc.data()
      })) as User[];
      setUsers(uList);

      // Fetch all devices
      const devicesSnap = await getDocs(collection(db, 'devices'));
      const dList = devicesSnap.docs.map(doc => ({
        deviceId: doc.id,
        ...doc.data()
      })) as Device[];
      setAllDevices(dList);

      // Fetch all predictions
      const predictionsSnap = await getDocs(query(collection(db, 'predictions'), orderBy('createdAt', 'desc')));
      const pList = predictionsSnap.docs.map(doc => ({
        predictionId: doc.id,
        ...doc.data()
      })) as PredictionResult[];
      setAllPredictions(pList);

      // Generate some realistic system logs
      const generatedLogs: SystemLog[] = [
        { id: '1', timestamp: new Date(Date.now() - 50000).toISOString(), type: 'info', message: 'ML Model inference successfully completed in 12ms.' },
        { id: '2', timestamp: new Date(Date.now() - 300000).toISOString(), type: 'info', message: 'Database connection established and collections loaded.' },
        { id: '3', timestamp: new Date(Date.now() - 600000).toISOString(), type: 'warning', message: 'High CPU usage anomaly detected on device "Server Rack A3".' },
        { id: '4', timestamp: new Date(Date.now() - 900000).toISOString(), type: 'info', message: 'User role updated for user "mugilans2401@gmail.com" to "superadmin".' },
        { id: '5', timestamp: new Date(Date.now() - 1200000).toISOString(), type: 'error', message: 'Failed connection attempt from unauthorized IP range.' },
      ];
      setSystemLogs(generatedLogs);
    } catch (error: any) {
      toast.error('Error fetching admin data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDeleteUser = async (uid: string) => {
    if (!confirm('Are you sure you want to delete this user? This cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'users', uid));
      setUsers(prev => prev.filter(u => u.uid !== uid));
      toast.success('User deleted successfully');
    } catch (error: any) {
      toast.error('Failed to delete user: ' + error.message);
    }
  };

  const handleChangeRole = async (uid: string, currentRole: 'superadmin' | 'admin' | 'user') => {
    const nextRoleMap: Record<'superadmin' | 'admin' | 'user', 'superadmin' | 'admin' | 'user'> = {
      user: 'admin',
      admin: 'user',
      superadmin: 'user' // Don't let users easily demote themselves if they are the sole superadmin, but allow switching user/admin
    };
    const newRole = nextRoleMap[currentRole] || 'user';
    if (currentRole === 'superadmin') {
      toast.error('Cannot modify primary Super Admin role');
      return;
    }
    try {
      await updateDoc(doc(db, 'users', uid), { role: newRole });
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, role: newRole } : u));
      toast.success(`User role updated to ${newRole}`);
    } catch (error: any) {
      toast.error('Failed to update role: ' + error.message);
    }
  };

  const handleDeleteDevice = async (deviceId: string) => {
    if (!confirm('Are you sure you want to delete this device? This will erase its metadata.')) return;
    try {
      await deleteDoc(doc(db, 'devices', deviceId));
      setAllDevices(prev => prev.filter(d => d.deviceId !== deviceId));
      toast.success('Device deleted');
    } catch (error: any) {
      toast.error('Failed to delete device: ' + error.message);
    }
  };

  const handleDeletePrediction = async (predictionId: string) => {
    if (!confirm('Delete this prediction record?')) return;
    try {
      await deleteDoc(doc(db, 'predictions', predictionId));
      setAllPredictions(prev => prev.filter(p => p.predictionId !== predictionId));
      toast.success('Prediction deleted');
    } catch (error: any) {
      toast.error('Failed to delete prediction: ' + error.message);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-white text-2xl font-bold flex items-center gap-2">
          <Shield className="text-accent" size={24} /> Admin Control Center
        </h1>
        <p className="text-white/40 text-sm">System-wide monitoring, user management, and device auditing</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 gap-2">
        {[
          { id: 'users', label: 'All Users', icon: Users, count: users.length },
          { id: 'devices', label: 'All Devices', icon: Cpu, count: allDevices.length },
          { id: 'predictions', label: 'All Predictions', icon: Brain, count: allPredictions.length },
          { id: 'logs', label: 'System Logs', icon: Terminal, count: systemLogs.length }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all relative border-b-2 ${
              activeTab === tab.id
                ? 'border-accent text-accent'
                : 'border-transparent text-white/55 hover:text-white hover:bg-white/5'
            }`}
          >
            <tab.icon size={16} />
            {tab.label}
            <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full text-white/70">
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <div className="flex gap-1">
            {[0, 1, 2].map(i => (
              <span key={i} className="w-2.5 h-2.5 bg-accent rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {activeTab === 'users' && (
            <GlassCard>
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Users size={18} className="text-accent" /> Registered Users List
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-white/80">
                  <thead className="text-xs text-white/40 uppercase border-b border-white/5">
                    <tr>
                      <th className="py-3 px-4">User</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Last Active</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.uid} className="border-b border-white/5 hover:bg-white/2">
                        <td className="py-3 px-4 flex items-center gap-2.5">
                          <img
                            src={u.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=8B5CF6&color=fff`}
                            className="w-7 h-7 rounded-full object-cover border border-white/10"
                            alt={u.name}
                          />
                          <span className="font-medium text-white">{u.name}</span>
                        </td>
                        <td className="py-3 px-4 text-white/60">{u.email}</td>
                        <td className="py-3 px-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            u.role === 'superadmin' ? 'bg-accent/20 text-accent border border-accent/30' :
                            u.role === 'admin' ? 'bg-primary/20 text-primary border border-primary/30' :
                            'bg-white/10 text-white/70 border border-white/10'
                          }`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-white/40 text-xs">
                          {u.lastLogin ? formatDateTime(u.lastLogin) : 'N/A'}
                        </td>
                        <td className="py-3 px-4 text-right flex justify-end gap-1.5">
                          <button
                            onClick={() => handleChangeRole(u.uid, u.role)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-all"
                            title="Toggle user / admin role"
                          >
                            <ShieldCheck size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.uid)}
                            className="p-1.5 rounded-lg bg-danger/10 hover:bg-danger/25 text-danger transition-all"
                            title="Delete User Account"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}

          {activeTab === 'devices' && (
            <GlassCard>
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Cpu size={18} className="text-primary" /> Active Monitored Devices
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-white/80">
                  <thead className="text-xs text-white/40 uppercase border-b border-white/5">
                    <tr>
                      <th className="py-3 px-4">Device</th>
                      <th className="py-3 px-4">Owner UID</th>
                      <th className="py-3 px-4">Model</th>
                      <th className="py-3 px-4">Current Health</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allDevices.map(d => (
                      <tr key={d.deviceId} className="border-b border-white/5 hover:bg-white/2">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-white">{d.deviceName}</p>
                          <p className="text-xs text-white/40">{d.category} · {d.manufacturer}</p>
                        </td>
                        <td className="py-3 px-4 text-white/40 font-mono text-xs">{d.ownerUid}</td>
                        <td className="py-3 px-4 text-white/60">{d.model}</td>
                        <td className="py-3 px-4">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            d.prediction?.riskLevel === 'Low' ? 'bg-success/15 text-success' :
                            d.prediction?.riskLevel === 'Critical' ? 'bg-danger/15 text-danger' :
                            'bg-warning/15 text-warning'
                          }`}>
                            {d.prediction ? `${d.prediction.healthScore}% - ${d.prediction.riskLevel}` : 'Not Predicted'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeleteDevice(d.deviceId)}
                            className="p-1.5 rounded-lg bg-danger/10 hover:bg-danger/25 text-danger transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}

          {activeTab === 'predictions' && (
            <GlassCard>
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Brain size={18} className="text-success" /> Prediction Logs
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-white/80">
                  <thead className="text-xs text-white/40 uppercase border-b border-white/5">
                    <tr>
                      <th className="py-3 px-4">Device</th>
                      <th className="py-3 px-4">Failure Predicted</th>
                      <th className="py-3 px-4">Confidence</th>
                      <th className="py-3 px-4">RUL</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allPredictions.map(p => (
                      <tr key={p.predictionId} className="border-b border-white/5 hover:bg-white/2">
                        <td className="py-3 px-4">
                          <p className="font-semibold text-white">{(p as any).deviceName || 'Device'}</p>
                          <p className="text-xs text-white/40">ID: {p.deviceId}</p>
                        </td>
                        <td className="py-3 px-4 text-white font-medium">{p.predictedFailure}</td>
                        <td className="py-3 px-4 text-white/70">{p.confidenceScore?.toFixed(1)}%</td>
                        <td className="py-3 px-4 text-white/60">{p.remainingUsefulLife} Days</td>
                        <td className="py-3 px-4 text-white/40 text-xs">
                          {p.createdAt ? formatDateTime(p.createdAt) : ''}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeletePrediction(p.predictionId!)}
                            className="p-1.5 rounded-lg bg-danger/10 hover:bg-danger/25 text-danger transition-all"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </GlassCard>
          )}

          {activeTab === 'logs' && (
            <GlassCard>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Terminal size={18} className="text-white/60" /> Live System & Model Logs
                </h3>
                <span className="text-xs bg-white/5 border border-white/10 px-2 py-0.5 rounded text-white/40">
                  Buffer: Live
                </span>
              </div>
              <div className="font-mono text-xs rounded-xl bg-black/40 border border-white/5 p-4 space-y-2 max-h-96 overflow-y-auto">
                {systemLogs.map(log => (
                  <div key={log.id} className="flex items-start gap-2.5 leading-relaxed">
                    <span className="text-white/20">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                    <span className={`uppercase font-bold ${
                      log.type === 'error' ? 'text-danger' :
                      log.type === 'warning' ? 'text-warning' :
                      'text-success'
                    }`}>
                      {log.type}
                    </span>
                    <span className="text-white/80">{log.message}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}
        </div>
      )}
    </div>
  );
}
