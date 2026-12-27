import { requireOptionalNativeModule } from 'expo-modules-core';

export interface NativeOcrLine {
  text: string;
  confidence: number;
  elements: { text: string; confidence: number }[];
  frame?: { left: number; top: number; width: number; height: number } | null;
}

export interface NativeOcrResult {
  fullText: string;
  overallConfidence: number;
  processingMs: number;
  blocks: { text: string; lines: NativeOcrLine[] }[];
}

interface TigomaraOcrNativeModule {
  recognizeText(imageUri: string): Promise<NativeOcrResult>;
}

const nativeMod = requireOptionalNativeModule<TigomaraOcrNativeModule>('TigomaraOcr');

export function isNativeOcrAvailable(): boolean {
  return Boolean(nativeMod && typeof nativeMod.recognizeText === 'function');
}

export async function recognizeReceiptImage(imageUri: string): Promise<NativeOcrResult> {
  if (!nativeMod || typeof nativeMod.recognizeText !== 'function') {
    throw new Error(
      'On-device Google ML Kit OCR requires the Tigomara Android native build (not Expo Go or browser preview).'
    );
  }
  return nativeMod.recognizeText(imageUri);
}
