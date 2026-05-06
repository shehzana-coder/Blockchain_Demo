import React, { useState, useEffect } from 'react';
import { Plus, Shield, AlertTriangle, CheckCircle, Zap, Eye, Trash2, Download, Cpu, Hash, ArrowRight, Users, UserPlus, Play, Pause, Bell, Clock, Lock, X } from 'lucide-react';

// SHA-256 implementation for browser environment
function sha256(message) {
  function rightRotate(value, amount) {
    return (value >>> amount) | (value << (32 - amount));
  }

  const maxWord = Math.pow(2, 32);
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  let h0 = 0x6a09e667, h1 = 0xbb67ae85, h2 = 0x3c6ef372, h3 = 0xa54ff53a;
  let h4 = 0x510e527f, h5 = 0x9b05688c, h6 = 0x1f83d9ab, h7 = 0x5be0cd19;

  message = unescape(encodeURIComponent(message));
  const msgLength = message.length;
  const words = [];

  for (let i = 0; i < msgLength; i++) {
    words[i >> 2] |= message.charCodeAt(i) << (24 - (i % 4) * 8);
  }

  words[msgLength >> 2] |= 0x80 << (24 - (msgLength % 4) * 8);
  words[(((msgLength + 8) >> 6) << 4) + 15] = msgLength * 8;

  for (let j = 0; j < words.length; j += 16) {
    const w = words.slice(j, j + 16);
    for (let i = 16; i < 64; i++) {
      const s0 = rightRotate(w[i - 15], 7) ^ rightRotate(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rightRotate(w[i - 2], 17) ^ rightRotate(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) & 0xffffffff;
    }

    let a = h0, b = h1, c = h2, d = h3, e = h4, f = h5, g = h6, h = h7;

    for (let i = 0; i < 64; i++) {
      const S1 = rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = h + S1 + ch + k[i] + w[i];
      const S0 = rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = S0 + maj;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) & 0xffffffff;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) & 0xffffffff;
    }

    h0 = (h0 + a) & 0xffffffff;
    h1 = (h1 + b) & 0xffffffff;
    h2 = (h2 + c) & 0xffffffff;
    h3 = (h3 + d) & 0xffffffff;
    h4 = (h4 + e) & 0xffffffff;
    h5 = (h5 + f) & 0xffffffff;
    h6 = (h6 + g) & 0xffffffff;
    h7 = (h7 + h) & 0xffffffff;
  }

  return ('00000000' + h0.toString(16)).slice(-8) +
    ('00000000' + h1.toString(16)).slice(-8) +
    ('00000000' + h2.toString(16)).slice(-8) +
    ('00000000' + h3.toString(16)).slice(-8) +
    ('00000000' + h4.toString(16)).slice(-8) +
    ('00000000' + h5.toString(16)).slice(-8) +
    ('00000000' + h6.toString(16)).slice(-8) +
    ('00000000' + h7.toString(16)).slice(-8);
}

// User Class
class User {
  constructor(id, name, color) {
    this.id = id;
    this.name = name;
    this.color = color;
    this.blocksCreated = 0;
    this.isOnline = true;
  }
}

// Block Class
class Block {
  constructor(index, timestamp, data, previousHash = '', nonce = 0, userId = null, userName = null) {
    this.index = index;
    this.timestamp = timestamp;
    this.data = data;
    this.previousHash = previousHash;
    this.nonce = nonce;
    this.userId = userId;
    this.userName = userName;
    this.hash = this.calculateHash();
    this.approvals = []; // Track which users approved this block
    this.requiredApprovals = 0; // Number of approvals needed
  }

  calculateHash() {
    return sha256(
      this.index +
      this.timestamp +
      JSON.stringify(this.data) +
      this.previousHash +
      this.nonce +
      (this.userId || '')
    );
  }

  mineBlock(difficulty) {
    const target = Array(difficulty + 1).join('0');
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
  }

  addApproval(userId) {
    if (!this.approvals.includes(userId)) {
      this.approvals.push(userId);
    }
  }

  isApproved() {
    return this.approvals.length >= this.requiredApprovals;
  }
}

// Blockchain Class
class Blockchain {
  constructor(difficulty = 2) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
    this.users = [];
    this.pendingBlocks = []; // Blocks waiting for approval
  }

  createGenesisBlock() {
    return new Block(0, new Date().toISOString(), 'Genesis Block', '0', 0, 'system', 'System');
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addUser(user) {
    this.users.push(user);
  }

  removeUser(userId) {
    this.users = this.users.filter(u => u.id !== userId);
  }

  addBlock(data, useProofOfWork = false, userId = null, userName = null) {
    const newBlock = new Block(
      this.chain.length,
      new Date().toISOString(),
      data,
      this.getLatestBlock().hash,
      0,
      userId,
      userName
    );

    // Set required approvals (at least 50% of users, minimum 1)
    newBlock.requiredApprovals = Math.max(1, Math.ceil(this.users.length / 2));

    if (useProofOfWork) {
      newBlock.mineBlock(this.difficulty);
    }

    this.chain.push(newBlock);

    // Update user's block count
    const user = this.users.find(u => u.id === userId);
    if (user) {
      user.blocksCreated++;
    }

    return newBlock;
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Recalculate hash
      const recalculatedHash = currentBlock.calculateHash();
      if (currentBlock.hash !== recalculatedHash) {
        return {
          valid: false,
          errorAt: i,
          reason: 'Hash mismatch',
          block: currentBlock,
          expectedHash: currentBlock.hash,
          calculatedHash: recalculatedHash
        };
      }

      // Check chain linkage
      if (currentBlock.previousHash !== previousBlock.hash) {
        return { valid: false, errorAt: i, reason: 'Chain broken', block: currentBlock };
      }
    }
    return { valid: true };
  }

  tamperBlock(index, newData) {
    if (index >= 0 && index < this.chain.length) {
      const block = this.chain[index];
      // Store original data for "Previous Content" comparison
      if (block.originalData === undefined) {
        block.originalData = block.data;
      }
      block.data = newData;
      return true;
    }
    return false;
  }

  exportChain() {
    return JSON.stringify(this.chain, null, 2);
  }
}

// Hash Process Explorer - Educational Step-by-Step Visualization
const HashProcessExplorer = ({ isOpen, onClose }) => {
  const [inputText, setInputText] = useState('Hello');
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [animationPhase, setAnimationPhase] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [asciiValues, setAsciiValues] = useState([]);
  const [binaryValues, setBinaryValues] = useState([]);
  const [paddedMessage, setPaddedMessage] = useState('');
  const [compressionRound, setCompressionRound] = useState(0);
  const [currentHash, setCurrentHash] = useState('');
  const [stateVariables, setStateVariables] = useState({
    a: '6a09e667', b: 'bb67ae85', c: '3c6ef372', d: 'a54ff53a',
    e: '510e527f', f: '9b05688c', g: '1f83d9ab', h: '5be0cd19'
  });

  const steps = [
    { id: 0, title: 'Plain Text Input', icon: '📝', description: 'Your original message in readable English' },
    { id: 1, title: 'ASCII Conversion', icon: '🔢', description: 'Each character becomes a number (ASCII code)' },
    { id: 2, title: 'Binary Representation', icon: '💾', description: 'Numbers converted to 8-bit binary (0s and 1s)' },
    { id: 3, title: 'Message Padding', icon: '📐', description: 'Padded to 512-bit blocks for processing' },
    { id: 4, title: 'Compression Rounds', icon: '⚙️', description: '64 rounds of mathematical mixing' },
    { id: 5, title: 'Final Hash', icon: '🔐', description: '256-bit unique fingerprint generated' }
  ];

  const resetAnimation = () => {
    setCurrentStep(0);
    setAnimationPhase(0);
    setCharIndex(0);
    setAsciiValues([]);
    setBinaryValues([]);
    setPaddedMessage('');
    setCompressionRound(0);
    setCurrentHash('');
    setIsAnimating(false);
    setStateVariables({
      a: '6a09e667', b: 'bb67ae85', c: '3c6ef372', d: 'a54ff53a',
      e: '510e527f', f: '9b05688c', g: '1f83d9ab', h: '5be0cd19'
    });
  };

  const startAnimation = () => {
    if (!inputText.trim()) return;
    resetAnimation();
    setIsAnimating(true);
    setCurrentStep(0);
  };

  // Animation logic
  useEffect(() => {
    if (!isAnimating) return;

    let timeout;

    switch (currentStep) {
      case 0:
        // Step 0: Show plain text character by character
        if (charIndex < inputText.length) {
          timeout = setTimeout(() => {
            setCharIndex(prev => prev + 1);
          }, 400);
        } else {
          timeout = setTimeout(() => {
            setCharIndex(0);
            setCurrentStep(1);
          }, 1500);
        }
        break;

      case 1:
        // Step 1: Convert each character to ASCII
        if (charIndex < inputText.length) {
          timeout = setTimeout(() => {
            const char = inputText[charIndex];
            const ascii = char.charCodeAt(0);
            setAsciiValues(prev => [...prev, { char, ascii }]);
            setCharIndex(prev => prev + 1);
          }, 600);
        } else {
          timeout = setTimeout(() => {
            setCharIndex(0);
            setCurrentStep(2);
          }, 2000);
        }
        break;

      case 2:
        // Step 2: Convert ASCII to binary
        if (charIndex < asciiValues.length) {
          timeout = setTimeout(() => {
            const { char, ascii } = asciiValues[charIndex];
            const binary = ascii.toString(2).padStart(8, '0');
            setBinaryValues(prev => [...prev, { char, ascii, binary }]);
            setCharIndex(prev => prev + 1);
          }, 700);
        } else {
          timeout = setTimeout(() => {
            setCurrentStep(3);
          }, 2000);
        }
        break;

      case 3:
        // Step 3: Show padding
        if (animationPhase === 0) {
          timeout = setTimeout(() => {
            const binaryString = binaryValues.map(b => b.binary).join('');
            const padded = binaryString + '1' + '0'.repeat(447 - binaryString.length) + inputText.length.toString(2).padStart(64, '0');
            setPaddedMessage(padded);
            setAnimationPhase(1);
          }, 1000);
        } else {
          timeout = setTimeout(() => {
            setAnimationPhase(0);
            setCurrentStep(4);
          }, 3000);
        }
        break;

      case 4:
        // Step 4: Compression rounds (simulated)
        if (compressionRound < 64) {
          timeout = setTimeout(() => {
            // Simulate state variable changes
            setStateVariables(prev => {
              const randomHex = () => Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
              return {
                a: randomHex(), b: prev.a, c: prev.b, d: prev.c,
                e: randomHex(), f: prev.e, g: prev.f, h: prev.g
              };
            });
            setCompressionRound(prev => prev + 1);
          }, 100);
        } else {
          timeout = setTimeout(() => {
            setCurrentStep(5);
          }, 1000);
        }
        break;

      case 5:
        // Step 5: Final hash
        if (!currentHash) {
          timeout = setTimeout(() => {
            const hash = sha256(inputText);
            setCurrentHash(hash);
            setIsAnimating(false);
          }, 500);
        }
        break;

      default:
        setIsAnimating(false);
    }

    return () => clearTimeout(timeout);
  }, [isAnimating, currentStep, charIndex, animationPhase, compressionRound, inputText, asciiValues, binaryValues, currentHash]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-lg overflow-y-auto">
      <div className="bg-slate-900 border border-purple-500/50 rounded-2xl p-8 max-w-6xl w-full mx-4 my-8 shadow-[0_0_100px_rgba(168,85,247,0.3)] max-h-[90vh] overflow-y-auto hash-visualizer-scroll">

        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold text-white flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Hash className="text-white" size={28} />
              </div>
              Hash Process Explorer
            </h2>
            <p className="text-gray-400 mt-2">Learn how SHA-256 transforms text into a unique fingerprint</p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 bg-slate-800 hover:bg-red-600 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition-all"
          >
            ✕
          </button>
        </div>

        {/* Input Section */}
        <div className="bg-slate-800/50 rounded-xl p-6 mb-8 border border-slate-700">
          <label className="block text-gray-300 mb-3 font-medium">Enter Text to Hash</label>
          <div className="flex gap-4">
            <input
              type="text"
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                resetAnimation();
              }}
              placeholder="Type any message..."
              className="flex-1 px-4 py-3 bg-slate-900 text-white rounded-lg border border-slate-600 focus:border-purple-500 focus:outline-none font-mono text-lg"
              disabled={isAnimating}
              maxLength={20}
            />
            <button
              onClick={startAnimation}
              disabled={isAnimating || !inputText.trim()}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white rounded-lg font-bold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-95"
            >
              {isAnimating ? (
                <>
                  <Cpu className="animate-spin" size={20} />
                  Processing...
                </>
              ) : (
                <>
                  <Zap size={20} />
                  Start Visualization
                </>
              )}
            </button>
            {(isAnimating || currentHash) && (
              <button
                onClick={resetAnimation}
                className="px-6 py-3 bg-slate-700 hover:bg-slate-600 text-white rounded-lg font-medium transition-all"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex justify-between items-center relative">
            {/* Progress Line */}
            <div className="absolute top-6 left-0 right-0 h-1 bg-slate-700 rounded-full">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                style={{ width: `${(currentStep / 5) * 100}%` }}
              />
            </div>

            {steps.map((step, idx) => (
              <div key={step.id} className="relative z-10 flex flex-col items-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl transition-all duration-500 ${currentStep >= idx
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30'
                  : 'bg-slate-700'
                  }`}>
                  {step.icon}
                </div>
                <span className={`text-xs mt-2 font-medium transition-colors ${currentStep >= idx ? 'text-white' : 'text-gray-500'
                  }`}>{step.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Current Step Description */}
        <div className="text-center mb-8 min-h-[60px]">
          <h3 className="text-2xl font-bold text-white mb-2">
            {steps[currentStep]?.icon} {steps[currentStep]?.title}
          </h3>
          <p className="text-gray-400">{steps[currentStep]?.description}</p>
        </div>

        {/* Visualization Area */}
        <div className="bg-slate-800/30 rounded-xl p-6 border border-slate-700 min-h-[300px]">

          {/* Step 0: Plain Text */}
          {currentStep === 0 && (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="text-6xl font-mono text-white tracking-widest flex">
                {inputText.slice(0, charIndex).split('').map((char, i) => (
                  <span
                    key={i}
                    className="inline-block animate-char-fade-in mx-1"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    {char}
                  </span>
                ))}
                <span className="inline-block w-1 h-16 bg-purple-500 animate-pulse ml-1" />
              </div>
              <p className="text-gray-500 mt-8 text-lg">Your readable message: "{inputText}"</p>
              <p className="text-gray-600 mt-2">Length: {inputText.length} characters</p>
            </div>
          )}

          {/* Step 1: ASCII Conversion */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-8 items-start">
                {/* Characters */}
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Characters</h4>
                  <div className="flex flex-wrap gap-2">
                    {inputText.split('').map((char, i) => (
                      <div
                        key={i}
                        className={`w-14 h-14 rounded-lg flex items-center justify-center text-2xl font-mono transition-all duration-500 ${i < asciiValues.length
                          ? 'bg-green-900/30 border-2 border-green-500 text-green-400'
                          : i === charIndex
                            ? 'bg-yellow-900/30 border-2 border-yellow-500 text-yellow-400 animate-pulse scale-110'
                            : 'bg-slate-700 border-2 border-slate-600 text-gray-400'
                          }`}
                      >
                        {char}
                      </div>
                    ))}
                  </div>
                </div>

                {/* ASCII Values */}
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">ASCII Codes</h4>
                  <div className="flex flex-wrap gap-2">
                    {asciiValues.map((item, i) => (
                      <div
                        key={i}
                        className="bg-green-900/20 border border-green-500/50 rounded-lg p-3 animate-char-fade-in"
                      >
                        <div className="text-xs text-green-400 mb-1">'{item.char}'</div>
                        <div className="text-xl font-mono text-green-300 font-bold">{item.ascii}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Explanation */}
              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600">
                <p className="text-gray-300 text-sm">
                  <span className="text-yellow-400 font-bold">💡 How it works:</span> Each character in computers has a numeric code called ASCII.
                  For example, 'A' = 65, 'a' = 97, '0' = 48. This step converts your readable text into numbers that computers can process.
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Binary Representation */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-3 px-4 text-gray-400 text-sm">Character</th>
                      <th className="text-left py-3 px-4 text-gray-400 text-sm">ASCII</th>
                      <th className="text-left py-3 px-4 text-gray-400 text-sm">Binary (8-bit)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {binaryValues.map((item, i) => (
                      <tr key={i} className="border-b border-slate-700/50 animate-char-fade-in">
                        <td className="py-3 px-4">
                          <span className="text-2xl font-mono text-purple-400">'{item.char}'</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-xl font-mono text-green-400">{item.ascii}</span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-mono text-blue-400 tracking-wider">
                            {item.binary.split('').map((bit, bi) => (
                              <span
                                key={bi}
                                className={`inline-block w-6 h-6 leading-6 text-center rounded ${bit === '1' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-400'
                                  }`}
                              >
                                {bit}
                              </span>
                            ))}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {charIndex < asciiValues.length && (
                      <tr className="animate-pulse">
                        <td className="py-3 px-4" colSpan={3}>
                          <div className="h-8 bg-slate-700 rounded animate-pulse" />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Binary Stream Preview */}
              {binaryValues.length > 0 && (
                <div className="bg-slate-900/50 rounded-lg p-4 border border-blue-500/30">
                  <h4 className="text-xs text-blue-400 mb-2 font-bold uppercase">Combined Binary Stream</h4>
                  <div className="font-mono text-sm text-blue-300 break-all leading-relaxed">
                    {binaryValues.map(b => b.binary).join('')}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Step 3: Message Padding */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4">
                {/* Original Binary */}
                <div className="bg-slate-900/50 rounded-lg p-4 border border-purple-500/30">
                  <h4 className="text-xs text-purple-400 mb-2 font-bold uppercase">Original Message Binary ({binaryValues.length * 8} bits)</h4>
                  <div className="font-mono text-sm text-purple-300 break-all">
                    {binaryValues.map(b => b.binary).join('')}
                  </div>
                </div>

                {/* Padding Explanation */}
                <div className="flex items-center justify-center gap-4 py-4">
                  <ArrowRight className="text-yellow-500 animate-bounce" size={24} />
                  <span className="text-yellow-400 font-bold">+ Padding to 512 bits</span>
                  <ArrowRight className="text-yellow-500 animate-bounce" size={24} />
                </div>

                {/* Padded Message */}
                {paddedMessage && (
                  <div className="bg-slate-900/50 rounded-lg p-4 border border-green-500/30 animate-char-fade-in">
                    <h4 className="text-xs text-green-400 mb-2 font-bold uppercase">Padded Message (512 bits)</h4>
                    <div className="font-mono text-xs text-green-300 break-all leading-relaxed">
                      <span className="text-purple-400">{paddedMessage.slice(0, binaryValues.length * 8)}</span>
                      <span className="text-yellow-400 font-bold">1</span>
                      <span className="text-gray-500">{paddedMessage.slice(binaryValues.length * 8 + 1, -64)}</span>
                      <span className="text-blue-400">{paddedMessage.slice(-64)}</span>
                    </div>
                    <div className="flex gap-4 mt-4 text-xs">
                      <span className="text-purple-400">■ Original</span>
                      <span className="text-yellow-400">■ End bit</span>
                      <span className="text-gray-500">■ Zero padding</span>
                      <span className="text-blue-400">■ Length (64-bit)</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600">
                <p className="text-gray-300 text-sm">
                  <span className="text-yellow-400 font-bold">💡 Why padding?</span> SHA-256 processes data in 512-bit blocks.
                  The message is padded by adding a '1' bit, followed by zeros, and ending with the original message length in binary.
                </p>
              </div>
            </div>
          )}

          {/* Step 4: Compression Rounds */}
          {currentStep === 4 && (
            <div className="space-y-6">
              {/* Round Counter */}
              <div className="text-center">
                <div className="inline-flex items-center gap-4 bg-slate-900/50 px-8 py-4 rounded-xl border border-purple-500/30">
                  <Cpu className="text-purple-400 animate-spin" size={32} />
                  <div>
                    <div className="text-5xl font-mono font-bold text-purple-400">{compressionRound}</div>
                    <div className="text-gray-500 text-sm">of 64 rounds</div>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-700 rounded-full h-4 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 transition-all duration-100 animate-data-flow"
                  style={{ width: `${(compressionRound / 64) * 100}%` }}
                />
              </div>

              {/* State Variables */}
              <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                {Object.entries(stateVariables).map(([key, value]) => (
                  <div
                    key={key}
                    className="bg-slate-900/50 rounded-lg p-3 border border-slate-600 text-center animate-compress-round"
                  >
                    <div className="text-xs text-gray-500 uppercase">{key}</div>
                    <div className="font-mono text-xs text-green-400 mt-1 break-all">{value}</div>
                  </div>
                ))}
              </div>

              {/* Operations Visual */}
              <div className="flex justify-center gap-4 flex-wrap">
                {['XOR ⊕', 'AND &', 'OR |', 'NOT ~', 'ROT ↻', 'ADD +'].map((op, i) => (
                  <div
                    key={op}
                    className={`px-4 py-2 rounded-lg font-mono text-sm ${Math.floor(compressionRound / 10) % 6 === i
                      ? 'bg-purple-600 text-white animate-pulse'
                      : 'bg-slate-700 text-gray-400'
                      }`}
                  >
                    {op}
                  </div>
                ))}
              </div>

              <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600">
                <p className="text-gray-300 text-sm">
                  <span className="text-yellow-400 font-bold">💡 Compression:</span> 64 rounds of mathematical operations
                  (XOR, rotation, addition) mix the data thoroughly. The 8 state variables (a-h) are updated each round,
                  making it impossible to reverse the process.
                </p>
              </div>
            </div>
          )}

          {/* Step 5: Final Hash */}
          {currentStep === 5 && (
            <div className="flex flex-col items-center justify-center space-y-8">
              <div className="text-center">
                <CheckCircle className="text-green-400 mx-auto mb-4" size={64} />
                <h3 className="text-2xl font-bold text-white mb-2">Hash Generation Complete!</h3>
                <p className="text-gray-400">Your unique 256-bit fingerprint is ready</p>
              </div>

              {/* Final Hash Display */}
              <div className="w-full bg-gradient-to-r from-green-900/30 to-emerald-900/30 rounded-xl p-6 border-2 border-green-500 animate-glow-pulse">
                <h4 className="text-xs text-green-400 mb-3 font-bold uppercase tracking-wider">SHA-256 Hash</h4>
                <div className="font-mono text-lg md:text-xl text-green-300 break-all leading-relaxed animate-hash-reveal">
                  {currentHash}
                </div>
              </div>

              {/* Properties */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
                <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600 text-center">
                  <div className="text-3xl font-bold text-purple-400 mb-2">256</div>
                  <div className="text-gray-500 text-sm">Bits</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600 text-center">
                  <div className="text-3xl font-bold text-purple-400 mb-2">64</div>
                  <div className="text-gray-500 text-sm">Hex Characters</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-4 border border-slate-600 text-center">
                  <div className="text-3xl font-bold text-purple-400 mb-2">∞</div>
                  <div className="text-gray-500 text-sm">Unique Combinations</div>
                </div>
              </div>

              {/* Key Properties */}
              <div className="bg-slate-900/50 rounded-lg p-6 border border-slate-600 w-full">
                <h4 className="text-white font-bold mb-4">Key Properties of This Hash:</h4>
                <ul className="space-y-3 text-gray-300 text-sm">
                  <li className="flex items-start gap-3">
                    <span className="text-green-400">✓</span>
                    <span><strong>Deterministic:</strong> Same input always produces the same hash</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-green-400">✓</span>
                    <span><strong>One-way:</strong> Cannot reverse-engineer the original text from the hash</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-green-400">✓</span>
                    <span><strong>Avalanche effect:</strong> Changing even one character completely changes the hash</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="text-green-400">✓</span>
                    <span><strong>Collision resistant:</strong> Virtually impossible to find two different inputs with the same hash</span>
                  </li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Manual Navigation */}
        {!isAnimating && currentHash && (
          <div className="flex justify-center gap-4 mt-6">
            <button
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              ← Previous Step
            </button>
            <button
              onClick={() => setCurrentStep(Math.min(5, currentStep + 1))}
              disabled={currentStep === 5}
              className="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              Next Step →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};


// Visualization Component
// Enhanced Hash Visualization with Step-by-Step Educational Process
const HashVisualization = ({ calculatingBlock, step, difficulty, onComplete, onCancel, educationalMode = true, isTampering = false }) => {
  // Basic visualization state
  const [displayNonce, setDisplayNonce] = useState(0);
  const [displayHash, setDisplayHash] = useState('');

  // Detailed educational state
  const [detailedPhase, setDetailedPhase] = useState(0); // 0-5: Input, ASCII, Binary, Padding, Compression, Final
  const [charIndex, setCharIndex] = useState(0);
  const [asciiValues, setAsciiValues] = useState([]);
  const [binaryValues, setBinaryValues] = useState([]);
  const [paddedMessage, setPaddedMessage] = useState('');
  const [compressionRound, setCompressionRound] = useState(0);
  const [stateVariables, setStateVariables] = useState({
    a: '6a09e667', b: 'bb67ae85', c: '3c6ef372', d: 'a54ff53a',
    e: '510e527f', f: '9b05688c', g: '1f83d9ab', h: '5be0cd19'
  });
  const [currentSubStep, setCurrentSubStep] = useState('');

  // Pause/Resume functionality
  const [isPaused, setIsPaused] = useState(false);
  const [canPause, setCanPause] = useState(true);

  // Create the full input string for hashing
  const blockDataString = String(calculatingBlock.data);
  const fullInput = `${calculatingBlock.index}${calculatingBlock.timestamp}${blockDataString}${calculatingBlock.previousHash}`;

  // Use ALL characters for visualization in educational mode
  const visualInput = blockDataString;

  const phases = [
    { id: 0, title: 'Block Data Input', icon: '📝', description: 'Your block data in readable format' },
    { id: 1, title: 'ASCII Conversion', icon: '🔢', description: 'Converting each character to its numeric code' },
    { id: 2, title: 'Binary Representation', icon: '💾', description: 'Converting numbers to binary (0s and 1s)' },
    { id: 3, title: 'Message Padding', icon: '📐', description: 'Padding to 512-bit block for SHA-256' },
    { id: 4, title: 'Compression Rounds', icon: '⚙️', description: 'Running 64 rounds of mathematical mixing' },
    { id: 5, title: 'Final Hash Generated', icon: '🔐', description: 'Your unique 256-bit fingerprint' }
  ];

  // Reset when block changes
  useEffect(() => {
    if (step === 1) {
      setDetailedPhase(0);
      setCharIndex(0);
      setAsciiValues([]);
      setBinaryValues([]);
      setPaddedMessage('');
      setCompressionRound(0);
      setDisplayHash('');
      setCompressionRound(0);
      setDisplayHash('');
      setCurrentSubStep(isTampering ? 'Loading block for tampering...' : 'Starting hash calculation for your block...');
    }
  }, [step, calculatingBlock, isTampering]);

  // Animation logic for detailed phases
  useEffect(() => {
    // Skip animation in fast mode - go straight to final hash
    if (!educationalMode && step >= 2) {
      setDetailedPhase(5);
      return;
    }

    if (step < 2) return; // Wait for step 2 to start animation

    // PAUSE FUNCTIONALITY: Don't progress if paused
    if (isPaused) return;

    let timeout;

    switch (detailedPhase) {
      case 0:
        // Phase 0: Show block data character by character
        setCurrentSubStep('📝 Step 1: Displaying your block data character by character...');
        if (charIndex < visualInput.length) {
          timeout = setTimeout(() => {
            setCharIndex(prev => prev + 1);
          }, 800); // Even slower: 800ms per character
        } else {
          timeout = setTimeout(() => {
            setCharIndex(0);
            setDetailedPhase(1);
          }, 3000); // Wait 3 seconds before next phase
        }
        break;

      case 1:
        // Phase 1: Convert each character to ASCII
        setCurrentSubStep('🔢 Step 2: Converting each character to its ASCII number code...');
        if (charIndex < visualInput.length) {
          timeout = setTimeout(() => {
            const char = visualInput[charIndex];
            const ascii = char.charCodeAt(0);
            setAsciiValues(prev => [...prev, { char, ascii }]);
            setCharIndex(prev => prev + 1);
          }, 1200); // Even slower: 1200ms (1.2s) per character
        } else {
          timeout = setTimeout(() => {
            setCharIndex(0);
            setDetailedPhase(2);
          }, 3000); // Wait 3 seconds before next phase
        }
        break;

      case 2:
        // Phase 2: Convert ASCII to binary
        setCurrentSubStep('💾 Step 3: Converting ASCII numbers to 8-bit binary (0s and 1s)...');
        if (charIndex < asciiValues.length) {
          timeout = setTimeout(() => {
            const { char, ascii } = asciiValues[charIndex];
            const binary = ascii.toString(2).padStart(8, '0');
            setBinaryValues(prev => [...prev, { char, ascii, binary }]);
            setCharIndex(prev => prev + 1);
          }, 1500); // Even slower: 1.5 seconds per conversion
        } else {
          timeout = setTimeout(() => {
            setDetailedPhase(3);
          }, 3000); // Wait 3 seconds before next phase
        }
        break;

      case 3:
        // Phase 3: Show padding
        setCurrentSubStep('📐 Step 4: Padding message to 512-bit block size (required for SHA-256)...');
        if (!paddedMessage) {
          timeout = setTimeout(() => {
            const binaryString = binaryValues.map(b => b.binary).join('');
            const paddingLength = Math.max(0, 447 - binaryString.length);
            const padded = binaryString + '1' + '0'.repeat(paddingLength) + visualInput.length.toString(2).padStart(64, '0');
            setPaddedMessage(padded.slice(0, 512));
          }, 2000); // Wait 2 seconds to show padding
        } else {
          timeout = setTimeout(() => {
            setDetailedPhase(4);
          }, 4000); // Wait 4 seconds to let user read the padding
        }
        break;

      case 4:
        // Phase 4: Compression rounds
        setCurrentSubStep(`⚙️ Step 5: Running compression round ${compressionRound + 1} of 64... (XOR, AND, OR, ROTATE operations)`);
        if (compressionRound < 64) {
          timeout = setTimeout(() => {
            setStateVariables(prev => {
              const randomHex = () => Math.floor(Math.random() * 0xffffffff).toString(16).padStart(8, '0');
              return {
                a: randomHex(), b: prev.a, c: prev.b, d: prev.c,
                e: randomHex(), f: prev.e, g: prev.f, h: prev.g
              };
            });
            // Show evolving hash
            const partialHash = Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
            setDisplayHash(partialHash);
            setDisplayNonce(prev => prev + 1);
            setCompressionRound(prev => prev + 1);
          }, 200); // Even slower: 200ms per round (total ~13 seconds for 64 rounds)
        } else {
          timeout = setTimeout(() => {
            setDetailedPhase(5);
          }, 2000); // Wait 2 seconds before showing final hash
        }
        break;

        // Phase 5: Final hash
        setCurrentSubStep('🔐 Step 6: Hash calculation complete! New hash generated.');
        if (displayHash.length !== 64 || !displayHash.match(/^[a-f0-9]{64}$/)) {
          timeout = setTimeout(() => {
            // ... block creation logic ...
            // note: we don't really use the block instance methods here for displayHash, 
            // but we might need to if we want accurate hash. Currently using Block class.
            const finalBlock = new Block(
              calculatingBlock.index,
              calculatingBlock.timestamp,
              calculatingBlock.data,
              calculatingBlock.previousHash,
              calculatingBlock.nonce || 0
            );
            // In tampering, we usually don't re-mine unless specified, but let's assume simple hash recalc
            // If PoW was enabled on the block, technically tampering invalidates it until re-mined.
            // For this visual, we just show the new hash.
            setDisplayHash(finalBlock.calculateHash());
            setDisplayNonce(finalBlock.nonce);
          }, 1000);
        }
        break;

      default:
        break;
    }

    return () => clearTimeout(timeout);
  }, [step, detailedPhase, charIndex, asciiValues, binaryValues, paddedMessage, compressionRound, visualInput, displayHash, calculatingBlock, difficulty, isPaused, educationalMode]);

  if (!calculatingBlock) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-lg overflow-y-auto">
      <div className="bg-slate-900 border border-purple-500/50 rounded-2xl p-6 max-w-6xl w-full mx-4 my-4 shadow-[0_0_100px_rgba(168,85,247,0.3)] max-h-[95vh] overflow-y-auto hash-visualizer-scroll">

        {/* Header */}
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-white mb-2 text-center flex items-center justify-center gap-3">
            {isTampering ? <AlertTriangle className="text-red-500 animate-pulse" /> : <Cpu className="text-purple-400 animate-pulse" />}
            {step === 4
              ? (isTampering ? 'Tampered Hash Calculated' : 'Hash Calculation Complete')
              : (isTampering ? 'Re-calculating Block Hash' : 'Calculating Block Hash')}
          </h2>
          <div className={`${isTampering ? 'text-red-400' : 'text-purple-400'} font-mono text-sm mb-4 text-center animate-pulse`}>
            {currentSubStep}
          </div>

          {/* Pause/Resume Control */}
          {educationalMode && detailedPhase < 5 && (
            <div className="flex justify-center mb-4">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className={`px-6 py-2 rounded-lg font-bold flex items-center gap-2 transition-all transform hover:scale-105 ${isPaused
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-yellow-600 hover:bg-yellow-700 text-white'
                  }`}
              >
                {isPaused ? (
                  <>
                    <Play size={20} />
                    Resume Calculation
                  </>
                ) : (
                  <>
                    <Pause size={20} />
                    Pause Process
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Progress Steps */}
        <div className="mb-6">
          <div className="flex justify-between items-center relative">
            <div className="absolute top-5 left-0 right-0 h-1 bg-slate-700 rounded-full">
              <div
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                style={{ width: `${(detailedPhase / 5) * 100}%` }}
              />
            </div>

            {phases.map((phase, idx) => (
              <div key={phase.id} className="relative z-10 flex flex-col items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg transition-all duration-500 ${detailedPhase >= idx
                  ? 'bg-gradient-to-br from-purple-500 to-pink-500 shadow-lg shadow-purple-500/30'
                  : 'bg-slate-700'
                  }`}>
                  {phase.icon}
                </div>
                <span className={`text-[9px] mt-1 font-medium transition-colors text-center max-w-[60px] ${detailedPhase >= idx ? 'text-white' : 'text-gray-600'
                  }`}>{phase.title}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Current Phase Description */}
        <div className="text-center mb-4 py-2 px-4 bg-purple-900/20 rounded-lg border border-purple-500/30">
          <p className="text-purple-300 font-mono text-sm animate-pulse">{currentSubStep}</p>
        </div>

        {/* Visualization Area */}
        <div className="bg-slate-800/50 rounded-xl p-4 md:p-6 border border-slate-700 min-h-[250px]">

          {/* Phase 0: Block Data Input */}
          {detailedPhase === 0 && (
            <div className="flex flex-col items-center justify-center py-8">
              <h3 className="text-gray-400 text-sm uppercase tracking-wider mb-4">Your Block Data</h3>
              <div className="text-4xl md:text-5xl font-mono text-white tracking-wider flex flex-wrap justify-center">
                {visualInput.slice(0, charIndex).split('').map((char, i) => (
                  <span
                    key={i}
                    className="inline-block animate-char-fade-in mx-0.5 text-purple-300"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                ))}
                <span className="inline-block w-1 h-12 bg-purple-500 animate-pulse ml-1" />
              </div>
              <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                <div className="bg-slate-900/50 p-3 rounded border border-blue-500/30">
                  <span className="text-blue-400">Index:</span> <span className="text-white font-mono">{calculatingBlock.index}</span>
                </div>
                <div className="bg-slate-900/50 p-3 rounded border border-green-500/30">
                  <span className="text-green-400">Timestamp:</span> <span className="text-white font-mono text-[10px]">{calculatingBlock.timestamp.slice(0, 19)}</span>
                </div>
                <div className="bg-slate-900/50 p-3 rounded border border-red-500/30">
                  <span className="text-red-400">Prev Hash:</span> <span className="text-white font-mono text-[10px]">{calculatingBlock.previousHash.slice(0, 12)}...</span>
                </div>
                <div className="bg-slate-900/50 p-3 rounded border border-purple-500/30">
                  <span className="text-purple-400">Nonce:</span> <span className="text-white font-mono">0</span>
                </div>
              </div>
            </div>
          )}

          {/* Phase 1: ASCII Conversion */}
          {detailedPhase === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Characters</h4>
                  <div className="flex flex-wrap gap-2">
                    {visualInput.split('').map((char, i) => (
                      <div
                        key={i}
                        className={`w-12 h-12 rounded-lg flex items-center justify-center text-xl font-mono transition-all duration-300 ${i < asciiValues.length
                          ? 'bg-green-900/30 border-2 border-green-500 text-green-400'
                          : i === charIndex
                            ? 'bg-yellow-900/30 border-2 border-yellow-500 text-yellow-400 animate-pulse scale-110'
                            : 'bg-slate-700 border-2 border-slate-600 text-gray-500'
                          }`}
                      >
                        {char === ' ' ? '␣' : char}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">ASCII Codes</h4>
                  <div className="flex flex-wrap gap-2">
                    {asciiValues.map((item, i) => (
                      <div
                        key={i}
                        className="bg-green-900/20 border border-green-500/50 rounded-lg p-2 animate-char-fade-in"
                      >
                        <div className="text-[10px] text-green-400">'{item.char}'</div>
                        <div className="text-lg font-mono text-green-300 font-bold">{item.ascii}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-600 mt-4">
                <p className="text-gray-300 text-sm">
                  <span className="text-yellow-400 font-bold">💡</span> Each character has a unique ASCII code.
                  Example: 'A'=65, 'a'=97, '0'=48, space=32
                </p>
              </div>
            </div>
          )}

          {/* Phase 2: Binary Representation */}
          {detailedPhase === 2 && (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-700">
                      <th className="text-left py-2 px-3 text-gray-400">Char</th>
                      <th className="text-left py-2 px-3 text-gray-400">ASCII</th>
                      <th className="text-left py-2 px-3 text-gray-400">Binary (8-bit)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {binaryValues.map((item, i) => (
                      <tr key={i} className="border-b border-slate-700/50 animate-char-fade-in">
                        <td className="py-2 px-3">
                          <span className="text-xl font-mono text-purple-400">'{item.char}'</span>
                        </td>
                        <td className="py-2 px-3">
                          <span className="text-lg font-mono text-green-400">{item.ascii}</span>
                        </td>
                        <td className="py-2 px-3">
                          <span className="font-mono text-blue-400 tracking-wider flex gap-0.5">
                            {item.binary.split('').map((bit, bi) => (
                              <span
                                key={bi}
                                className={`inline-block w-5 h-5 leading-5 text-center rounded text-xs ${bit === '1' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-400'
                                  }`}
                              >
                                {bit}
                              </span>
                            ))}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {binaryValues.length > 0 && (
                <div className="bg-slate-900/50 rounded-lg p-3 border border-blue-500/30">
                  <h4 className="text-xs text-blue-400 mb-1 font-bold uppercase">Combined Binary Stream</h4>
                  <div className="font-mono text-xs text-blue-300 break-all">
                    {binaryValues.map(b => b.binary).join('')}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Phase 3: Message Padding */}
          {detailedPhase === 3 && (
            <div className="space-y-4">
              <div className="bg-slate-900/50 rounded-lg p-3 border border-purple-500/30">
                <h4 className="text-xs text-purple-400 mb-2 font-bold uppercase">Original Binary ({binaryValues.length * 8} bits)</h4>
                <div className="font-mono text-xs text-purple-300 break-all">
                  {binaryValues.map(b => b.binary).join('')}
                </div>
              </div>

              <div className="flex items-center justify-center gap-2 py-2">
                <ArrowRight className="text-yellow-500 animate-bounce" size={20} />
                <span className="text-yellow-400 font-bold text-sm">Padding to 512 bits</span>
                <ArrowRight className="text-yellow-500 animate-bounce" size={20} />
              </div>

              {paddedMessage && (
                <div className="bg-slate-900/50 rounded-lg p-3 border border-green-500/30 animate-char-fade-in">
                  <h4 className="text-xs text-green-400 mb-2 font-bold uppercase">Padded Message (512 bits)</h4>
                  <div className="font-mono text-[10px] text-green-300 break-all leading-relaxed">
                    <span className="text-purple-400">{paddedMessage.slice(0, Math.min(binaryValues.length * 8, 64))}</span>
                    <span className="text-yellow-400 font-bold">1</span>
                    <span className="text-gray-500">{paddedMessage.slice(Math.min(binaryValues.length * 8 + 1, 65), -64)}</span>
                    <span className="text-blue-400">{paddedMessage.slice(-64)}</span>
                  </div>
                  <div className="flex gap-3 mt-2 text-[10px]">
                    <span className="text-purple-400">■ Original</span>
                    <span className="text-yellow-400">■ End bit</span>
                    <span className="text-gray-500">■ Zeros</span>
                    <span className="text-blue-400">■ Length</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Phase 4: Compression Rounds */}
          {detailedPhase === 4 && (
            <div className="space-y-4">
              <div className="text-center">
                <div className="inline-flex items-center gap-3 bg-slate-900/50 px-6 py-3 rounded-xl border border-purple-500/30">
                  <Cpu className="text-purple-400 animate-spin" size={28} />
                  <div>
                    <div className="text-4xl font-mono font-bold text-purple-400">{compressionRound}</div>
                    <div className="text-gray-500 text-xs">of 64 rounds</div>
                  </div>
                </div>
              </div>

              <div className="w-full bg-slate-700 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600 transition-all duration-100 animate-data-flow"
                  style={{ width: `${(compressionRound / 64) * 100}%` }}
                />
              </div>

              <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
                {Object.entries(stateVariables).map(([key, value]) => (
                  <div key={key} className="bg-slate-900/50 rounded p-2 border border-slate-600 text-center">
                    <div className="text-xs text-gray-500 uppercase">{key}</div>
                    <div className="font-mono text-[9px] text-green-400 break-all">{value}</div>
                  </div>
                ))}
              </div>

              <div className="flex justify-center gap-2 flex-wrap">
                {['XOR ⊕', 'AND &', 'OR |', 'ROT ↻', 'ADD +'].map((op, i) => (
                  <div
                    key={op}
                    className={`px-3 py-1 rounded font-mono text-xs ${Math.floor(compressionRound / 12) % 5 === i
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-700 text-gray-400'
                      }`}
                  >
                    {op}
                  </div>
                ))}
              </div>

              <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-600">
                <h4 className="text-xs text-gray-400 mb-1">Evolving Hash Preview:</h4>
                <div className="font-mono text-xs text-yellow-400 break-all">{displayHash}</div>
              </div>
            </div>
          )}

          {/* Phase 5: Final Hash */}
          {detailedPhase === 5 && (
            <div className="flex flex-col items-center justify-center py-4 space-y-6">
              {isTampering ? (
                <>
                  <AlertTriangle className="text-red-500 animate-pulse" size={48} />
                  <h3 className="text-xl font-bold text-white">Hash Mismatch Detected!</h3>

                  <div className="w-full space-y-4">
                    {/* Original Hash */}
                    <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-600 opacity-75">
                      <h4 className="text-xs text-gray-400 mb-1 font-bold uppercase tracking-wider">Original Hash (Before Tamper)</h4>
                      <div className="font-mono text-xs text-gray-400 break-all">
                        {calculatingBlock.originalHash || 'Unknown'}
                      </div>
                    </div>

                    <div className="flex justify-center">
                      <span className="text-red-500 font-bold text-xl">≠</span>
                    </div>

                    {/* New Hash */}
                    <div className="bg-red-900/20 rounded-xl p-4 border-2 border-red-500 animate-glow-pulse">
                      <h4 className="text-xs text-red-400 mb-1 font-bold uppercase tracking-wider">New Hash (Tampered Data)</h4>
                      <div className="font-mono text-xs md:text-sm text-red-300 break-all font-bold">
                        {displayHash}
                      </div>
                    </div>
                  </div>

                  <p className="text-sm text-red-300 max-w-lg text-center bg-red-900/10 p-2 rounded">
                    Changing the data completely altered the hash signature! <br />
                    The chain link is now broken.
                  </p>
                </>
              ) : (
                <>
                  <CheckCircle className="text-green-400" size={48} />
                  <h3 className="text-xl font-bold text-white">Hash Generated Successfully!</h3>

                  <div className="w-full bg-gradient-to-r from-green-900/30 to-emerald-900/30 rounded-xl p-4 border-2 border-green-500 animate-glow-pulse">
                    <h4 className="text-xs text-green-400 mb-2 font-bold uppercase tracking-wider">SHA-256 Hash</h4>
                    <div className="font-mono text-sm md:text-base text-green-300 break-all leading-relaxed animate-hash-reveal">
                      {displayHash}
                    </div>
                  </div>
                </>
              )}

              <div className="grid grid-cols-3 gap-3 w-full text-center">
                <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-600">
                  <div className="text-2xl font-bold text-purple-400">256</div>
                  <div className="text-gray-500 text-xs">bits</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-600">
                  <div className="text-2xl font-bold text-purple-400">64</div>
                  <div className="text-gray-500 text-xs">hex chars</div>
                </div>
                <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-600">
                  <div className="text-2xl font-bold text-purple-400">{displayNonce}</div>
                  <div className="text-gray-500 text-xs">nonce</div>
                </div>
              </div>

              <div className="flex gap-3 w-full">
                <button
                  onClick={() => onComplete(displayHash)}
                  className={`flex-1 ${isTampering ? 'bg-red-600 hover:bg-red-700 shadow-red-900/20' : 'bg-green-600 hover:bg-green-700 shadow-green-900/20'} text-white py-3 rounded-lg font-bold shadow-lg transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2`}
                >
                  {isTampering ? <AlertTriangle size={18} /> : <Shield size={18} />}
                  {isTampering ? 'Apply Tamper' : 'Add Block to Chain'}
                </button>
                <button
                  onClick={onCancel}
                  className="px-6 bg-slate-700 hover:bg-red-600 text-white py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2"
                >
                  <Trash2 size={18} />
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Cancel button during animation */}
        {detailedPhase < 5 && (
          <div className="mt-4 text-center">
            <button
              onClick={onCancel}
              className="px-6 py-2 bg-slate-700 hover:bg-red-600 text-white rounded-lg font-medium transition-all text-sm"
            >
              Cancel Hash Calculation
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const BlockchainDemo = () => {
  const [blockchain] = useState(() => new Blockchain(2));
  const [blocks, setBlocks] = useState([blockchain.chain[0]]);
  const [newBlockData, setNewBlockData] = useState('');
  const [usePoW, setUsePoW] = useState(false);
  const [validity, setValidity] = useState(null);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [tamperData, setTamperData] = useState('');
  const [mining, setMining] = useState(false);
  const [showDetails, setShowDetails] = useState({});

  // Visualization State
  const [calculatingBlock, setCalculatingBlock] = useState(null);
  const [calcStep, setCalcStep] = useState(0);
  const [isTamperingOperation, setIsTamperingOperation] = useState(false);

  // Educational Mode State (true = slow step-by-step, false = fast direct calculation)
  const [educationalMode, setEducationalMode] = useState(true);

  // Multi-User System State
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [newUserName, setNewUserName] = useState('');
  const [showUserPanel, setShowUserPanel] = useState(false);

  // Permission System State
  const [pendingApproval, setPendingApproval] = useState(null);
  const [approvalVotes, setApprovalVotes] = useState([]);
  const [showApprovalAlert, setShowApprovalAlert] = useState(false);

  // Initialize with some default users
  useEffect(() => {
    const defaultUsers = [
      new User('user1', 'Alice', '#3b82f6'),
      new User('user2', 'Bob', '#10b981'),
      new User('user3', 'Charlie', '#f59e0b')
    ];
    defaultUsers.forEach(user => blockchain.addUser(user));
    setUsers(defaultUsers);
    setCurrentUser(defaultUsers[0]);
  }, [blockchain]);

  const startAddBlock = () => {
    if (!newBlockData.trim()) {
      alert('Please enter block data');
      return;
    }

    if (!currentUser) {
      alert('Please select a user first');
      return;
    }

    // Request permission from all users
    const approvalRequest = {
      user: currentUser,
      data: newBlockData,
      timestamp: new Date().toISOString()
    };

    setPendingApproval(approvalRequest);
    setApprovalVotes([]); // Start with NO votes (creator must also approve)
    setShowApprovalAlert(true);
  };

  const proceedWithBlockCreation = () => {
    const latestBlock = blockchain.getLatestBlock();
    const mockNextIndex = blocks.length;
    const mockTimestamp = new Date().toISOString();

    // Prepare data for visualization
    const draftBlock = {
      index: mockNextIndex,
      timestamp: mockTimestamp,
      data: newBlockData,
      previousHash: latestBlock.hash,
      usePoW: usePoW,
      nonce: 0, // Starting nonce
      userId: currentUser.id,
      userName: currentUser.name
    };

    setCalculatingBlock(draftBlock);
    setCalcStep(1); // Step 1: Inputs visibility

    // Step 2: Merge inputs & Binary Conversion (slower delay: 3s)
    setTimeout(() => {
      setCalcStep(2);

      // Step 3: Start Hashing/Mining phases (after another 3s)
      setTimeout(() => {
        setCalcStep(3);

        // Step 4: Complete/Ready for Approval 
        // We need to wait for all educational sub-phases (5 phases * 3s = 15s)
        const educationalDuration = 16000;
        const miningDuration = usePoW ? Math.max(educationalDuration, 20000) : educationalDuration;

        setTimeout(() => {
          setCalcStep(4);
        }, miningDuration);

      }, 3000);

    }, 3000);
  };

  const cancelCreation = () => {
    setCalculatingBlock(null);
    setCalcStep(0);
    setMining(false);
    setIsTamperingOperation(false);
  };

  const confirmAddBlock = (finalHash) => {
    if (!calculatingBlock) return;

    if (isTamperingOperation) {
      // Perform Tamper Operation
      blockchain.tamperBlock(selectedBlock, tamperData);
      setBlocks([...blockchain.chain]);
      setTamperData('');
      setSelectedBlock(null);
    } else {
      // Perform Add Block Operation with user information
      const newBlock = blockchain.addBlock(
        calculatingBlock.data,
        calculatingBlock.usePoW,
        calculatingBlock.userId,
        calculatingBlock.userName
      );

      setBlocks([...blockchain.chain]);
      setNewBlockData('');
      setShowApprovalAlert(false);
      setPendingApproval(null);
      setApprovalVotes([]);
    }

    setMining(false);
    setValidity(null);

    // Reset Visualization
    setCalculatingBlock(null);
    setCalcStep(0);
    setIsTamperingOperation(false);
  };


  // User Management Functions
  const addNewUser = () => {
    if (!newUserName.trim()) {
      alert('Please enter a user name');
      return;
    }

    const colors = ['#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];
    const newUser = new User(
      `user${users.length + 1}`,
      newUserName,
      colors[users.length % colors.length]
    );

    blockchain.addUser(newUser);
    setUsers([...blockchain.users]);
    setNewUserName('');
    alert(`User "${newUserName}" added successfully!`);
  };

  const switchUser = (userId) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
    }
  };

  // Approval System Functions
  const handleApproval = (userId, approve) => {
    // Creator cannot vote on their own request
    if (pendingApproval && userId === pendingApproval.user.id) {
      alert("You cannot approve your own request.");
      return;
    }

    if (approve && !approvalVotes.includes(userId)) {
      const newVotes = [...approvalVotes, userId];
      setApprovalVotes(newVotes);

      // Check if majority reached (At least 50% of TOTAL users)
      const requiredApprovals = Math.max(1, Math.ceil(users.length / 2));

      if (newVotes.length >= requiredApprovals) {
        setShowApprovalAlert(false);
        proceedWithBlockCreation();
      }
    } else if (!approve) {
      // If someone rejects, cancel the request
      setShowApprovalAlert(false);
      setPendingApproval(null);
      setApprovalVotes([]);
      alert(`Request rejected by ${users.find(u => u.id === userId)?.name}`);
    }
  };

  const addBlock = startAddBlock;

  const verifyChain = () => {
    const result = blockchain.isChainValid();
    setValidity(result);
  };

  const tamperBlock = () => {
    if (selectedBlock === null) {
      alert('Please select a block to tamper');
      return;
    }
    if (!tamperData.trim()) {
      alert('Please enter tampered data');
      return;
    }

    // Prepare for visualization
    setIsTamperingOperation(true);

    const targetBlock = blocks[selectedBlock];
    const tamperedBlockDraft = {
      index: targetBlock.index,
      timestamp: targetBlock.timestamp,
      data: tamperData,
      previousHash: targetBlock.previousHash,
      usePoW: false, // Usually tampering doesn't redo PoW initially, or it invalidates it
      nonce: targetBlock.nonce,
      originalHash: targetBlock.hash, // Store original hash for comparison
    };

    setCalculatingBlock(tamperedBlockDraft);
    setCalcStep(1); // Step 1: Inputs

    // Start Simulation (same timing as add block)
    // Step 2: Merge & Binary
    setTimeout(() => {
      setCalcStep(2);

      // Step 3: Hashing
      setTimeout(() => {
        setCalcStep(3);

        // Step 4: Complete
        // Educational mode is slower
        const duration = educationalMode ? 16000 : 2000;

        setTimeout(() => {
          setCalcStep(4);
        }, duration);
      }, educationalMode ? 3000 : 1000);
    }, educationalMode ? 3000 : 1000);
  };

  const resetBlockchain = () => {
    blockchain.chain = [blockchain.createGenesisBlock()];
    setBlocks([blockchain.chain[0]]);
    setValidity(null);
    setSelectedBlock(null);
  };

  const exportBlockchain = () => {
    const data = blockchain.exportChain();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'blockchain.json';
    a.click();
  };

  const toggleDetails = (index) => {
    setShowDetails(prev => ({ ...prev, [index]: !prev[index] }));
  };

  return (
    <div className={`min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6 transition-all duration-300 ${showApprovalAlert ? 'pl-[26rem]' : ''}`}>
      <div className="max-w-6xl mx-auto">

        {/* Visualization Overlay */}
        {calculatingBlock && (
          <HashVisualization
            calculatingBlock={calculatingBlock}
            step={calcStep}
            difficulty={blockchain.difficulty}
            onComplete={confirmAddBlock}
            onCancel={cancelCreation}
            educationalMode={educationalMode}
            isTampering={isTamperingOperation}
          />
        )}

        {/* Approval Alert Panel - Left Side */}
        {showApprovalAlert && pendingApproval && (
          <div className="fixed left-0 top-0 bottom-0 z-40 w-96 bg-slate-800 border-r-4 border-yellow-500 shadow-[0_0_50px_rgba(234,179,8,0.5)] animate-slide-in-left overflow-y-auto">
            <div className="p-6">
              {/* Header with Bell Icon */}
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-yellow-500/30">
                <div className="flex items-center gap-3">
                  <Bell className="text-yellow-500 animate-bounce" size={32} />
                  <div>
                    <h3 className="text-xl font-bold text-white">Permission Request</h3>
                    <p className="text-yellow-400 text-xs mt-1">⚠️ Action Required</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowApprovalAlert(false)}
                  className="p-2 bg-slate-700 hover:bg-slate-600 rounded-full text-gray-400 hover:text-white transition-colors"
                  title="Hide Panel (Vote later)"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Request Details */}
              <div className="bg-slate-900 rounded-lg p-4 mb-4">
                <p className="text-gray-400 text-sm mb-2">Requester:</p>
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold"
                    style={{ backgroundColor: pendingApproval.user.color }}
                  >
                    {pendingApproval.user.name[0]}
                  </div>
                  <span className="font-bold text-lg" style={{ color: pendingApproval.user.color }}>
                    {pendingApproval.user.name}
                  </span>
                </div>

                <p className="text-gray-400 text-sm mb-2">Block Data:</p>
                {currentUser?.id === pendingApproval.user.id ? (
                  // Show actual data to creator
                  <div className="bg-slate-700 rounded p-3">
                    <p className="text-white font-mono text-sm break-all">{pendingApproval.data}</p>
                  </div>
                ) : (
                  // Hide data from other users - show encrypted/hashed version
                  <div className="bg-slate-700 rounded p-3 border border-yellow-500/30">
                    <div className="flex items-center gap-2 mb-2">
                      <Lock className="text-yellow-500" size={16} />
                      <p className="text-yellow-400 text-xs font-bold">ENCRYPTED - Pending Approval</p>
                    </div>
                    <p className="text-gray-500 font-mono text-xs break-all">
                      {Array(pendingApproval.data.length).fill('•').join('')}
                    </p>
                    <p className="text-gray-500 text-xs mt-2 italic">
                      Data will be revealed after approval
                    </p>
                  </div>
                )}

                <p className="text-gray-500 text-xs mt-3">
                  <Clock className="inline mr-1" size={12} />
                  {new Date(pendingApproval.timestamp).toLocaleTimeString()}
                </p>
              </div>

              {/* Approval Progress */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-gray-400 text-sm font-medium">Approval Progress</p>
                  <p className="text-yellow-400 font-bold">
                    {approvalVotes.length} / {Math.max(1, Math.ceil(users.length / 2))}
                  </p>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-700 rounded-full h-2 mb-3">
                  <div
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${(approvalVotes.length / Math.max(1, Math.ceil(users.length / 2))) * 100}%` }}
                  />
                </div>

                {/* User Vote Status */}
                <div className="space-y-2">
                  {users.map(user => (
                    <div
                      key={user.id}
                      className={`flex items-center justify-between p-2 rounded-lg ${approvalVotes.includes(user.id)
                        ? 'bg-green-900/30 border border-green-500/50'
                        : 'bg-slate-700/50 border border-slate-600'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs"
                          style={{ backgroundColor: user.color }}
                        >
                          {user.name[0]}
                        </div>
                        <span className="text-white text-sm font-medium">{user.name}</span>
                      </div>
                      {approvalVotes.includes(user.id) ? (
                        <CheckCircle className="text-green-400" size={18} />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-500" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Current User Info */}
              <div className="bg-blue-900/20 border border-blue-500/30 rounded-lg p-3 mb-4">
                <p className="text-blue-400 text-xs mb-1">You are voting as:</p>
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: currentUser?.color }}
                  >
                    {currentUser?.name[0]}
                  </div>
                  <span className="text-white font-bold">{currentUser?.name}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3">
                {currentUser?.id === pendingApproval.user.id ? (
                  <div className="bg-yellow-500/10 border border-yellow-500/50 rounded-lg p-4 text-center">
                    <p className="text-yellow-400 font-bold mb-1">Waiting for Approval</p>
                    <p className="text-gray-400 text-xs">
                      You cannot approve your own request.
                      Wait for other users to vote.
                    </p>
                  </div>
                ) : (
                  <>
                    <button
                      onClick={() => handleApproval(currentUser.id, true)}
                      disabled={approvalVotes.includes(currentUser.id)}
                      className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all transform hover:scale-105 disabled:hover:scale-100"
                    >
                      <CheckCircle size={20} />
                      {approvalVotes.includes(currentUser.id) ? 'Already Approved' : 'Approve Block'}
                    </button>
                    <button
                      onClick={() => handleApproval(currentUser.id, false)}
                      className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all transform hover:scale-105"
                    >
                      <AlertTriangle size={20} />
                      Reject Request
                    </button>
                  </>
                )}
              </div>

              {/* Help Text */}
              <div className="mt-4 p-3 bg-slate-900/50 rounded-lg border border-slate-700">
                <p className="text-gray-400 text-xs">
                  💡 <strong>Tip:</strong> The creator cannot approve their own request.
                  Switch users to vote!
                  The block will be added once {Math.max(1, Math.ceil(users.length / 2))} users approve.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Minimized Approval Alert - Click to Reopen */}
        {!showApprovalAlert && pendingApproval && (
          <button
            onClick={() => setShowApprovalAlert(true)}
            className="fixed left-4 bottom-4 z-40 bg-slate-800 border-2 border-yellow-500 text-white p-4 rounded-lg shadow-lg flex items-center gap-3 hover:bg-slate-700 transition-all animate-bounce"
          >
            <Bell className="text-yellow-500" size={24} />
            <div className="text-left">
              <p className="font-bold text-sm">Permission Request Pending</p>
              <p className="text-xs text-yellow-400">Click to View & Vote</p>
            </div>
          </button>
        )}

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center justify-center gap-3">
            <Shield className="text-purple-400" size={40} />
            Multi-User Blockchain Demo
          </h1>
          <p className="text-gray-300">Interactive demonstration with user permissions and step-by-step hash calculation</p>
        </div>

        {/* User Management Panel */}
        <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-lg p-6 mb-6 border border-blue-500/30">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-white flex items-center gap-2">
              <Users className="text-blue-400" size={24} />
              User Management
            </h2>
            <button
              onClick={() => setShowUserPanel(!showUserPanel)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-sm"
            >
              {showUserPanel ? 'Hide' : 'Show'} Users
            </button>
          </div>

          {/* Current User Display */}
          <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
            <p className="text-gray-400 text-sm mb-2">Current User:</p>
            {currentUser ? (
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-xl"
                  style={{ backgroundColor: currentUser.color }}
                >
                  {currentUser.name[0]}
                </div>
                <div>
                  <p className="text-white font-bold text-lg">{currentUser.name}</p>
                  <p className="text-gray-400 text-sm">Blocks Created: {currentUser.blocksCreated}</p>
                </div>
              </div>
            ) : (
              <p className="text-gray-500">No user selected</p>
            )}
          </div>

          {showUserPanel && (
            <>
              {/* User List */}
              <div className="bg-slate-800/50 rounded-lg p-4 mb-4">
                <p className="text-gray-400 text-sm mb-3">Switch User:</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {users.map(user => (
                    <button
                      key={user.id}
                      onClick={() => switchUser(user.id)}
                      className={`p-3 rounded-lg border-2 transition-all ${currentUser?.id === user.id
                        ? 'border-white bg-slate-700'
                        : 'border-slate-600 bg-slate-800 hover:border-slate-500'
                        }`}
                    >
                      <div className="flex items-center gap-2">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                          style={{ backgroundColor: user.color }}
                        >
                          {user.name[0]}
                        </div>
                        <div className="text-left">
                          <p className="text-white font-medium text-sm">{user.name}</p>
                          <p className="text-gray-400 text-xs">{user.blocksCreated} blocks</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Add New User */}
              <div className="bg-slate-800/50 rounded-lg p-4">
                <p className="text-gray-400 text-sm mb-3">Add New User:</p>
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="Enter user name"
                    className="flex-1 px-4 py-2 bg-slate-700 text-white rounded border border-slate-600 focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    onClick={addNewUser}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium flex items-center gap-2"
                  >
                    <UserPlus size={20} />
                    Add User
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Control Panel */}
        <div className="bg-slate-800 rounded-lg p-6 mb-6 border border-purple-500/30">
          <h2 className="text-xl font-semibold text-white mb-4">Control Panel</h2>

          {/* Add Block */}
          <div className="mb-4">
            <label className="block text-gray-300 mb-2 font-medium">Add New Block</label>
            <div className="flex gap-3">
              <input
                type="text"
                value={newBlockData}
                onChange={(e) => setNewBlockData(e.target.value)}
                placeholder="Enter block data (e.g., 'Transaction: Alice pays Bob $50')"
                className="flex-1 px-4 py-2 bg-slate-700 text-white rounded border border-slate-600 focus:border-purple-500 focus:outline-none"
                disabled={!!calculatingBlock}
              />
              <button
                onClick={addBlock}
                disabled={!!calculatingBlock}
                className="px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {!!calculatingBlock ? <Zap className="animate-pulse" size={20} /> : <Plus size={20} />}
                {!!calculatingBlock ? 'Processing...' : 'Add Block'}
              </button>
            </div>
            <div className="mt-2 flex items-center gap-6">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pow"
                  checked={usePoW}
                  onChange={(e) => setUsePoW(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-purple-600 focus:ring-purple-500"
                />
                <label htmlFor="pow" className="text-gray-300 text-sm cursor-pointer select-none">
                  Enable Proof-of-Work (difficulty: {blockchain.difficulty})
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="edu-mode"
                  checked={educationalMode}
                  onChange={(e) => setEducationalMode(e.target.checked)}
                  className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-green-600 focus:ring-green-500"
                />
                <label htmlFor="edu-mode" className="text-gray-300 text-sm cursor-pointer select-none flex items-center gap-2">
                  <span className="text-green-400">🎓</span> Step-by-Step Educational Mode
                </label>
              </div>
            </div>
          </div>

          {/* Tamper Block */}
          <div className="mb-4 border-t border-slate-700 pt-4">
            <label className="block text-gray-300 mb-2 font-medium">Tamper with Block (for demonstration)</label>
            <div className="flex gap-3">
              <select
                value={selectedBlock === null ? '' : selectedBlock}
                onChange={(e) => setSelectedBlock(e.target.value === '' ? null : parseInt(e.target.value))}
                className="px-4 py-2 bg-slate-700 text-white rounded border border-slate-600 focus:border-red-500 focus:outline-none"
              >
                <option value="">Select block...</option>
                {blocks.map((block, idx) => (
                  <option key={idx} value={idx}>Block #{idx}</option>
                ))}
              </select>
              <input
                type="text"
                value={tamperData}
                onChange={(e) => setTamperData(e.target.value)}
                placeholder="Enter tampered data"
                className="flex-1 px-4 py-2 bg-slate-700 text-white rounded border border-slate-600 focus:border-red-500 focus:outline-none"
              />
              <button
                onClick={tamperBlock}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded font-medium flex items-center gap-2"
              >
                <AlertTriangle size={20} />
                Tamper
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 border-t border-slate-700 pt-4 flex-wrap">
            <button
              onClick={verifyChain}
              className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded font-medium flex items-center gap-2"
            >
              <Shield size={20} />
              Verify Integrity
            </button>
            <button
              onClick={resetBlockchain}
              className="px-6 py-2 bg-slate-600 hover:bg-slate-700 text-white rounded font-medium flex items-center gap-2"
            >
              <Trash2 size={20} />
              Reset Chain
            </button>
            <button
              onClick={exportBlockchain}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium flex items-center gap-2"
            >
              <Download size={20} />
              Export JSON
            </button>
          </div>
        </div>

        {/* Validity Status */}
        {validity && (
          <div className={`mb-6 p-4 rounded-lg border ${validity.valid
            ? 'bg-green-900/30 border-green-500 text-green-300'
            : 'bg-red-900/30 border-red-500 text-red-300'
            }`}>
            <div className="flex items-center gap-3">
              {validity.valid ? <CheckCircle size={24} /> : <AlertTriangle size={24} />}
              <div>
                <p className="font-semibold text-lg">
                  {validity.valid ? '✓ Blockchain is Valid' : '✗ Blockchain is Invalid'}
                </p>
                {!validity.valid && (
                  <div className="mt-2 text-sm bg-black/20 p-3 rounded border border-red-500/20 w-full">
                    <p className="font-bold mb-2">
                      Error at Block #{validity.errorAt}: {validity.reason}
                    </p>

                    {validity.block && validity.block.originalData !== undefined && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                        <div className="bg-red-950/40 p-2 rounded border border-red-500/20">
                          <div className="text-[10px] uppercase font-bold opacity-75 mb-1 text-red-200">Previous Content</div>
                          <div className="font-mono text-xs break-all line-through opacity-70 text-red-300">
                            {String(validity.block.originalData)}
                          </div>
                        </div>
                        <div className="bg-red-900/40 p-2 rounded border border-red-500 animate-pulse">
                          <div className="text-[10px] uppercase font-bold opacity-75 mb-1 text-white">Tampered Content</div>
                          <div className="font-mono text-xs break-all font-bold text-white">
                            {String(validity.block.data)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Blockchain Visualization */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white mb-4">Blockchain ({blocks.length} blocks)</h2>

          {blocks.map((block, index) => (
            <div key={index} className="relative">
              {/* Block */}
              <div className={`bg-slate-800 rounded-lg p-6 border-2 ${index === 0
                ? 'border-yellow-500'
                : validity && !validity.valid && validity.errorAt === index
                  ? 'border-red-500'
                  : 'border-purple-500/50'
                }`}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      Block #{block.index}
                      {index === 0 && <span className="text-xs bg-yellow-600 px-2 py-1 rounded">GENESIS</span>}
                    </h3>
                    <p className="text-gray-400 text-sm">{block.timestamp}</p>
                    {block.userName && (
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-gray-500 text-xs">Created by:</span>
                        <span className="text-white font-semibold text-sm px-2 py-1 rounded" style={{ backgroundColor: users.find(u => u.id === block.userId)?.color || '#6b7280' }}>
                          {block.userName}
                        </span>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => toggleDetails(index)}
                    className="text-purple-400 hover:text-purple-300 flex items-center gap-1"
                  >
                    <Eye size={18} />
                    {showDetails[index] ? 'Hide' : 'Show'} Details
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-gray-400 text-sm font-medium">Data:</p>
                    <p className="text-white bg-slate-700 p-3 rounded mt-1 font-mono text-sm break-all">
                      {typeof block.data === 'object' ? JSON.stringify(block.data) : block.data}
                    </p>
                  </div>

                  {showDetails[index] && (
                    <>
                      <div>
                        <p className="text-gray-400 text-sm font-medium">Hash (SHA-256):</p>
                        <p className="text-green-400 bg-slate-700 p-3 rounded mt-1 font-mono text-xs break-all">
                          {block.hash}
                        </p>
                      </div>

                      <div>
                        <p className="text-gray-400 text-sm font-medium">Previous Hash:</p>
                        <p className="text-blue-400 bg-slate-700 p-3 rounded mt-1 font-mono text-xs break-all">
                          {block.previousHash}
                        </p>
                      </div>

                      {block.nonce > 0 && (
                        <div>
                          <p className="text-gray-400 text-sm font-medium">Nonce (Proof-of-Work):</p>
                          <p className="text-purple-400 bg-slate-700 p-3 rounded mt-1 font-mono text-sm">
                            {block.nonce}
                          </p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Chain Link Arrow */}
              {index < blocks.length - 1 && (
                <div className="flex justify-center my-2">
                  <div className="text-purple-400">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 5v14M19 12l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Info Panel */}
        <div className="mt-8 bg-slate-800/50 rounded-lg p-6 border border-slate-700">
          <h3 className="text-lg font-semibold text-white mb-3">How It Works</h3>
          <ul className="space-y-2 text-gray-300 text-sm">
            <li>• Each block contains data, timestamp, and cryptographic hash (SHA-256)</li>
            <li>• Each block references the previous block's hash, creating an immutable chain</li>
            <li>• Tampering with any block breaks the chain (previous hash won't match)</li>
            <li>• Proof-of-Work adds computational difficulty to create new blocks</li>
            <li>• Green = Valid chain, Red = Tampered/Invalid chain</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BlockchainDemo;