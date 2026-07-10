import React from 'react';
import TroubleshootWizard from '@/components/prediction/TroubleshootWizard';
import { Bot } from 'lucide-react';

export default function Predictions() {
  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      <div className="mb-8 text-center mt-6">
        <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 text-primary mx-auto mb-4 shadow-[0_0_20px_rgba(59,130,246,0.3)]">
          <Bot size={32} />
        </div>
        <h1 className="text-white text-3xl font-bold mb-2">AI Troubleshooter</h1>
        <p className="text-white/40 max-w-lg mx-auto">
          Describe the problem with your device and our AI will consult the manual to provide solutions and expert advice.
        </p>
      </div>

      <TroubleshootWizard />
    </div>
  );
}
