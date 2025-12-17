// Voice interaction module for speech-to-text and text-to-speech

import { VoiceCommand, NarrationData } from '@/lib/types';

export class VoiceInteraction {
  private recognition: any = null;
  private synthesis: SpeechSynthesis | null = null;
  private isListening: boolean = false;
  private onCommandCallback: ((command: VoiceCommand) => void) | null = null;

  constructor() {
    // Only initialize on client side
    if (typeof window === 'undefined') {
      return;
    }

    // Initialize Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.setupRecognition();
    }

    this.synthesis = (window as any).speechSynthesis;
  }

  /**
   * Setup speech recognition
   */
  private setupRecognition(): void {
    if (!this.recognition) return;

    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.language = 'en-US';

    this.recognition.onstart = () => {
      this.isListening = true;
      console.log('Speech recognition started');
    };

    this.recognition.onend = () => {
      this.isListening = false;
      console.log('Speech recognition ended');
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        this.processVoiceCommand(finalTranscript.trim());
      }
    };

    this.recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
    };
  }

  /**
   * Start listening for voice commands
   */
  startListening(): void {
    if (!this.recognition) {
      console.warn('Speech Recognition API not available');
      return;
    }

    if (!this.isListening) {
      this.recognition.start();
    }
  }

  /**
   * Stop listening
   */
  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  /**
   * Process voice command and extract intent
   */
  private processVoiceCommand(text: string): void {
    const lowerText = text.toLowerCase();

    let command: VoiceCommand['command'] = 'info';
    let parameters: Record<string, any> = {};

    if (lowerText.includes('rotate')) {
      command = 'rotate';
      const angleMatch = text.match(/(\d+)\s*degrees?/);
      parameters.angle = angleMatch ? parseInt(angleMatch[1]) : 45;
    } else if (lowerText.includes('scale') || lowerText.includes('resize')) {
      command = 'scale';
      const scaleMatch = text.match(/(\d+(?:\.\d+)?)/);
      parameters.scale = scaleMatch ? parseFloat(scaleMatch[1]) : 1.5;
    } else if (lowerText.includes('info') || lowerText.includes('tell me')) {
      command = 'info';
    } else if (lowerText.includes('screenshot') || lowerText.includes('capture')) {
      command = 'screenshot';
    } else if (lowerText.includes('remove') || lowerText.includes('delete')) {
      command = 'remove';
    } else if (lowerText.includes('reset') || lowerText.includes('clear')) {
      command = 'reset';
    }

    const voiceCommand: VoiceCommand = {
      text,
      confidence: 0.85,
      command,
      parameters,
    };

    if (this.onCommandCallback) {
      this.onCommandCallback(voiceCommand);
    }
  }

  /**
   * Set callback for voice commands
   */
  onCommand(callback: (command: VoiceCommand) => void): void {
    this.onCommandCallback = callback;
  }

  /**
   * Speak text using text-to-speech
   */
  async speak(text: string, options: Partial<SpeechSynthesisUtterance> = {}): Promise<void> {
    if (!this.synthesis) {
      console.warn('Speech Synthesis API not available');
      return;
    }

    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);

      // Apply options
      utterance.rate = options.rate || 1;
      utterance.pitch = options.pitch || 1;
      utterance.volume = options.volume || 1;
      utterance.lang = options.lang || 'en-US';

      utterance.onend = () => resolve();
      utterance.onerror = () => reject(new Error('Speech synthesis failed'));

      this.synthesis!.speak(utterance);
    });
  }

  /**
   * Narrate object information
   */
  async narrateObject(
    objectName: string,
    description: string,
    funFacts?: string[]
  ): Promise<NarrationData> {
    let narrationText = `This is a ${objectName}. ${description}`;

    if (funFacts && funFacts.length > 0) {
      narrationText += ` Did you know? ${funFacts[0]}`;
    }

    const startTime = Date.now();
    await this.speak(narrationText);
    const duration = Date.now() - startTime;

    return {
      text: narrationText,
      duration: duration / 1000,
      language: 'en-US',
    };
  }

  /**
   * Check if speech recognition is available
   */
  isSupported(): boolean {
    return this.recognition !== null;
  }

  /**
   * Check if currently listening
   */
  isCurrentlyListening(): boolean {
    return this.isListening;
  }

  /**
   * Cancel current speech synthesis
   */
  cancelSpeech(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
    }
  }

  /**
   * Cleanup
   */
  dispose(): void {
    this.stopListening();
    this.cancelSpeech();
  }
}

// Export singleton instance
export const voiceInteraction = new VoiceInteraction();
