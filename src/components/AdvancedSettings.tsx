import { useState } from 'react';
import { ChevronDown, ChevronUp, Image as ImageIcon, Settings2, Loader2, UploadCloud, X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export interface UploadedImage {
  url: string;
  instructions: string;
  fileName: string;
}

export interface AdvancedSettingsData {
  images: UploadedImage[];
  websiteGoal: string;
  targetAudience: string;
  brandPersonality: string;
  contentTone: string;
  ctaStyle: string;
  mediaUsageMode: string;
  sectionPriority: string;
  additionalInstructions: string;
}

interface Props {
  data: AdvancedSettingsData;
  onChange: (data: AdvancedSettingsData) => void;
}

const MAX_IMAGES = 5;

export default function AdvancedSettings({ data, onChange }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const remaining = MAX_IMAGES - data.images.length;
    if (remaining <= 0) {
      alert(`Maximum ${MAX_IMAGES} images allowed.`);
      return;
    }

    const filesToProcess = Array.from(files).slice(0, remaining);
    setUploading(true);

    try {
      const newImages: UploadedImage[] = [];

      for (const file of filesToProcess) {
        // Read file as base64
        const base64data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(file);
        });

        // Upload to Cloudinary via our API
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64data }),
        });

        if (!res.ok) throw new Error(`Upload failed for ${file.name}`);
        const { url } = await res.json();
        newImages.push({ url, instructions: '', fileName: file.name });
      }

      onChange({ ...data, images: [...data.images, ...newImages] });
    } catch (err) {
      console.error('Image upload failed:', err);
      alert('Failed to upload image. Make sure Cloudinary is configured.');
    } finally {
      setUploading(false);
      // Reset the file input so the same file can be re-selected
      e.target.value = '';
    }
  };

  const removeImage = (index: number) => {
    const updated = data.images.filter((_, i) => i !== index);
    onChange({ ...data, images: updated });
  };

  const updateImageInstructions = (index: number, instructions: string) => {
    const updated = data.images.map((img, i) =>
      i === index ? { ...img, instructions } : img
    );
    onChange({ ...data, images: updated });
  };

  const updateField = (field: keyof AdvancedSettingsData, value: string) => {
    onChange({ ...data, [field]: value });
  };

  return (
    <div className="w-full glass-panel rounded-2xl overflow-hidden border border-zinc-800/50 transition-all">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 bg-black/40 hover:bg-black/60 transition-colors"
      >
        <div className="flex items-center gap-3 text-zinc-300">
          <Settings2 className="w-5 h-5 text-fuchsia-400" />
          <span className="font-semibold text-white">Advanced Website Building</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary-500/20 text-primary-300 border border-primary-500/30">Optional</span>
        </div>
        {isOpen ? <ChevronUp className="w-5 h-5 text-zinc-500" /> : <ChevronDown className="w-5 h-5 text-zinc-500" />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 pt-2 border-t border-zinc-800/50 space-y-6 bg-black/20">
              
              {/* ── Multi Image Upload Section ── */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-primary-400 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" /> Image Library
                  <span className="text-xs font-normal text-zinc-500 ml-1">
                    ({data.images.length}/{MAX_IMAGES})
                  </span>
                </h4>

                {/* Uploaded Images Grid */}
                {data.images.length > 0 && (
                  <div className="grid grid-cols-1 gap-3">
                    {data.images.map((img, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 p-3 bg-black/40 border border-zinc-800 rounded-xl group"
                      >
                        {/* Thumbnail */}
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden shrink-0 border border-zinc-700">
                          <img
                            src={img.url}
                            alt={img.fileName}
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="w-3 h-3 text-white" />
                          </button>
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0 space-y-1.5">
                          <p className="text-xs text-zinc-400 truncate" title={img.fileName}>
                            {img.fileName}
                          </p>
                          <input
                            type="text"
                            placeholder="Placement instructions (e.g., Use as hero background, About section image)"
                            value={img.instructions}
                            onChange={(e) => updateImageInstructions(index, e.target.value)}
                            className="w-full px-3 py-2 bg-black/50 border border-zinc-800 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-primary-500 text-white placeholder:text-zinc-600"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Button */}
                {data.images.length < MAX_IMAGES && (
                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleImageUpload}
                      className="hidden"
                      id="multi-image-upload"
                      disabled={uploading}
                    />
                    <label
                      htmlFor="multi-image-upload"
                      className={`flex items-center justify-center gap-2 w-full px-4 py-3 bg-black/50 border border-zinc-700 border-dashed rounded-xl cursor-pointer hover:bg-zinc-900 transition-colors text-sm text-zinc-300 ${uploading ? 'opacity-60 cursor-wait' : ''}`}
                    >
                      {uploading ? (
                        <><Loader2 className="w-4 h-4 animate-spin text-primary-400" /> Uploading...</>
                      ) : (
                        <><Plus className="w-4 h-4" /> Add Images <span className="text-zinc-600 text-xs">(max {MAX_IMAGES - data.images.length} more)</span></>
                      )}
                    </label>
                  </div>
                )}
              </div>

              {/* ── Strategy Section ── */}
              <div className="space-y-4">
                <h4 className="text-sm font-semibold text-gold-400 flex items-center gap-2">
                   Business Strategy
                </h4>
                
                <div className="space-y-2">
                  <label className="block text-xs font-medium text-zinc-400">Website Goal <span className="text-red-400">*</span></label>
                  <select
                    value={data.websiteGoal}
                    onChange={(e) => updateField('websiteGoal', e.target.value)}
                    className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-white"
                  >
                    <option value="Modern Redesign">Modern Redesign</option>
                    <option value="Generate More Leads">Generate More Leads</option>
                    <option value="Increase Memberships">Increase Memberships</option>
                    <option value="Premium Branding">Premium Branding</option>
                    <option value="Trust Building">Trust Building</option>
                    <option value="Luxury Positioning">Luxury Positioning</option>
                    <option value="SEO Improvement">SEO Improvement</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-zinc-400">Target Audience</label>
                    <input
                      type="text"
                      placeholder="E.g., High-income professionals"
                      value={data.targetAudience}
                      onChange={(e) => updateField('targetAudience', e.target.value)}
                      className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-zinc-400">Brand Personality</label>
                    <input
                      type="text"
                      placeholder="E.g., Bold, energetic, premium"
                      value={data.brandPersonality}
                      onChange={(e) => updateField('brandPersonality', e.target.value)}
                      className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-zinc-400">Content Tone</label>
                    <input
                      type="text"
                      placeholder="E.g., Professional, persuasive"
                      value={data.contentTone}
                      onChange={(e) => updateField('contentTone', e.target.value)}
                      className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-white"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-zinc-400">CTA Style</label>
                    <input
                      type="text"
                      placeholder="E.g., Direct and urgent (Start Free Trial)"
                      value={data.ctaStyle}
                      onChange={(e) => updateField('ctaStyle', e.target.value)}
                      className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="space-y-2">
                    <label className="block text-xs font-medium text-zinc-400">Media Usage Mode</label>
                    <select
                      value={data.mediaUsageMode}
                      onChange={(e) => updateField('mediaUsageMode', e.target.value)}
                      className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-white"
                    >
                      <option value="Balanced">Balanced</option>
                      <option value="Heavy">Heavy (Image-focused)</option>
                      <option value="Minimal">Minimal (Text-focused)</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-xs font-medium text-zinc-400">Section Priority</label>
                    <input
                      type="text"
                      placeholder="E.g., Testimonials > Pricing > Features"
                      value={data.sectionPriority}
                      onChange={(e) => updateField('sectionPriority', e.target.value)}
                      className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-medium text-zinc-400">Additional Instructions</label>
                  <textarea
                    placeholder="Any other specific redesign rules..."
                    value={data.additionalInstructions}
                    onChange={(e) => updateField('additionalInstructions', e.target.value)}
                    rows={2}
                    className="w-full px-4 py-3 bg-black/50 border border-zinc-800 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-primary-500 text-white resize-none"
                  />
                </div>
                
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
