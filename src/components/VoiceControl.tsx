'use client';

import React, { useState, useEffect } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { voiceInteraction } from '@/lib/voiceInteraction';
import { VoiceCommand } from '@/lib/types';

interface VoiceControlProps {
  onCommand?: (command: VoiceCommand) => void;
  isEnabled?: boolean;
}

export default function VoiceControl({ onCommand, isEnabled = true }: VoiceControlProps) {
  const [isListening, setIsListening] = useState(false);
  const [lastCommand, setLastCommand] = useState<string>('');
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    setIsSupported(voiceInteraction.isSupported());

    if (!isSupported) {
      console.warn('Voice control not supported in this browser');
    }

    // Set up command callback
    voiceInteraction.onCommand(command => {
      setLastCommand(`${command.command}: ${command.text}`);
      onCommand?.(command);
    });

    return () => {
      voiceInteraction.dispose();
    };
  }, [onCommand]);

  const toggleListening = () => {
    if (!isSupported || !isEnabled) return;

    if (isListening) {
      voiceInteraction.stopListening();
      setIsListening(false);
    } else {
      voiceInteraction.startListening();
      setIsListening(true);
    }
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-100 border border-yellow-400 text-yellow-800 px-4 py-3 rounded">
        <p className="text-sm">Voice control is not supported in your browser</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <button
        onClick={toggleListening}
        disabled={!isEnabled}
        className={`w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-medium transition-colors ${
          isListening
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-blue-500 hover:bg-blue-600 text-white disabled:bg-gray-400'
        }`}
      >
        {isListening ? (
          <>
            <MicOff size={20} />
            <span>Stop Listening</span>
          </>
        ) : (
          <>
            <Mic size={20} />
            <span>Start Voice Control</span>
          </>
        )}
      </button>

      {isListening && (
        <div className="flex items-center justify-center gap-1 py-2">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-sm text-gray-600">Listening...</span>
        </div>
      )}

      {lastCommand && (
        <div className="bg-gray-100 p-3 rounded text-sm">
          <p className="text-gray-600 font-medium">Last Command:</p>
          <p className="text-gray-800">{lastCommand}</p>
        </div>
      )}

      {/* Voice command hints */}
      <div className="bg-blue-50 border border-blue-200 rounded p-3">
        <p className="text-xs font-semibold text-blue-900 mb-2">Voice Commands:</p>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>• "Rotate" + "45 degrees" - Rotate object</li>
          <li>• "Scale" + "1.5" - Resize object</li>
          <li>• "Info" or "Tell me" - Get information</li>
          <li>• "Screenshot" - Capture image</li>
          <li>• "Remove" - Delete object</li>
          <li>• "Reset" - Clear all objects</li>
        </ul>
      </div>
    </div>
  );
}
