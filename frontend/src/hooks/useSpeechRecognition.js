import { useState, useEffect, useCallback, useRef } from 'react';

export const useSpeechRecognition = () => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [isSupported, setIsSupported] = useState(true);
    const recognitionRef = useRef(null);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            const recognizer = new SpeechRecognition();
            recognizer.continuous = false; // We want one query at a time
            recognizer.interimResults = true;
            recognizer.lang = 'en-US'; // Default

            recognizer.onstart = () => setIsListening(true);

            recognizer.onend = () => {
                setIsListening(false);
            };

            recognizer.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setIsListening(false);
            };

            recognizer.onresult = (event) => {
                const currentEx = event.results[event.resultIndex];
                const currentTranscript = currentEx[0].transcript;
                setTranscript(currentTranscript);

                // If final result, we can optionally trigger a callback here if needed
            };

            recognitionRef.current = recognizer;
        } else {
            setIsSupported(false);
        }
    }, []);

    const startListening = useCallback((lang = 'en-US') => {
        if (recognitionRef.current && !isListening) {
            try {
                recognitionRef.current.lang = lang;
                recognitionRef.current.start();
                setTranscript('');
            } catch (e) {
                console.error("Start error:", e);
            }
        }
    }, [isListening]);

    const stopListening = useCallback(() => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
        }
    }, [isListening]);

    return {
        isListening,
        transcript,
        startListening,
        stopListening,
        isSupported,
        recognition: recognitionRef.current
    };
};
