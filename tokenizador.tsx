import React, { useState, useEffect } from 'react';
import { ArrowRight, Info, Cpu, Hash } from 'lucide-react';

const TokenizerDemo = () => {
  const [inputText, setInputText] = useState("Hola claude, soy Yoeny");
  const [tokens, setTokens] = useState([]);
  const [encoding, setEncoding] = useState('bpe');

  const vocab = {
    '<|endoftext|>': 0,
    '<|startoftext|>': 1,
    '<|pad|>': 2,
    
    'Hola': 3156,
    'hola': 3157,
    ' claude': 45621,
    'claude': 45622,
    ',': 11,
    ' soy': 23891,
    'soy': 23892,
    ' Yo': 56234,
    'eny': 78451,
    ' ': 220,
    'H': 39,
    'o': 78,
    'l': 75,
    'a': 64,
    'c': 66,
    'u': 117,
    'd': 67,
    'e': 68,
    's': 82,
    'y': 121,
    'Y': 56,
    'n': 77,
  };

  const tokenizeBPE = (text) => {
    const result = [];
    let i = 0;
    
    while (i < text.length) {
      let matched = false;
      
      for (let len = Math.min(10, text.length - i); len > 0; len--) {
        const substr = text.substring(i, i + len);
        
        if (vocab[substr] !== undefined) {
          result.push({
            text: substr,
            id: vocab[substr],
            type: substr.trim() === '' ? 'space' :
                  substr === ',' ? 'punctuation' :
                  substr.startsWith(' ') ? 'word-with-space' : 'word',
            bytes: new TextEncoder().encode(substr)
          });
          i += len;
          matched = true;
          break;
        }
      }
      
      if (!matched) {
        const char = text[i];
        result.push({
          text: char,
          id: vocab[char] || 999999,
          type: 'char',
          bytes: new TextEncoder().encode(char)
        });
        i++;
      }
    }
    
    return result;
  };

  const tokenizeWordLevel = (text) => {
    return text.split(/(\s+|,)/).filter(t => t).map((word, idx) => ({
      text: word,
      id: Math.abs(hashCode(word)),
      type: word.trim() === '' ? 'space' : 
            word === ',' ? 'punctuation' : 'word',
      bytes: new TextEncoder().encode(word)
    }));
  };

  const hashCode = (str) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash;
  };

  useEffect(() => {
    if (encoding === 'bpe') {
      setTokens(tokenizeBPE(inputText));
    } else {
      setTokens(tokenizeWordLevel(inputText));
    }
  }, [inputText, encoding]);

  const getTokenColor = (type) => {
    const colors = {
      'word': 'bg-blue-100 border-blue-300 text-blue-800',
      'word-with-space': 'bg-green-100 border-green-300 text-green-800',
      'space': 'bg-gray-100 border-gray-300 text-gray-600',
      'punctuation': 'bg-purple-100 border-purple-300 text-purple-800',
      'char': 'bg-orange-100 border-orange-300 text-orange-800'
    };
    return colors[type] || 'bg-gray-100 border-gray-300';
  };

  const totalTokens = tokens.length;
  const uniqueTokens = new Set(tokens.map(t => t.id)).size;
  const avgBytesPerToken = tokens.length > 0 
    ? (tokens.reduce((sum, t) => sum + t.bytes.length, 0) / tokens.length).toFixed(2)
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Cpu className="w-10 h-10 text-purple-400" />
            <h1 className="text-4xl font-bold text-white">
              Tokenizador LLM
            </h1>
          </div>
          <p className="text-gray-300 text-lg">
            Así es como los modelos de lenguaje como Claude procesan texto
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 mb-6 border border-white/20">
          <div className="mb-4">
            <label className="block text-white font-semibold mb-2">
              Texto de entrada:
            </label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-500"
              rows="3"
              placeholder="Escribe algo..."
            />
          </div>

          <div className="flex gap-4 items-center">
            <label className="text-white font-semibold">Algoritmo:</label>
            <button
              onClick={() => setEncoding('bpe')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                encoding === 'bpe'
                  ? 'bg-purple-500 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              BPE (Byte Pair Encoding)
            </button>
            <button
              onClick={() => setEncoding('word')}
              className={`px-4 py-2 rounded-lg font-medium transition-all ${
                encoding === 'word'
                  ? 'bg-purple-500 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              Word Level
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
            <div className="text-purple-400 text-sm font-semibold mb-1">Total de Tokens</div>
            <div className="text-3xl font-bold text-white">{totalTokens}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
            <div className="text-green-400 text-sm font-semibold mb-1">Tokens Únicos</div>
            <div className="text-3xl font-bold text-white">{uniqueTokens}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-lg rounded-xl p-4 border border-white/20">
            <div className="text-blue-400 text-sm font-semibold mb-1">Bytes/Token (promedio)</div>
            <div className="text-3xl font-bold text-white">{avgBytesPerToken}</div>
          </div>
        </div>

        {/* Visualization */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 mb-6 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Hash className="w-5 h-5" />
            Tokens Visualizados
          </h2>
          
          <div className="flex flex-wrap gap-2 mb-6">
            {tokens.map((token, idx) => (
              <div
                key={idx}
                className={`inline-flex flex-col items-center px-3 py-2 rounded-lg border-2 ${getTokenColor(token.type)} transition-transform hover:scale-105 cursor-pointer`}
                title={`Token ID: ${token.id}\nType: ${token.type}\nBytes: [${Array.from(token.bytes).join(', ')}]`}
              >
                <span className="font-mono font-bold text-sm">
                  {token.text === ' ' ? '␣' : token.text}
                </span>
                <span className="text-xs opacity-75 mt-1">
                  {token.id}
                </span>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-100 border-2 border-blue-300"></div>
              <span className="text-gray-300">Palabra</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-100 border-2 border-green-300"></div>
              <span className="text-gray-300">Palabra+Espacio</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-purple-100 border-2 border-purple-300"></div>
              <span className="text-gray-300">Puntuación</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-orange-100 border-2 border-orange-300"></div>
              <span className="text-gray-300">Carácter</span>
            </div>
          </div>
        </div>

        {/* Token Array */}
        <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 border border-white/20">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <ArrowRight className="w-5 h-5" />
            Array de Token IDs (entrada al modelo)
          </h2>
          
          <div className="bg-black/30 rounded-lg p-4 font-mono text-sm overflow-x-auto">
            <div className="text-green-400 mb-2">// Token IDs que recibe el embedding layer</div>
            <div className="text-white">
              <span className="text-purple-400">const</span> tokenIds = [
              <div className="pl-4 text-yellow-300">
                {tokens.map((t, idx) => (
                  <span key={idx}>
                    {t.id}
                    {idx < tokens.length - 1 ? ', ' : ''}
                  </span>
                ))}
              </div>
              ];
            </div>
            <div className="text-gray-400 mt-4">
              // Total: {totalTokens} tokens → Embedding de dimensión [{totalTokens}, 768]
            </div>
          </div>
        </div>

        {/* Info box */}
        <div className="bg-blue-500/10 backdrop-blur-lg rounded-xl p-6 mt-6 border border-blue-500/20">
          <div className="flex gap-3">
            <Info className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
            <div className="text-gray-200">
              <h3 className="font-bold text-white mb-2">¿Cómo funciona?</h3>
              <p className="mb-2">
                <strong className="text-blue-400">BPE (Byte Pair Encoding):</strong> Algoritmo usado por GPT, Claude, LLaMA. 
                Descompone texto en subpalabras frecuentes. Más eficiente que word-level.
              </p>
              <p className="mb-2">
                <strong className="text-blue-400">Proceso:</strong> Texto → Tokens → IDs numéricos → Embeddings (vectores) → Transformer
              </p>
              <p>
                <strong className="text-blue-400">Vocabulario:</strong> Los LLMs modernos tienen vocabularios de 50k-100k tokens.
                Claude usa ~100k tokens, GPT-4 usa ~100k tokens.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TokenizerDemo;