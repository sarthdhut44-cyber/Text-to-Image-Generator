import { useState } from 'react';
import { HfInference } from '@huggingface/inference';
import { Sparkles, Wand2, AlertCircle, ImageIcon } from 'lucide-react';
import './App.css';

const hf = new HfInference(import.meta.env.VITE_HF_API_KEY || "YOUR_API_KEY");

function App() {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    setImageUrl(null);
    setError(null);
    
    try {
      const blob = await hf.textToImage({
        model: 'black-forest-labs/FLUX.1-schnell',
        inputs: prompt
      });

      const objectUrl = URL.createObjectURL(blob);
      setImageUrl(objectUrl);
    } catch (err) {
      console.error("Generation error:", err);
      setError(err.message || 'An error occurred while generating the image.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="app-container">
      <div className="generator-card">
        <h1 className="title">AI <span className="title-accent">Image Generation</span></h1>
        <p className="subtitle">Transform your creative visions into high-fidelity digital art in seconds using FLUX.1 speed models.</p>
        
        <div className="input-group">
          <input
            type="text"
            className="prompt-input"
            placeholder="Describe what you want to see (e.g., 'A cyberpunk city at sunset')"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && prompt.trim() && !isGenerating) {
                handleGenerate();
              }
            }}
          />
          <button 
            className="generate-btn"
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
          >
            {isGenerating ? (
              <>
                Generating...
              </>
            ) : (
              <>
                <Wand2 size={20} />
                Generate
              </>
            )}
          </button>
        </div>

        <div className="image-display-section">
          {!imageUrl && !isGenerating && !error && (
            <div className="placeholder-state">
              <ImageIcon className="icon" />
              <p>Your creative masterpiece will appear here</p>
            </div>
          )}
          
          {isGenerating && (
            <div className="loading-state">
              <div className="pulse-loader"></div>
              <p>Crafting your vision...</p>
            </div>
          )}

          {error && !isGenerating && (
            <div className="error-state">
              <AlertCircle className="icon" />
              <p className="error-text">Generation Failed</p>
              <p className="error-subtext">{error}</p>
            </div>
          )}

          {imageUrl && !isGenerating && !error && (
            <div className="result-container">
              <img src={imageUrl} alt="Generated visual" className="generated-image" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
