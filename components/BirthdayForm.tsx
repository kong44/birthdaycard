
import React, { useState } from 'react';
import { BirthdayCardData } from '../types';

interface Props {
  onGenerate: (data: BirthdayCardData) => void;
  isLoading: boolean;
}

const BirthdayForm: React.FC<Props> = ({ onGenerate, isLoading }) => {
  const [formData, setFormData] = useState<BirthdayCardData>({
    recipientName: '',
    age: '',
    relationship: '',
    interests: '',
    vibe: 'heartfelt'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onGenerate(formData);
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden p-8 border border-pink-100">
      <h2 className="text-3xl font-bold text-pink-600 mb-6 text-center fancy-font">Create Magic</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Recipient's Name</label>
          <input
            type="text"
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-400 outline-none transition"
            value={formData.recipientName}
            onChange={(e) => setFormData({ ...formData, recipientName: e.target.value })}
            placeholder="e.g. Sarah"
          />
        </div>
        
        <div className="flex gap-4">
          <div className="flex-1">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Age</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-400 outline-none transition"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              placeholder="e.g. 25"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-semibold text-gray-700 mb-1">Vibe</label>
            <select
              className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-400 outline-none transition"
              value={formData.vibe}
              onChange={(e) => setFormData({ ...formData, vibe: e.target.value as any })}
            >
              <option value="heartfelt">Heartfelt</option>
              <option value="funny">Funny</option>
              <option value="epic">Epic</option>
              <option value="poetic">Poetic</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Relationship</label>
          <input
            type="text"
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-400 outline-none transition"
            value={formData.relationship}
            onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
            placeholder="e.g. Best Friend, Sister"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Their Interests</label>
          <textarea
            required
            className="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-400 outline-none transition h-24"
            value={formData.interests}
            onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
            placeholder="e.g. Space, cats, and jazz music"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all transform active:scale-95 ${
            isLoading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-gradient-to-r from-pink-500 to-rose-400 hover:from-pink-600 hover:to-rose-500'
          }`}
        >
          {isLoading ? (
            <span className="flex items-center justify-center gap-2">
              <i className="fa-solid fa-wand-sparkles animate-pulse"></i>
              Brewing Magic...
            </span>
          ) : (
            'Generate Birthday Magic'
          )}
        </button>
      </form>
    </div>
  );
};

export default BirthdayForm;
