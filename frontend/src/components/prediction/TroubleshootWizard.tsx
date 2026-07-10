import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, AlertTriangle, CheckCircle, Info, ChevronRight, FileText, Settings, XCircle } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import { TroubleshootRequest, TroubleshootResponse } from '@/types';
import toast from 'react-hot-toast';

export default function TroubleshootWizard() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [productName, setProductName] = useState('');
  const [productId, setProductId] = useState('');
  const [problem, setProblem] = useState('');
  const [result, setResult] = useState<TroubleshootResponse | null>(null);

  const handleNext = () => {
    if (step === 1 && (!productName || !productId)) {
      toast.error('Please enter Product Name and ID');
      return;
    }
    if (step === 2 && !problem) {
      toast.error('Please describe the problem');
      return;
    }
    setStep((s) => s + 1);
  };

  const handleTroubleshoot = async () => {
    if (!problem) {
      toast.error('Please describe the problem');
      return;
    }
    setLoading(true);
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
      const response = await fetch(`${apiUrl}/api/troubleshoot`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_name: productName,
          product_id: productId,
          problem: problem,
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch troubleshooting data');
      const data = await response.json();
      setResult({
        manualExcerpt: data.manual_excerpt,
        solutions: data.solutions,
        suggestions: data.suggestions,
        isCritical: data.is_critical,
        expertAdvice: data.expert_advice,
      });
      setStep(3);
    } catch (err: any) {
      toast.error(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setProductName('');
    setProductId('');
    setProblem('');
    setResult(null);
  };

  return (
    <GlassCard className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 text-primary shadow-[0_0_15px_rgba(59,130,246,0.3)]">
          <Settings size={20} />
        </div>
        <div>
          <h2 className="text-white text-lg font-bold">Interactive Troubleshooter</h2>
          <p className="text-white/50 text-sm">Find solutions for your device issues</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <React.Fragment key={s}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border transition-all ${step >= s ? 'bg-primary text-white border-primary' : 'bg-white/5 text-white/30 border-white/10'}`}>
              {s}
            </div>
            {s < 3 && <div className={`flex-1 h-1 rounded-full ${step > s ? 'bg-primary' : 'bg-white/5'}`} />}
          </React.Fragment>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h3 className="text-white font-semibold mb-4 text-lg">Identify Your Product</h3>
            <div className="space-y-4">
              <div>
                <label className="text-white/60 text-xs font-medium uppercase mb-1.5 block">Product Name</label>
                <input
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="e.g. Smart Pump Model X"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 transition-all"
                />
              </div>
              <div>
                <label className="text-white/60 text-xs font-medium uppercase mb-1.5 block">Product ID / Serial Number</label>
                <input
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  placeholder="e.g. SN-987654321"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-primary/50 transition-all"
                />
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-all"
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <h3 className="text-white font-semibold mb-4 text-lg">Describe the Problem</h3>
            
            <div className="mb-6 p-4 rounded-xl border border-white/10 bg-white/5">
              <div className="flex items-center gap-2 mb-2 text-primary font-medium">
                <FileText size={16} /> Product Manual Overview
              </div>
              <p className="text-white/70 text-sm italic">
                Manual for {productName} ({productId}) is loaded. The AI will use this manual to suggest solutions for your problem.
              </p>
            </div>

            <div>
              <label className="text-white/60 text-xs font-medium uppercase mb-1.5 block">What issue are you facing?</label>
              <textarea
                value={problem}
                onChange={(e) => setProblem(e.target.value)}
                placeholder="e.g. The device is making a loud buzzing noise and getting very hot."
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:border-primary/50 transition-all resize-none"
              />
            </div>
            <div className="mt-6 flex justify-between">
              <button
                onClick={() => setStep(1)}
                className="px-6 py-2.5 rounded-xl border border-white/10 text-white hover:bg-white/5 transition-all text-sm font-medium"
              >
                Back
              </button>
              <button
                onClick={handleTroubleshoot}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-primary text-white font-semibold text-sm hover:bg-primary/90 transition-all disabled:opacity-50"
              >
                {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Search size={16} />}
                Analyze Problem
              </button>
            </div>
          </motion.div>
        )}

        {step === 3 && result && (
          <motion.div key="step3" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
            
            {result.isCritical && (
              <div className="p-5 rounded-xl border border-danger/30 bg-danger/10 animate-pulse">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="text-danger flex-shrink-0 mt-0.5" size={24} />
                  <div>
                    <h4 className="text-danger font-bold text-lg mb-1">Critical Issue Detected</h4>
                    <p className="text-danger/90 text-sm leading-relaxed">{result.expertAdvice}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-5 rounded-xl border border-white/5 bg-[#0F172A]">
                <div className="flex items-center gap-2 text-white font-medium mb-3">
                  <CheckCircle size={18} className="text-success" /> Solutions
                </div>
                <ul className="space-y-2">
                  {result.solutions?.map((sol: string, idx: number) => (
                    <li key={idx} className="text-white/70 text-sm flex items-start gap-2">
                      <span className="text-success mt-1">•</span> {sol}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-5 rounded-xl border border-white/5 bg-[#0F172A]">
                <div className="flex items-center gap-2 text-white font-medium mb-3">
                  <Info size={18} className="text-accent" /> Suggestions
                </div>
                <ul className="space-y-2">
                  {result.suggestions?.map((sug: string, idx: number) => (
                    <li key={idx} className="text-white/70 text-sm flex items-start gap-2">
                      <span className="text-accent mt-1">•</span> {sug}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-white/5 bg-white/2">
              <p className="text-white/40 text-xs font-mono whitespace-pre-line">{result.manualExcerpt}</p>
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-center">
              <button
                onClick={reset}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl border border-white/10 text-white font-medium text-sm hover:bg-white/5 transition-all"
              >
                Troubleshoot Another Issue
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
