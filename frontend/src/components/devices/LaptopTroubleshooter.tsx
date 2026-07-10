import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, ChevronRight, ChevronLeft, Search, AlertTriangle,
  CheckCircle, Info, Laptop, Cpu, Monitor, Zap, WifiOff,
  Battery, Volume2, Keyboard, RotateCcw, Brain, ScanSearch, Sparkles
} from 'lucide-react';
import toast from 'react-hot-toast';
import { pushNotification } from '@/store/notificationStore';

// ── Typewriter line component ─────────────────────────────────────────────────
function TypewriterLine({ text, delay = 0, speed = 18, className = '' }: { text: string; delay?: number; speed?: number; className?: string }) {
  const [displayed, setDisplayed] = useState('');
  const [started, setStarted] = useState(false);
  const idx = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => setStarted(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    idx.current = 0;
    setDisplayed('');
    const interval = setInterval(() => {
      idx.current++;
      setDisplayed(text.slice(0, idx.current));
      if (idx.current >= text.length) clearInterval(interval);
    }, speed);
    return () => clearInterval(interval);
  }, [started, text, speed]);

  return <span className={className}>{displayed}<span className="animate-pulse opacity-60">{displayed.length < text.length ? '|' : ''}</span></span>;
}

// ── Real laptop data ──────────────────────────────────────────────────────────

const BRANDS = [
  {
    id: 'lenovo',
    name: 'Lenovo',
    color: '#E2231A',
    models: [
      { id: 'tp-x1-carbon-gen11', name: 'ThinkPad X1 Carbon Gen 11', specs: '13th Gen Intel Core i7-1365U · 16 GB LPDDR5 · 512 GB SSD · 14" 2.8K IPS · Intel Iris Xe' },
      { id: 'ideapad-slim-5i', name: 'IdeaPad Slim 5i Gen 8', specs: '13th Gen Intel Core i5-13420H · 16 GB DDR5 · 512 GB SSD · 15.6" FHD IPS · Intel UHD' },
      { id: 'legion-5-pro-gen8', name: 'Legion 5 Pro Gen 8', specs: 'AMD Ryzen 7 7745HX · 16 GB DDR5 · 512 GB SSD · 16" QHD 240 Hz · NVIDIA RTX 4060' },
      { id: 'yoga-7i-2024', name: 'Yoga 7i (16", Intel) 2024', specs: 'Intel Core Ultra 7 155H · 16 GB LPDDR5x · 512 GB SSD · 16" 2.5K IPS Touch · Intel Arc' },
      { id: 'thinkbook-16-g6', name: 'ThinkBook 16 G6 ABP', specs: 'AMD Ryzen 5 7430U · 16 GB DDR5 · 512 GB SSD · 16" FHD IPS · AMD Radeon Vega 6' },
    ],
  },
  {
    id: 'hp',
    name: 'HP',
    color: '#0096D6',
    models: [
      { id: 'spectre-x360-14', name: 'Spectre x360 14-eu0000', specs: 'Intel Core Ultra 7 155H · 16 GB LPDDR5x · 1 TB SSD · 14" 2.8K OLED Touch · Intel Arc' },
      { id: 'envy-16-h1000', name: 'ENVY 16-h1000 (2024)', specs: '14th Gen Intel Core i7-14650HX · 16 GB DDR5 · 512 GB SSD · 16" QHD+ IPS · NVIDIA RTX 4060' },
      { id: 'omen-16-n0000', name: 'OMEN 16-n0000', specs: 'AMD Ryzen 7 6800H · 16 GB DDR5 · 512 GB SSD · 16.1" FHD 165 Hz · AMD RX 6650M' },
      { id: 'pavilion-15-eg3000', name: 'Pavilion 15-eg3000', specs: '13th Gen Intel Core i5-1335U · 8 GB DDR4 · 512 GB SSD · 15.6" FHD IPS · Intel Iris Xe' },
      { id: 'elitebook-840-g10', name: 'EliteBook 840 G10', specs: '13th Gen Intel Core i7-1365U · 16 GB DDR5 · 512 GB SSD · 14" WUXGA IPS · Intel Iris Xe' },
    ],
  },
  {
    id: 'dell',
    name: 'Dell',
    color: '#007DB8',
    models: [
      { id: 'xps-15-9530', name: 'XPS 15 9530 (2023)', specs: '13th Gen Intel Core i7-13700H · 16 GB LPDDR5 · 512 GB SSD · 15.6" FHD+ OLED · NVIDIA RTX 4060' },
      { id: 'inspiron-15-3520', name: 'Inspiron 15 3520', specs: '12th Gen Intel Core i5-1235U · 8 GB DDR4 · 512 GB SSD · 15.6" FHD IPS · Intel Iris Xe' },
      { id: 'alienware-m18-r2', name: 'Alienware m18 R2', specs: 'Intel Core i9-14900HX · 32 GB DDR5 · 1 TB SSD · 18" QHD+ 480 Hz · NVIDIA RTX 4090' },
      { id: 'latitude-7450', name: 'Latitude 7450', specs: 'Intel Core Ultra 7 165U · 16 GB LPDDR5x · 512 GB SSD · 14" FHD+ IPS · Intel Graphics' },
      { id: 'precision-5680', name: 'Precision 5680', specs: '13th Gen Intel Core i7-13700H · 16 GB DDR5 · 512 GB SSD · 16" FHD+ OLED · NVIDIA RTX 3500 Ada' },
    ],
  },
  {
    id: 'asus',
    name: 'ASUS',
    color: '#00539B',
    models: [
      { id: 'zenbook-14-oled-um3406', name: 'Zenbook 14 OLED (UM3406)', specs: 'AMD Ryzen 7 8840HS · 16 GB LPDDR5x · 512 GB SSD · 14" 2.8K OLED · AMD Radeon 780M' },
      { id: 'rog-zephyrus-g16-2024', name: 'ROG Zephyrus G16 (2024)', specs: 'Intel Core Ultra 9 185H · 16 GB DDR5 · 1 TB SSD · 16" QHD+ 240 Hz OLED · NVIDIA RTX 4080' },
      { id: 'vivobook-15-x1502', name: 'VivoBook 15 X1502ZA', specs: '12th Gen Intel Core i5-12500H · 8 GB DDR4 · 512 GB SSD · 15.6" FHD IPS · Intel Iris Xe' },
      { id: 'tuf-gaming-a15-2024', name: 'TUF Gaming A15 (FA507UI)', specs: 'AMD Ryzen 9 8945H · 16 GB DDR5 · 512 GB SSD · 15.6" FHD 144 Hz · NVIDIA RTX 4070' },
      { id: 'expertbook-b9-b9403', name: 'ExpertBook B9 OLED (B9403)', specs: 'Intel Core Ultra 7 155U · 32 GB LPDDR5x · 1 TB SSD · 14" 2.8K OLED · Intel Graphics' },
    ],
  },
  {
    id: 'apple',
    name: 'Apple',
    color: '#555555',
    models: [
      { id: 'macbook-air-m3-13', name: 'MacBook Air 13" (M3, 2024)', specs: 'Apple M3 · 8-core CPU / 10-core GPU · 8 GB Unified Memory · 256 GB SSD · 13.6" Liquid Retina' },
      { id: 'macbook-pro-14-m3-pro', name: 'MacBook Pro 14" (M3 Pro, 2023)', specs: 'Apple M3 Pro · 11-core CPU / 14-core GPU · 18 GB Unified Memory · 512 GB SSD · 14.2" Liquid Retina XDR' },
      { id: 'macbook-pro-16-m3-max', name: 'MacBook Pro 16" (M3 Max, 2023)', specs: 'Apple M3 Max · 16-core CPU / 40-core GPU · 48 GB Unified Memory · 1 TB SSD · 16.2" Liquid Retina XDR' },
      { id: 'macbook-air-15-m3', name: 'MacBook Air 15" (M3, 2024)', specs: 'Apple M3 · 8-core CPU / 10-core GPU · 8 GB Unified Memory · 256 GB SSD · 15.3" Liquid Retina' },
      { id: 'macbook-pro-14-m4-pro', name: 'MacBook Pro 14" (M4 Pro, 2024)', specs: 'Apple M4 Pro · 14-core CPU / 20-core GPU · 24 GB Unified Memory · 512 GB SSD · 14.2" Liquid Retina XDR' },
    ],
  },
];

// ── Common problems ──────────────────────────────────────────────────────────

const COMMON_PROBLEMS = [
  { id: 'overheating', label: 'Overheating / Fan Very Loud', icon: Zap, critical: false },
  { id: 'battery_drain', label: 'Battery Drains Too Fast', icon: Battery, critical: false },
  { id: 'wont_turn_on', label: "Won't Turn On / No Boot", icon: Monitor, critical: false },
  { id: 'blue_screen', label: 'Blue Screen (BSOD) / Kernel Panic', icon: AlertTriangle, critical: true },
  { id: 'slow_performance', label: 'Very Slow Performance', icon: Cpu, critical: false },
  { id: 'wifi_issues', label: 'Wi-Fi / Bluetooth Not Working', icon: WifiOff, critical: false },
  { id: 'keyboard_issues', label: 'Keys Not Working / Sticky Keys', icon: Keyboard, critical: false },
  { id: 'display_issues', label: 'Screen Flickering / Black Screen', icon: Monitor, critical: false },
  { id: 'speaker_issues', label: 'No Sound / Distorted Audio', icon: Volume2, critical: false },
  { id: 'random_restarts', label: 'Random Restarts / Freezing', icon: RotateCcw, critical: true },
];

// ── AI Solutions data ────────────────────────────────────────────────────────

const SOLUTIONS: Record<string, { solutions: string[]; suggestions: string[]; isCritical: boolean; expertAdvice?: string }> = {
  overheating: {
    isCritical: false,
    solutions: [
      'Clean the cooling vents with compressed air – dust buildup is the #1 cause of overheating.',
      'Use your laptop on a hard flat surface; avoid using on beds/carpets that block airflow.',
      'Update your BIOS and chipset drivers from the manufacturer website.',
      'Open Task Manager and close any apps using high CPU in the background.',
    ],
    suggestions: [
      'Purchase a quality laptop cooling pad (e.g., Cooler Master Notepal X3).',
      'Apply fresh thermal paste to the CPU/GPU if the laptop is 3+ years old.',
      'Adjust power settings to "Balanced" mode instead of "High Performance".',
    ],
  },
  battery_drain: {
    isCritical: false,
    solutions: [
      'Go to Settings → Battery and enable Battery Saver mode.',
      'Reduce screen brightness to 40-60% – the display is the biggest power consumer.',
      'Disable Wi-Fi and Bluetooth when not in use.',
      'Calibrate the battery: charge to 100%, then fully drain, then charge again.',
    ],
    suggestions: [
      "Check battery health in Settings \u2192 Battery or use the manufacturer's diagnostics tool.",
      'If battery health is below 60%, consider replacing the battery.',
      "Disable background app refresh for apps you don't use frequently.",
    ],
  },
  wont_turn_on: {
    isCritical: false,
    solutions: [
      'Hold the power button for 15 seconds to force shutdown, then press power once to restart.',
      'Remove the AC adapter, hold power for 30 seconds, then plug AC adapter back in and power on.',
      'If you see POST lights but no screen, try connecting an external monitor.',
      'Try booting with only the AC adapter (no battery) if the battery is removable.',
    ],
    suggestions: [
      'Run the built-in hardware diagnostic at startup (F2 on Dell, F10 on HP, F12 on Lenovo).',
      'If none of the above work, the motherboard or RAM may be faulty – take it to a service center.',
    ],
  },
  blue_screen: {
    isCritical: true,
    expertAdvice: '⚠️ CRITICAL: Blue screens can indicate failing hardware (RAM, SSD, or GPU). If the issue is recurring, data loss is a real risk. Back up your data immediately and seek professional diagnosis.',
    solutions: [
      'Note the STOP code on the blue screen (e.g., MEMORY_MANAGEMENT, IRQL_NOT_LESS_OR_EQUAL).',
      'Boot in Safe Mode (press F8 during startup) and run Windows Memory Diagnostic tool.',
      'Roll back recently installed drivers or Windows updates from Settings → Update & Security.',
      'Run Command Prompt as Administrator and execute: `sfc /scannow` to repair system files.',
    ],
    suggestions: [
      'Download WhoCrashed or BlueScreenView to analyse crash dump files.',
      'Re-seat RAM modules if comfortable doing so, or test with single RAM stick.',
      'If SSD-related STOP code appears, run CrystalDiskInfo to check drive health.',
    ],
  },
  slow_performance: {
    isCritical: false,
    solutions: [
      'Press Ctrl+Shift+Esc, go to Startup tab, and disable unnecessary startup programs.',
      'Check if the SSD/HDD has less than 15% free space – clear temp files with Disk Cleanup.',
      'Update all drivers and Windows via Settings → Windows Update.',
      'Scan for malware using Windows Defender or Malwarebytes Free.',
    ],
    suggestions: [
      'Upgrade to an SSD if your laptop still has an HDD – this is the single biggest speed improvement.',
      'Add more RAM if running 8GB or less; 16GB is recommended for modern use.',
      'Reinstall Windows with a clean installation if performance remains poor.',
    ],
  },
  wifi_issues: {
    isCritical: false,
    solutions: [
      'Toggle Airplane mode ON for 10 seconds, then OFF.',
      'Right-click the Wi-Fi icon → Troubleshoot Problems and let Windows auto-fix.',
      'Update the Wi-Fi adapter driver from Device Manager or manufacturer website.',
      'Open Command Prompt as Admin and run: `netsh winsock reset` then restart.',
    ],
    suggestions: [
      'Check if the physical Wi-Fi toggle/key on the keyboard is accidentally disabled.',
      'Test with a different Wi-Fi network to isolate if the issue is the router or laptop.',
      'If Bluetooth also fails, the wireless card may need replacement.',
    ],
  },
  keyboard_issues: {
    isCritical: false,
    solutions: [
      'Restart the laptop – a stuck key event sometimes resolves after reboot.',
      'Clean under the keys gently with compressed air.',
      'Go to Device Manager → Keyboards → Uninstall driver, then restart to reinstall.',
      'Check if Sticky Keys or Filter Keys are accidentally enabled in Accessibility settings.',
    ],
    suggestions: [
      'Test with an external USB keyboard to confirm it is a hardware or software issue.',
      'If keys are physically damaged, contact the manufacturer for keyboard replacement.',
      'A liquid spill on the keyboard almost always requires professional cleaning or replacement.',
    ],
  },
  display_issues: {
    isCritical: false,
    solutions: [
      'Update the GPU driver from NVIDIA/AMD/Intel website or manufacturer support page.',
      'Connect to an external monitor – if external display works fine, the panel or cable is faulty.',
      'Try changing the screen refresh rate in Display Settings.',
      'Roll back recent Windows updates which may have broken display drivers.',
    ],
    suggestions: [
      'If the screen flickers only at certain brightness levels, the backlight inverter may be failing.',
      'Check the display cable connection (visible when slightly flexing the screen hinge).',
      'Black screen with backlight on often indicates a failed panel – professional replacement needed.',
    ],
  },
  speaker_issues: {
    isCritical: false,
    solutions: [
      'Right-click the volume icon → Open Sound settings → Check output device is correct.',
      'Update Realtek or other audio drivers from Device Manager or manufacturer site.',
      'Run the audio troubleshooter: Settings → Troubleshoot → Audio.',
      'Check if the audio is set to 0% or muted in the Volume Mixer.',
    ],
    suggestions: [
      'Test with headphones – if headphones work, the internal speakers may be hardware-faulty.',
      'Uninstall audio drivers completely, then restart to let Windows reinstall them.',
      'On some models, a BIOS update fixes audio driver conflicts.',
    ],
  },
  random_restarts: {
    isCritical: true,
    expertAdvice: '⚠️ CRITICAL: Random restarts are often caused by overheating, failing RAM, or a failing power supply. Continued use without diagnosis can damage the hardware further. Seek professional help if the issue persists.',
    solutions: [
      'Check Event Viewer (Windows Key + R → eventvwr) → Windows Logs → System for critical errors around the restart time.',
      'Run Windows Memory Diagnostic (search in Start Menu) to test RAM integrity.',
      'Ensure all vents are clean and the laptop is not overheating using HWiNFO64.',
      'Boot from USB with a live Linux distro – if it still restarts, it is a hardware issue.',
    ],
    suggestions: [
      'Re-seat RAM sticks (requires opening the laptop) or test with one stick at a time.',
      'Check if the power adapter wattage matches the required wattage for your model.',
      'If caused by heat, replace the thermal paste and clean the heatsink assembly.',
    ],
  },
};

// ── Component ────────────────────────────────────────────────────────────────

interface Props {
  onClose: () => void;
}

export default function LaptopTroubleshooter({ onClose }: Props): React.ReactElement {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedBrand, setSelectedBrand] = useState<typeof BRANDS[0] | null>(null);
  const [selectedModel, setSelectedModel] = useState<typeof BRANDS[0]['models'][0] | null>(null);
  const [selectedProblemId, setSelectedProblemId] = useState<string>('');
  const [customProblem, setCustomProblem] = useState('');
  const [result, setResult] = useState<typeof SOLUTIONS[string] | null>(null);
  const [loading, setLoading] = useState(false);
  const [thinkingPhase, setThinkingPhase] = useState(0); // 0=idle, 1=scanning, 2=analyzing, 3=generating
  const [typingReady, setTypingReady] = useState(false);

  const handleSelectBrand = (brand: typeof BRANDS[0]) => {
    setSelectedBrand(brand);
    setSelectedModel(null);
    setStep(2);
  };

  const handleSelectModel = (model: typeof BRANDS[0]['models'][0]) => {
    setSelectedModel(model);
    setStep(3);
  };

  const handleAnalyze = async () => {
    if (!selectedProblemId && !customProblem.trim()) {
      toast.error('Please select or describe a problem');
      return;
    }
    setLoading(true);
    setTypingReady(false);
    setThinkingPhase(1);
    await new Promise(r => setTimeout(r, 1100));
    setThinkingPhase(2);
    await new Promise(r => setTimeout(r, 1200));
    setThinkingPhase(3);
    await new Promise(r => setTimeout(r, 900));

    if (selectedProblemId && SOLUTIONS[selectedProblemId]) {
      setResult(SOLUTIONS[selectedProblemId]);
    } else {
      const lower = customProblem.toLowerCase();
      const isCritical = ['smoke', 'fire', 'burn', 'shock', 'spark', 'dead', 'no display', 'broken'].some(k => lower.includes(k));
      setResult({
        isCritical,
        expertAdvice: isCritical ? '⚠️ CRITICAL: The issue you described may indicate serious hardware damage. Please disconnect the laptop from power and take it to a certified service center immediately.' : undefined,
        solutions: [
          `Based on your description ("${customProblem}"), try restarting the laptop first.`,
          'Update all drivers via Device Manager and run Windows Update.',
          'Run the built-in diagnostics (F2/F10 during startup depending on your brand).',
          'Create a Windows restore point and try System Restore if the issue started recently.',
        ],
        suggestions: [
          'Document when the issue occurs (on specific apps, after sleep, etc.) to help diagnose.',
          "Check the manufacturer's support page for known issues with your model.",
          isCritical ? 'Seek immediate professional assistance.' : 'If the problem persists after 3-5 attempts, visit a certified service center.',
        ],
      });
    }
    setLoading(false);
    setThinkingPhase(0);
    setStep(4);

    // Push notification
    const problemLabel = selectedProblemId
      ? COMMON_PROBLEMS.find(p => p.id === selectedProblemId)?.label ?? 'Custom Issue'
      : (customProblem.trim().slice(0, 60) || 'Custom Issue');
    pushNotification({
      type: 'troubleshoot',
      title: '🔧 AI Troubleshoot Complete',
      message: `${selectedModel?.name ?? 'Laptop'} — ${problemLabel}`,
    });

    // small delay before starting typing so the step transition can complete
    setTimeout(() => setTypingReady(true), 300);
  };

  const reset = () => {
    setStep(1);
    setSelectedBrand(null);
    setSelectedModel(null);
    setSelectedProblemId('');
    setCustomProblem('');
    setResult(null);
    setThinkingPhase(0);
    setTypingReady(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-2xl max-h-[90vh] overflow-hidden rounded-2xl border border-white/10 flex flex-col"
        style={{ background: '#0B1120' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-white/5 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
              <Laptop size={18} />
            </div>
            <div>
              <h2 className="text-white font-bold text-base">Laptop AI Troubleshooter</h2>
              <p className="text-white/40 text-xs">AI-powered diagnosis & solutions</p>
            </div>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Progress steps */}
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-white/5 flex-shrink-0">
          {(['Brand', 'Model', 'Problem', 'Solution'] as const).map((label, i) => (
            <React.Fragment key={label}>
              <div className={`flex items-center gap-1.5 text-xs font-medium transition-all ${step > i + 1 ? 'text-success' : step === i + 1 ? 'text-primary' : 'text-white/20'}`}>
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold border transition-all flex-shrink-0 ${step > i + 1 ? 'bg-success/20 border-success text-success' : step === i + 1 ? 'bg-primary text-white border-primary' : 'bg-white/5 border-white/10 text-white/20'}`}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span className="hidden sm:block">{label}</span>
              </div>
              {i < 3 && <div className={`flex-1 h-px ${step > i + 1 ? 'bg-success/40' : 'bg-white/5'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5">
          <AnimatePresence mode="wait">

            {/* STEP 1 – Brand */}
            {step === 1 && (
              <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h3 className="text-white font-semibold mb-1">Select Your Laptop Brand</h3>
                <p className="text-white/40 text-sm mb-5">Choose from 5 popular brands</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {BRANDS.map((brand) => (
                    <button
                      key={brand.id}
                      onClick={() => handleSelectBrand(brand)}
                      className="group flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-white/2 hover:bg-white/5 hover:border-white/10 text-left transition-all"
                    >
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-lg font-black flex-shrink-0 transition-all group-hover:scale-105"
                        style={{ background: `${brand.color}20`, border: `1px solid ${brand.color}40`, color: brand.color }}
                      >
                        {brand.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-white font-semibold">{brand.name}</p>
                        <p className="text-white/40 text-xs">{brand.models.length} models available</p>
                      </div>
                      <ChevronRight size={16} className="text-white/20 ml-auto group-hover:text-white/50 transition-colors" />
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* STEP 2 – Model */}
            {step === 2 && selectedBrand && (
              <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-6 h-6 rounded-md flex items-center justify-center text-xs font-black" style={{ background: `${selectedBrand.color}20`, color: selectedBrand.color }}>{selectedBrand.name.slice(0, 2)}</div>
                  <h3 className="text-white font-semibold">Select Your {selectedBrand.name} Model</h3>
                </div>
                <p className="text-white/40 text-sm mb-5">All models below are real, currently available {selectedBrand.name} laptops</p>
                <div className="space-y-2">
                  {selectedBrand.models.map((model) => (
                    <button
                      key={model.id}
                      onClick={() => handleSelectModel(model)}
                      className="group w-full flex items-start gap-4 p-4 rounded-xl border border-white/5 bg-white/2 hover:bg-white/5 hover:border-white/10 text-left transition-all"
                    >
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: `${selectedBrand.color}15`, border: `1px solid ${selectedBrand.color}25` }}>
                        <Laptop size={18} style={{ color: selectedBrand.color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-medium text-sm">{model.name}</p>
                        <p className="text-white/40 text-xs mt-0.5 leading-relaxed">{model.specs}</p>
                      </div>
                      <ChevronRight size={15} className="text-white/20 ml-2 flex-shrink-0 mt-1 group-hover:text-white/50 transition-colors" />
                    </button>
                  ))}
                </div>
                <button onClick={() => setStep(1)} className="mt-4 flex items-center gap-1.5 text-white/40 hover:text-white text-sm transition-colors">
                  <ChevronLeft size={14} /> Back to brands
                </button>
              </motion.div>
            )}

            {/* STEP 3 – Problem */}
            {step === 3 && selectedBrand && selectedModel && (
              <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                {/* Model card */}
                <div className="mb-5 p-3 rounded-xl border flex items-center gap-3" style={{ borderColor: `${selectedBrand.color}30`, background: `${selectedBrand.color}0A` }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${selectedBrand.color}20` }}>
                    <Laptop size={18} style={{ color: selectedBrand.color }} />
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">{selectedModel.name}</p>
                    <p className="text-white/50 text-xs">{selectedModel.specs}</p>
                  </div>
                </div>

                <h3 className="text-white font-semibold mb-1">What problem are you facing?</h3>
                <p className="text-white/40 text-sm mb-4">Select from common issues or describe your own</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                  {COMMON_PROBLEMS.map((p) => {
                    const Icon = p.icon;
                    const isSelected = selectedProblemId === p.id;
                    return (
                      <button
                        key={p.id}
                        onClick={() => { setSelectedProblemId(p.id); setCustomProblem(''); }}
                        className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${isSelected ? 'border-primary/40 bg-primary/10 text-white' : 'border-white/5 bg-white/2 hover:bg-white/5 text-white/70'}`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${p.critical ? 'bg-danger/10' : 'bg-white/5'}`}>
                          <Icon size={15} className={p.critical ? 'text-danger' : 'text-white/50'} />
                        </div>
                        <span className="text-sm font-medium flex-1">{p.label}</span>
                        {p.critical && <span className="text-danger text-xs px-1.5 py-0.5 rounded-full border border-danger/20 bg-danger/5 flex-shrink-0">Critical</span>}
                      </button>
                    );
                  })}
                </div>

                <div>
                  <p className="text-white/50 text-xs uppercase font-medium mb-2 tracking-wide">Or describe your problem</p>
                  <textarea
                    value={customProblem}
                    onChange={(e) => { setCustomProblem(e.target.value); setSelectedProblemId(''); }}
                    placeholder="Describe the issue in detail, e.g. 'The laptop shuts down after 10 minutes of use without warning...'"
                    rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm placeholder:text-white/20 focus:outline-none focus:border-primary/50 transition-all resize-none"
                  />
                </div>

                <div className="mt-4 flex gap-3">
                  <button onClick={() => setStep(2)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white text-sm transition-all">
                    <ChevronLeft size={14} /> Back
                  </button>
                  <button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm transition-all disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        {thinkingPhase === 1 ? 'Scanning device database...' : thinkingPhase === 2 ? 'Analyzing problem...' : 'Generating solution...'}
                      </>
                    ) : (
                      <>
                        <Search size={15} />
                        Get AI Solution
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* STEP 4 – Result */}
            {step === 4 && result && selectedBrand && selectedModel && (
              <motion.div key="step4" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">

                {/* AI thinking done banner */}
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-xs text-primary/80 font-medium"
                >
                  <Sparkles size={13} className="text-primary animate-pulse" />
                  AI analysis complete for {selectedModel.name}
                </motion.div>

                {/* Model summary */}
                <div className="p-3 rounded-xl border flex items-center gap-3" style={{ borderColor: `${selectedBrand.color}30`, background: `${selectedBrand.color}0A` }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${selectedBrand.color}20` }}>
                    <Laptop size={18} style={{ color: selectedBrand.color }} />
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">{selectedModel.name}</p>
                    <p className="text-white/50 text-xs">{selectedBrand.name} · {selectedProblemId ? COMMON_PROBLEMS.find(p => p.id === selectedProblemId)?.label : 'Custom Issue'}</p>
                  </div>
                </div>

                {/* Critical warning */}
                {result.isCritical && (
                  <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
                    className="p-4 rounded-xl border border-danger/30 bg-danger/8"
                  >
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="text-danger flex-shrink-0 mt-0.5" size={20} />
                      <div>
                        <h4 className="text-danger font-bold mb-1">Critical Issue Detected</h4>
                        {typingReady && (
                          <TypewriterLine text={result.expertAdvice || ''} delay={200} speed={14} className="text-danger/80 text-sm leading-relaxed" />
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Solutions & Suggestions */}
                <div className="grid grid-cols-1 gap-3">
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                    className="p-4 rounded-xl border border-white/5 bg-white/2"
                  >
                    <div className="flex items-center gap-2 text-white font-semibold mb-3">
                      <CheckCircle size={16} className="text-success" /> Solutions
                    </div>
                    <ol className="space-y-3">
                      {result.solutions.map((sol, idx) => (
                        <li key={idx} className="text-white/70 text-sm flex items-start gap-2.5">
                          <span className="w-5 h-5 rounded-full bg-success/10 text-success text-xs flex items-center justify-center flex-shrink-0 mt-0.5 font-bold">{idx + 1}</span>
                          {typingReady ? (
                            <TypewriterLine text={sol} delay={idx * 600} speed={12} />
                          ) : (
                            <span className="opacity-0">{sol}</span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </motion.div>

                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
                    className="p-4 rounded-xl border border-white/5 bg-white/2"
                  >
                    <div className="flex items-center gap-2 text-white font-semibold mb-3">
                      <Info size={16} className="text-accent" /> Additional Suggestions
                    </div>
                    <ul className="space-y-3">
                      {result.suggestions.map((sug, idx) => {
                        // Start after all solutions have been typed (approx)
                        const solutionTotalDelay = result.solutions.length * 600;
                        return (
                          <li key={idx} className="text-white/70 text-sm flex items-start gap-2.5">
                            <span className="text-accent mt-1.5 flex-shrink-0">→</span>
                            {typingReady ? (
                              <TypewriterLine text={sug} delay={solutionTotalDelay + idx * 500} speed={12} />
                            ) : (
                              <span className="opacity-0">{sug}</span>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </motion.div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <button onClick={reset} className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl border border-white/10 text-white/60 hover:text-white text-sm font-medium transition-all">
                    <RotateCcw size={14} /> Troubleshoot Again
                  </button>
                  <button onClick={onClose} className="flex-1 py-2.5 rounded-xl bg-primary hover:bg-primary/90 text-white font-semibold text-sm transition-all">
                    Done
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
