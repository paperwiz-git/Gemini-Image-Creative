
import React, { useState } from 'react';
import type { Character, Scene } from '../types';
import { analyzeScript, generateImage, editImage } from '../services/geminiService';
import { BrainCircuitIcon } from './icons/BrainCircuitIcon';
import { SparklesIcon } from './icons/SparklesIcon';
import { UserPlusIcon } from './icons/UserPlusIcon';
import { FilmIcon } from './icons/FilmIcon';

const CharacterManager: React.FC<{
  characters: Character[];
  onAddCharacter: (character: Character) => void;
}> = ({ characters, onAddCharacter }) => {
  const [name, setName] = useState('');
  const [prompt, setPrompt] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female'>('Male');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<{ base64: string; mimeType: string; } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt) {
      setError("Please provide a prompt for the character's appearance.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);
    try {
      const finalPrompt = `${gender}, ${prompt}`;
      const imageUrl = await generateImage(finalPrompt, '3:4');
      const [header, base64] = imageUrl.split(',');
      const mimeType = header.match(/:(.*?);/)?.[1] || 'image/jpeg';
      setGeneratedImage({ base64, mimeType });
    } catch (err: any) {
      setError(err.message || 'Failed to generate image.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCharacter = () => {
    if (!name || !generatedImage) {
      setError("Please provide a name and generate an image before adding.");
      return;
    }
    onAddCharacter({
      id: Date.now().toString(),
      name,
      prompt,
      baseImage: generatedImage,
    });
    setName('');
    setPrompt('');
    setGender('Male');
    setGeneratedImage(null);
    setError(null);
  };

  return (
    <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
      <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-blue-300">
        <UserPlusIcon className="w-5 h-5" /> Character Manager
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
        <div className="space-y-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Character Name (e.g., '김철수')"
            className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <div>
            <span className="text-sm font-medium text-gray-300">Gender</span>
            <div className="flex gap-4 mt-1">
              <label className={`flex items-center gap-2 cursor-pointer p-2 rounded-md transition-colors hover:bg-gray-700 ${gender === 'Male' ? 'bg-blue-900/50' : ''}`}>
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  checked={gender === 'Male'}
                  onChange={() => setGender('Male')}
                  className="w-4 h-4 text-blue-500 bg-gray-800 border-gray-600 focus:ring-blue-600 focus:ring-offset-gray-900"
                />
                <span>Male</span>
              </label>
              <label className={`flex items-center gap-2 cursor-pointer p-2 rounded-md transition-colors hover:bg-gray-700 ${gender === 'Female' ? 'bg-pink-900/50' : ''}`}>
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  checked={gender === 'Female'}
                  onChange={() => setGender('Female')}
                  className="w-4 h-4 text-pink-500 bg-gray-800 border-gray-600 focus:ring-pink-600 focus:ring-offset-gray-900"
                />
                <span>Female</span>
              </label>
            </div>
          </div>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Detailed character description (e.g., 'kind face, glasses, wearing a brown jacket')"
            rows={3}
            className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-colors"
          >
            {isLoading ? 'Generating...' : <><SparklesIcon className="w-5 h-5" />Generate Base Image</>}
          </button>
        </div>
        <div className="flex flex-col items-center justify-center bg-gray-900/50 p-2 rounded-md min-h-[200px]">
          {isLoading && <div className="text-gray-400">Generating character...</div>}
          {error && <div className="text-red-400 text-sm p-2">{error}</div>}
          {generatedImage && (
            <div className="text-center">
              <img src={`data:${generatedImage.mimeType};base64,${generatedImage.base64}`} alt="Generated character" className="rounded-md max-h-48 mx-auto" />
              <button
                onClick={handleAddCharacter}
                className="mt-2 w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-4 rounded-md transition-colors"
              >
                Add Character
              </button>
            </div>
          )}
        </div>
      </div>
       {characters.length > 0 && (
        <div className="mt-4">
          <h4 className="font-semibold mb-2">Defined Characters:</h4>
          <div className="flex flex-wrap gap-4">
            {characters.map(char => (
              <div key={char.id} className="text-center p-2 bg-gray-700 rounded-lg">
                <img src={`data:${char.baseImage?.mimeType};base64,${char.baseImage?.base64}`} alt={char.name} className="w-20 h-20 object-cover rounded-md mx-auto" />
                <p className="text-sm mt-1">{char.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const ScenarioVisualizer: React.FC = () => {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [script, setScript] = useState('');
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState(false);
  const [isLoadingSceneGen, setIsLoadingSceneGen] = useState<Record<number, boolean>>({});
  const [error, setError] = useState<string | null>(null);

  const handleAddCharacter = (character: Character) => {
    setCharacters(prev => [...prev, character]);
  };

  const handleAnalyze = async () => {
    if (!script) {
      setError("Please enter a script to analyze.");
      return;
    }
     if (characters.length === 0) {
      setError("Please define at least one character first.");
      return;
    }
    setIsLoadingAnalysis(true);
    setError(null);
    try {
      const charNames = characters.map(c => c.name);
      const analyzedScenes = await analyzeScript(script, charNames);
      setScenes(analyzedScenes);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoadingAnalysis(false);
    }
  };

  const handleGenerateScene = async (sceneNumber: number) => {
    const scene = scenes.find(s => s.scene_number === sceneNumber);
    if (!scene) return;

    const character = characters.find(c => c.name === scene.primary_character);
    if (!character || !character.baseImage) {
      setError(`Representative image for character '${scene.primary_character}' not found. Cannot generate scene.`);
      return;
    }

    setIsLoadingSceneGen(prev => ({ ...prev, [sceneNumber]: true }));
    setError(null);

    try {
      const generatedImage = await editImage(scene.image_prompt, {
        data: character.baseImage.base64,
        mimeType: character.baseImage.mimeType,
      });
      setScenes(prevScenes => prevScenes.map(s => 
        s.scene_number === sceneNumber ? { ...s, generatedImage } : s
      ));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoadingSceneGen(prev => ({ ...prev, [sceneNumber]: false }));
    }
  };

  return (
    <div className="space-y-6">
      <CharacterManager characters={characters} onAddCharacter={handleAddCharacter} />
      
      <div className="bg-gray-800/50 p-4 rounded-lg border border-gray-700">
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2 text-blue-300">
           <FilmIcon className="w-5 h-5"/> Script Editor & Analysis
        </h3>
        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          placeholder="Paste your scenario script here..."
          rows={8}
          className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none mb-3"
        />
        <button
          onClick={handleAnalyze}
          disabled={isLoadingAnalysis || characters.length === 0}
          className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-colors"
        >
          {isLoadingAnalysis ? 'Analyzing...' : <><BrainCircuitIcon className="w-5 h-5" /> Analyze Script with Thinking Mode</>}
        </button>
      </div>
      
      {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-3 rounded-md">{error}</div>}

      {scenes.length > 0 && (
        <div>
          <h2 className="text-2xl font-bold mb-4 text-center">Visual Storyboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {scenes.map(scene => (
              <div key={scene.scene_number} className="bg-gray-800 rounded-lg shadow-lg overflow-hidden flex flex-col">
                <div className="p-4 flex-grow">
                  <h4 className="font-bold text-blue-300">Scene {scene.scene_number}</h4>
                  <p className="text-sm text-gray-400 mt-1">{scene.description}</p>
                  <p className="text-xs text-gray-500 mt-2 italic">Character: {scene.primary_character}</p>
                </div>
                <div className="bg-gray-900/50 p-4">
                  {scene.generatedImage ? (
                    <img src={scene.generatedImage} alt={`Scene ${scene.scene_number}`} className="w-full h-auto rounded-md" />
                  ) : (
                    <div className="w-full aspect-video bg-gray-700 rounded-md flex items-center justify-center">
                      <p className="text-gray-500">Image not generated</p>
                    </div>
                  )}
                  <button
                    onClick={() => handleGenerateScene(scene.scene_number)}
                    disabled={isLoadingSceneGen[scene.scene_number] || !characters.find(c => c.name === scene.primary_character)}
                    className="mt-3 w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition-colors"
                  >
                    {isLoadingSceneGen[scene.scene_number] ? 'Generating...' : <><SparklesIcon className="w-5 h-5" />Generate Scene Image</>}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ScenarioVisualizer;
