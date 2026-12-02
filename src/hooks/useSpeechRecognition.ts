import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getSpeechRecognitionConstructor,
  type SpeechRecognitionInstance,
} from '../utils/speech';

export interface SpeechRecognitionResultState {
  transcript: string;
  alternatives: string[];
}

export function useSpeechRecognition(
  onRecognized?: (res: SpeechRecognitionResultState) => void
) {
  const isSupported = Boolean(getSpeechRecognitionConstructor());
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onRecognizedRef = useRef(onRecognized);

  useEffect(() => {
    onRecognizedRef.current = onRecognized;
  }, [onRecognized]);

  const [isListening, setIsListening] = useState(false);
  const [result, setResult] = useState<SpeechRecognitionResultState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors if already inactive
    }
    setIsListening(false);
  }, []);

  const clearResult = useCallback(() => {
    setResult(null);
    setErrorMessage(null);
  }, []);

  const startListening = useCallback(() => {
    const Constructor = getSpeechRecognitionConstructor();
    if (!Constructor) {
      setErrorMessage(
        'Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Vui lòng mở ứng dụng bằng Google Chrome hoặc Microsoft Edge.'
      );
      return;
    }

    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore abort errors
    }

    setResult(null);
    setErrorMessage(null);

    try {
      const recognition = new Constructor();
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 4;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        const firstResult = event.results[0];
        if (!firstResult || firstResult.length === 0) return;

        const alternatives: string[] = [];
        for (let i = 0; i < firstResult.length; i++) {
          const text = firstResult[i]?.transcript?.trim();
          if (text) alternatives.push(text);
        }

        if (alternatives.length > 0) {
          const parsed = {
            transcript: alternatives[0],
            alternatives,
          };
          setResult(parsed);
          onRecognizedRef.current?.(parsed);
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setErrorMessage(
            'Bạn chưa cấp quyền Micro. Hãy bấm vào biểu tượng ổ khoá trên thanh địa chỉ trình duyệt để cho phép sử dụng Micro.'
          );
        } else if (event.error === 'no-speech') {
          setErrorMessage('Chưa nghe thấy giọng nói. Hãy bấm Micro và đọc to, rõ ràng hơn nhé!');
        } else if (event.error === 'network') {
          setErrorMessage(
            'Không thể kết nối dịch vụ nhận diện giọng nói. Hãy kiểm tra kết nối mạng và mở bằng Chrome hoặc Edge.'
          );
        } else if (event.error !== 'aborted') {
          setErrorMessage('Không nhận diện được âm thanh. Vui lòng thử bấm Micro lại nhé.');
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setErrorMessage(
        'Không thể khởi động Micro. Hãy thử tải lại trang hoặc mở bằng Google Chrome / Microsoft Edge.'
      );
    }
  }, []);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    result,
    errorMessage,
    startListening,
    stopListening,
    clearResult,
  };
}
