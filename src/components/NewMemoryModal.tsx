import { motion } from 'motion/react';
import { 
  Plus, 
  MapPin, 
  ImageIcon, 
  Camera, 
  Video, 
  Mic, 
  X,
  Smile
} from 'lucide-react';
import { useState } from 'react';

export default function NewMemoryModal({ isOpen, onClose, onSave }: { isOpen: boolean, onClose: () => void, onSave: (data: any) => void }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    location: '',
    category: 'Adventure',
    date: new Date().toISOString().split('T')[0]
  });

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/80 backdrop-blur-xl"
      />
      
      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        className="relative h-full max-h-[50rem] w-full max-w-4xl overflow-hidden rounded-[40px] border border-white/10 bg-[#0A0A0A] shadow-2xl"
      >
        <div className="flex h-full">
          {/* Left: Interactive Preview/Icons */}
          <div className="hidden w-1/3 flex-col items-center justify-center gap-8 bg-brand-primary/5 p-12 lg:flex">
             <div className="flex h-24 w-24 items-center justify-center rounded-[32px] bg-brand-primary text-black shadow-2xl">
               <Camera size={40} />
             </div>
             <div className="text-center">
               <h2 className="text-2xl font-bold tracking-tight">Preserve the Moment</h2>
               <p className="mt-2 text-sm text-white/40 uppercase tracking-widest font-light">Memory Archival Prototol</p>
             </div>
             <div className="flex gap-4">
                {[Video, Mic, ImageIcon, MapPin].map((Icon, i) => (
                  <button key={i} className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/40 hover:text-brand-primary transition-colors">
                    <Icon size={20} />
                  </button>
                ))}
             </div>
          </div>

          {/* Right: Form */}
          <div className="flex flex-1 flex-col p-12">
            <div className="flex justify-between items-center mb-12">
              <div className="text-xs font-bold uppercase tracking-widest text-brand-primary">Step {step} of 2 — Journey Data</div>
              <button onClick={onClose} className="text-white/40 hover:text-white">
                <X size={24} />
              </button>
            </div>

            <div className="flex-1">
              <div className="space-y-8">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-3">Destination Name</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-primary" size={20} />
                    <input 
                      type="text" 
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                      placeholder="Where did you go?" 
                      className="h-16 w-full rounded-2xl border border-white/10 bg-white/5 pl-14 pr-4 outline-none transition-all focus:border-brand-primary/50 focus:bg-white/10"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-3">Memory Title</label>
                  <input 
                    type="text" 
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="E.g. Sunrise over the Himalayas" 
                    className="h-16 w-full rounded-2xl border border-white/10 bg-white/5 px-6 outline-none transition-all focus:border-brand-primary/50 focus:bg-white/10"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-white/40 mb-3">Your Story</label>
                  <textarea 
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe your experience..." 
                    className="w-full rounded-2xl border border-white/10 bg-white/5 p-6 outline-none transition-all focus:border-brand-primary/50 focus:bg-white/10 resize-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-12 flex gap-4">
              <button onClick={onClose} className="rounded-2xl bg-white/5 border border-white/10 px-8 py-4 font-bold transition-all hover:bg-white/10">Discard</button>
              <button 
                onClick={() => onSave(formData)}
                disabled={!formData.title || !formData.location}
                className="flex-1 rounded-2xl bg-brand-primary py-4 font-bold text-black shadow-lg shadow-brand-primary/20 transition-transform hover:scale-[1.02] disabled:opacity-50"
              >
                Sync with Global Path
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
