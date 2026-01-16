
import React, { useState } from 'react';
import { Memory } from '../types';

interface Props {
  memories: Memory[];
  onAdd: (memory: Memory) => void;
}

const MemoryGallery: React.FC<Props> = ({ memories, onAdd }) => {
  const [showForm, setShowForm] = useState(false);
  const [newCaption, setNewCaption] = useState('');
  const [newImage, setNewImage] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImage) return;

    const memory: Memory = {
      id: Date.now().toString(),
      imageUrl: newImage,
      caption: newCaption,
      date: new Date().toLocaleDateString()
    };
    onAdd(memory);
    setNewCaption('');
    setNewImage(null);
    setShowForm(false);
  };

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800 fancy-font">The Memory Vault</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-full font-bold shadow-md transition flex items-center gap-2"
        >
          <i className={`fa-solid ${showForm ? 'fa-times' : 'fa-plus'}`}></i>
          {showForm ? 'Cancel' : 'Add Memory'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-2xl shadow-lg mb-8 border border-pink-50 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <label className="block text-sm font-bold text-gray-700">Snap or Upload Photo</label>
              <div className="relative h-48 bg-gray-50 rounded-xl border-2 border-dashed border-pink-200 flex items-center justify-center overflow-hidden">
                {newImage ? (
                  <img src={newImage} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center">
                    <i className="fa-solid fa-camera text-3xl text-pink-200 mb-2"></i>
                    <p className="text-xs text-gray-400">Choose a moment</p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-bold text-gray-700">What happened?</label>
              <textarea
                required
                className="w-full h-32 px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-400 outline-none transition resize-none"
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                placeholder="Write a sweet caption..."
              />
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-rose-400 to-pink-500 text-white font-bold py-3 rounded-xl shadow-lg hover:from-rose-500 hover:to-pink-600 transition"
              >
                Save Forever
              </button>
            </div>
          </div>
        </form>
      )}

      {memories.length === 0 ? (
        <div className="text-center py-20 bg-white/50 rounded-3xl border border-dashed border-gray-300">
          <i className="fa-regular fa-image text-5xl text-gray-300 mb-4"></i>
          <p className="text-gray-500 font-medium">No memories yet. Start capturing the magic!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {memories.map((memory) => (
            <div key={memory.id} className="bg-white rounded-2xl shadow-md overflow-hidden group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-100">
              <div className="h-48 overflow-hidden relative">
                <img src={memory.imageUrl} alt={memory.caption} className="w-full h-full object-cover transition duration-500 group-hover:scale-110" />
                <div className="absolute top-2 right-2 bg-black/40 backdrop-blur-md text-white px-2 py-1 rounded-lg text-[10px] font-bold">
                  {memory.date}
                </div>
              </div>
              <div className="p-4">
                <p className="text-gray-700 text-sm line-clamp-3 italic">"{memory.caption}"</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MemoryGallery;
