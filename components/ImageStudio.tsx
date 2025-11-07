
import React, { useState, useCallback } from 'react';
import { generateImage, editImage } from '../services/geminiService';
import { fileToBase64 } from '../utils/fileUtils';
import { ImageIcon } from './icons/ImageIcon';
import { SparklesIcon } from './icons/SparklesIcon';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt) {
      setError("Please enter a prompt.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    try {
      const result = await generateImage(prompt, aspectRatio);
      setGeneratedImage(result);
    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold text-blue-300">Generate Image with Imagen 4.0</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="A majestic lion wearing a crown, photorealistic..."
          className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          rows={3}
        />
        <div className="flex items-center gap-4">
          <label htmlFor="aspectRatio" className="text-sm font-medium">Aspect Ratio:</label>
          <select
            id="aspectRatio"
            value={aspectRatio}
            onChange={(e) => setAspectRatio(e.target.value)}
            className="bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="1:1">1:1 (Square)</option>
            <option value="16:9">16:9 (Widescreen)</option>
            <option value="9:16">9:16 (Portrait)</option>
            <option value="4:3">4:3 (Standard)</option>
            <option value="3:4">3:4 (Tall)</option>
          </select>
        </div>
        <button type="submit" disabled={isLoading} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-colors">
          {isLoading ? 'Generating...' : <><SparklesIcon className="w-5 h-5"/>Generate</>}
        </button>
      </form>
      {error && <p className="text-red-400">{error}</p>}
      {generatedImage && (
        <div className="mt-4 p-2 bg-gray-900 rounded-lg">
          <img src={generatedImage} alt="Generated" className="max-w-full mx-auto rounded-md" />
        </div>
      )}
    </div>
  );
};

const ImageEditor: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt || !imageFile) {
        setError("Please provide an image and a prompt.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setEditedImage(null);

    try {
        const base64Data = await fileToBase64(imageFile);
        const image = { data: base64Data, mimeType: imageFile.type };
        const result = await editImage(prompt, image);
        setEditedImage(result);
    } catch (err: any) {
        setError(err.message || "An unknown error occurred.");
    } finally {
        setIsLoading(false);
    }
  }, [prompt, imageFile]);

  return (
    <div className="space-y-4">
       <h3 className="text-lg font-semibold text-blue-300">Edit Image with Gemini 2.5 Flash Image</h3>
       <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-4 border-2 border-dashed border-gray-600 rounded-lg text-center bg-gray-900/50 hover:border-blue-500 transition-colors">
                 <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
            </div>
            {imagePreview && <img src={imagePreview} alt="Preview" className="max-w-xs mx-auto rounded-lg" />}
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Add a retro filter..."
                className="w-full bg-gray-900 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows={2}
            />
            <button type="submit" disabled={isLoading || !imageFile} className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-colors">
                {isLoading ? 'Editing...' : <><SparklesIcon className="w-5 h-5"/>Edit Image</>}
            </button>
       </form>
       {error && <p className="text-red-400">{error}</p>}
       {editedImage && (
        <div className="mt-4 p-2 bg-gray-900 rounded-lg">
            <img src={editedImage} alt="Edited" className="max-w-full mx-auto rounded-md" />
        </div>
       )}
    </div>
  );
};


const ImageStudio: React.FC = () => {
    const [activeTool, setActiveTool] = useState<'generate' | 'edit'>('generate');

    return (
        <div className="max-w-4xl mx-auto">
            <div className="flex justify-center border-b border-gray-700 mb-6">
                <button 
                    onClick={() => setActiveTool('generate')}
                    className={`px-6 py-3 font-medium text-sm transition-colors ${activeTool === 'generate' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400 hover:text-white'}`}>
                    Generate
                </button>
                <button 
                    onClick={() => setActiveTool('edit')}
                    className={`px-6 py-3 font-medium text-sm transition-colors ${activeTool === 'edit' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400 hover:text-white'}`}>
                    Edit
                </button>
            </div>
            
            <div className="bg-gray-800/50 p-6 rounded-lg border border-gray-700">
                {activeTool === 'generate' ? <ImageGenerator /> : <ImageEditor />}
            </div>
        </div>
    )
};

export default ImageStudio;
