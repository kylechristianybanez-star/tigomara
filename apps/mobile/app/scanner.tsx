import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import {
  brandColors,
  buildReceiptFingerprint,
  formatCurrencyPHP,
  formatDateLocalized,
  getLocalDateIso,
  parsePhilippineReceipt,
  translateCategoryName,
  validateReceiptFileBytes,
  validateReceiptReconciliation,
  type ParsedReceiptItem,
  type ReceiptExpenseMode,
} from '@tigomara/shared';
import { isNativeOcrAvailable, recognizeReceiptImage } from '../modules/tigomara-ocr';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

export default function ScannerScreen() {
  const { lang, t, userId, wallets, categories, receipts, isOnline, refresh } = useMobile();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [merchant, setMerchant] = useState('');
  const [receiptNo, setReceiptNo] = useState('');
  const [rDate, setRDate] = useState(getLocalDateIso());
  const [tax, setTax] = useState('0');
  const [total, setTotal] = useState('');
  const [payMethod, setPayMethod] = useState('');
  const [rawText, setRawText] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [items, setItems] = useState<ParsedReceiptItem[]>([]);
  const [mode, setMode] = useState<ReceiptExpenseMode>('total');
  const [walletId, setWalletId] = useState('');
  const [catId, setCatId] = useState('');
  const [showRaw, setShowRaw] = useState(false);

  const activeWallets = wallets.filter((w) => !w.is_archived);
  const expenseCats = categories.filter((c) => c.kind === 'expense' && !c.is_archived);
  const fingerprint = buildReceiptFingerprint(merchant || null, rDate || null, Number(total) || null, receiptNo || null);
  const isDuplicate = Boolean(total && receipts.some((r) => r.fingerprint && r.fingerprint === fingerprint));

  async function processUri(uri: string) {
    setImageUri(uri);
    setScanning(true);
    setWarnings([]);
    try {
      if (!isNativeOcrAvailable()) {
        Alert.alert('Native OCR Module Required', 'Install the signed Tigomara Android APK to use offline on-device Google ML Kit OCR.');
        return;
      }
      const ocr = await recognizeReceiptImage(uri);
      const flatLines = ocr.blocks.flatMap((b) =>
        b.lines.map((l) => ({ text: l.text, confidence: l.confidence }))
      );
      const parsed = parsePhilippineReceipt(flatLines, ocr.fullText);
      setMerchant(parsed.merchant_name ?? '');
      setReceiptNo(parsed.receipt_number ?? '');
      setRDate(parsed.receipt_date ?? getLocalDateIso());
      setTax(String(parsed.tax));
      setTotal(parsed.total_amount !== null ? String(parsed.total_amount) : '');
      setPayMethod(parsed.payment_method ?? '');
      setItems(parsed.items);
      setConfidence(parsed.overall_confidence);
      setWarnings(parsed.warnings);
      setRawText(parsed.raw_text);
    } catch (e) {
      Alert.alert('OCR Error', e instanceof Error ? e.message : t('err_generic'));
    } finally {
      setScanning(false);
    }
  }

  async function captureCamera() {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Camera permission required to scan receipts.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.9, allowsEditing: false });
    if (!res.canceled && res.assets[0]?.uri) {
      await processUri(res.assets[0].uri);
    }
  }

  async function pickGallery() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.9,
      allowsEditing: false,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      await processUri(res.assets[0].uri);
    }
  }

  async function rotate90() {
    if (!imageUri) return;
    const manipulated = await ImageManipulator.manipulateAsync(
      imageUri,
      [{ rotate: 90 }],
      { compress: 0.9, format: ImageManipulator.SaveFormat.JPEG }
    );
    await processUri(manipulated.uri);
  }

  async function confirmSave() {
    if (!userId) return;
    const wId = walletId || activeWallets[0]?.id;
    if (!wId) {
      Alert.alert(t('err_wallet_required'));
      return;
    }
    const totalNum = Number(total);
    const chk = validateReceiptReconciliation({
      mode,
      totalAmount: totalNum,
      items: items.map((i) => ({ line_total: i.line_total })),
      tax: Number(tax) || 0,
    });
    if (!chk.ok) {
      Alert.alert(t(chk.errorCode ?? 'err_receipt_reconcile_mismatch'));
      return;
    }

    setSaving(true);
    try {
      let storagePath: string | null = null;
      let fileMime: 'image/jpeg' | 'image/png' | 'image/webp' | null = null;
      let fileSizeBytes: number | null = null;

      let uploadWarning: string | null = null;

      // Resize large camera photos, validate magic bytes, and upload ArrayBuffer to private folder
      if (imageUri && isOnline) {
        try {
          const resized = await ImageManipulator.manipulateAsync(
            imageUri,
            [{ resize: { width: 1600 } }],
            { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG }
          );
          const fileObj = new File(resized.uri);
          const bytes = await fileObj.bytes();
          const byteCheck = validateReceiptFileBytes(bytes);
          if (!byteCheck.ok || !byteCheck.detectedMime) {
            Alert.alert(t(byteCheck.errorCode ?? 'err_receipt_invalid_format'));
            return;
          }
          const ext = byteCheck.detectedMime === 'image/png' ? 'png' : byteCheck.detectedMime === 'image/webp' ? 'webp' : 'jpg';
          const uploadPath = `${userId}/${Date.now()}.${ext}`;
          const arrayBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
          const { error: upErr } = await supabase.storage
            .from('receipts')
            .upload(uploadPath, arrayBuffer, { contentType: byteCheck.detectedMime, upsert: false });
          if (!upErr) {
            storagePath = uploadPath;
            fileMime = byteCheck.detectedMime;
            fileSizeBytes = bytes.length;
          } else {
            uploadWarning = upErr.message;
          }
        } catch (upCatch) {
          uploadWarning = upCatch instanceof Error ? upCatch.message : 'Receipt image upload skipped.';
        }
      }

      const { error } = await supabase.rpc('save_receipt_with_expenses', {
        p_receipt: {
          storage_path: storagePath,
          file_mime: fileMime,
          file_size_bytes: fileSizeBytes,
          merchant_name: merchant,
          receipt_number: receiptNo,
          receipt_date: rDate,
          tax: Number(tax) || 0,
          discount: 0,
          total_amount: totalNum,
          payment_method: payMethod,
          expense_mode: mode,
          confidence_score: confidence,
          fingerprint,
          raw_ocr_text: rawText,
        },
        p_items: items.map((i) => ({
          name: i.name,
          quantity: i.quantity,
          unit_price: i.unit_price,
          line_total: i.line_total,
          category_id: catId || null,
        })),
        p_wallet_id: wId,
        p_category_id: catId || null,
        p_occurred_at: `${rDate}T12:00:00+08:00`,
        p_idempotency_key: `mob-rcp-${Date.now()}`,
      });
      if (error) Alert.alert(error.message);
      else {
        const msg = storagePath
          ? 'Receipt image & reconciled expense(s) saved privately.'
          : uploadWarning
            ? `Receipt expense saved, but image upload failed: ${uploadWarning}`
            : 'Receipt & reconciled expense(s) confirmed.';
        Alert.alert('Saved', msg);
        setImageUri(null);
        setMerchant('');
        setReceiptNo('');
        setTotal('');
        setRawText('');
        setItems([]);
        await refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <Text style={styles.note}>{t('ocr_manual_review_note')}</Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Pressable onPress={captureCamera} style={[styles.cta, { flex: 1 }]}>
          <Text style={styles.ctaText}>{t('ocr_take_photo')}</Text>
        </Pressable>
        <Pressable onPress={pickGallery} style={[styles.outlineBtn, { flex: 1 }]}>
          <Text style={styles.outlineText}>{t('ocr_upload_gallery')}</Text>
        </Pressable>
      </View>

      {imageUri ? (
        <View style={{ gap: 8 }}>
          <Image source={{ uri: imageUri }} style={styles.preview} resizeMode="contain" />
          <Pressable onPress={rotate90} style={styles.outlineBtn}>
            <Text style={styles.outlineText}>{t('ocr_rotate')}</Text>
          </Pressable>
        </View>
      ) : null}

      {scanning ? (
        <View style={styles.scanBox}>
          <ActivityIndicator color={brandColors.gold} />
          <Text style={{ color: brandColors.goldHighlight, fontSize: 13 }}>{t('ocr_processing')}</Text>
        </View>
      ) : null}

      {confidence !== null ? <Text style={styles.confText}>{t('ocr_confidence')}: {Math.round(confidence * 100)}%</Text> : null}
      {isDuplicate ? <Text style={styles.warn}>{t('ocr_duplicate_warning')}</Text> : null}
      {warnings.map((w) => <Text key={w} style={styles.warn}>{t(`ocr_warn_${w}` as string) || w}</Text>)}

      <TextInput value={merchant} onChangeText={setMerchant} placeholder={t('ocr_merchant')} placeholderTextColor="#6B707C" style={styles.input} />
      <TextInput value={receiptNo} onChangeText={setReceiptNo} placeholder={t('ocr_receipt_no')} placeholderTextColor="#6B707C" style={styles.input} />
      <TextInput value={rDate} onChangeText={setRDate} placeholder="YYYY-MM-DD" placeholderTextColor="#6B707C" style={styles.input} />
      <TextInput value={total} onChangeText={setTotal} keyboardType="decimal-pad" placeholder={t('ocr_total')} placeholderTextColor="#6B707C" style={[styles.input, { borderColor: brandColors.gold }]} />

      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['total', 'itemized'] as const).map((m) => (
          <Pressable key={m} onPress={() => setMode(m)} style={[styles.chip, mode === m && styles.chipActive]}>
            <Text style={[styles.chipText, mode === m && { color: brandColors.obsidian }]}>
              {m === 'total' ? t('ocr_mode_total') : t('ocr_mode_itemized')}
            </Text>
          </Pressable>
        ))}
      </View>

      {items.length > 0 ? (
        <View style={styles.itemsBox}>
          <Text style={styles.itemsTitle}>{t('ocr_items')} ({items.length})</Text>
          {items.map((it, idx) => (
            <View key={idx} style={styles.itemRow}>
              <Text style={styles.itemName} numberOfLines={1}>{it.quantity}× {it.name}</Text>
              <Text style={styles.itemPrice}>{formatCurrencyPHP(it.line_total, lang)}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {activeWallets.map((w) => (
          <Pressable key={w.id} onPress={() => setWalletId(w.id)} style={[styles.chip, (walletId || activeWallets[0]?.id) === w.id && styles.chipActive]}>
            <Text style={[styles.chipText, (walletId || activeWallets[0]?.id) === w.id && { color: brandColors.obsidian }]}>{w.name}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {expenseCats.map((c) => (
          <Pressable key={c.id} onPress={() => setCatId(c.id)} style={[styles.chip, catId === c.id && styles.chipActive]}>
            <Text style={[styles.chipText, catId === c.id && { color: brandColors.obsidian }]}>{translateCategoryName(c, lang)}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {rawText ? (
        <View style={styles.itemsBox}>
          <Pressable onPress={() => setShowRaw((v) => !v)}>
            <Text style={[styles.itemsTitle, { color: brandColors.goldHighlight }]}>
              {showRaw ? 'Hide Raw OCR Text ▲' : 'Show Raw OCR Text ▼'}
            </Text>
          </Pressable>
          {showRaw ? <Text style={styles.note}>{rawText}</Text> : null}
        </View>
      ) : null}

      <Pressable onPress={confirmSave} disabled={saving} style={[styles.cta, saving && { opacity: 0.6 }]}>
        <Text style={styles.ctaText}>{saving ? t('status_saving') : t('ocr_confirm_save')}</Text>
      </Pressable>

      <Text style={styles.section}>{t('ocr_history')}</Text>
      {receipts.length === 0 ? <Text style={styles.note}>{t('ocr_empty_history')}</Text> : receipts.map((r) => (
        <View key={r.id} style={styles.histRow}>
          <View>
            <Text style={{ color: brandColors.ivory, fontWeight: '600' }}>{r.merchant_name ?? 'Receipt'}</Text>
            <Text style={styles.note}>{r.receipt_date ? formatDateLocalized(r.receipt_date, lang) : '—'} · {r.expense_mode}</Text>
          </View>
          <Text style={{ color: brandColors.goldHighlight, fontWeight: '700' }}>
            {r.total_amount !== null ? formatCurrencyPHP(r.total_amount, lang) : '—'}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  note: { color: '#8F96A6', fontSize: 11 },
  cta: { backgroundColor: brandColors.gold, borderRadius: 999, paddingVertical: 12, alignItems: 'center', paddingHorizontal: 12 },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 12, textAlign: 'center' },
  outlineBtn: { borderWidth: 1, borderColor: brandColors.obsidianBorder, borderRadius: 999, paddingVertical: 12, alignItems: 'center', paddingHorizontal: 12 },
  outlineText: { color: brandColors.ivory, fontWeight: '600', fontSize: 12 },
  preview: { width: '100%', height: 280, borderRadius: 14, backgroundColor: brandColors.obsidianSoft },
  scanBox: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: brandColors.obsidianSoft, padding: 14, borderRadius: 12 },
  confText: { color: brandColors.goldHighlight, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  warn: { color: '#FBBF24', backgroundColor: '#451A03', padding: 10, borderRadius: 10, fontSize: 12 },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingHorizontal: 12, paddingVertical: 6 },
  chipActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  chipText: { fontSize: 11, fontWeight: '600', color: '#A4A9B6' },
  itemsBox: { backgroundColor: brandColors.obsidianSoft, borderRadius: 12, padding: 12, gap: 6 },
  itemsTitle: { color: '#C8CCD6', fontSize: 12, fontWeight: '700' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  itemName: { flex: 1, color: '#A4A9B6', fontSize: 12 },
  itemPrice: { color: brandColors.ivory, fontSize: 12, fontWeight: '600' },
  section: { color: brandColors.ivory, fontSize: 15, fontWeight: '700', marginTop: 8 },
  histRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#23262F' },
});
