'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { Camera, RotateCw, Upload, AlertTriangle, CheckCircle2, Trash2 } from 'lucide-react';
import {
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
import { useFinance } from '@/lib/financeData';
import { useLanguage } from '@/components/LanguageProvider';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';

export default function ScannerPage() {
  const { lang, t } = useLanguage();
  const { userId, wallets, categories, receipts, refresh } = useFinance();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const fileRef = useRef<HTMLInputElement>(null);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageBytes, setImageBytes] = useState<Uint8Array | null>(null);
  const [imageMime, setImageMime] = useState<'image/jpeg' | 'image/png' | 'image/webp' | null>(null);
  const [rotation, setRotation] = useState(0);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);

  // Editable OCR review fields
  const [merchant, setMerchant] = useState('');
  const [address, setAddress] = useState('');
  const [receiptNo, setReceiptNo] = useState('');
  const [rDate, setRDate] = useState(getLocalDateIso());
  const [rTime, setRTime] = useState('');
  const [subtotal, setSubtotal] = useState('');
  const [discount, setDiscount] = useState('0');
  const [tax, setTax] = useState('0');
  const [total, setTotal] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [rawText, setRawText] = useState('');
  const [confidence, setConfidence] = useState<number | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [items, setItems] = useState<ParsedReceiptItem[]>([]);
  const [mode, setMode] = useState<ReceiptExpenseMode>('total');
  const [walletId, setWalletId] = useState('');
  const [catId, setCatId] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

  const activeWallets = wallets.filter((w) => !w.is_archived);
  const expenseCats = categories.filter((c) => c.kind === 'expense' && !c.is_archived);

  useEffect(() => {
    if (!walletId && activeWallets[0]?.id) {
      setWalletId(activeWallets[0].id);
    }
  }, [walletId, activeWallets]);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const fingerprint = buildReceiptFingerprint(merchant || null, rDate || null, Number(total) || null, receiptNo || null);
  const isDuplicate = receipts.some((r) => r.fingerprint && r.fingerprint === fingerprint);

  async function buildOcrCanvas(sourceImg: HTMLImageElement): Promise<{ normalizedBlob: Blob; ocrCanvas: HTMLCanvasElement }> {
    const maxW = 1600;
    const scale = sourceImg.naturalWidth > maxW ? maxW / sourceImg.naturalWidth : 1;
    const width = Math.max(1, Math.round(sourceImg.naturalWidth * scale));
    const height = Math.max(1, Math.round(sourceImg.naturalHeight * scale));

    const normCanvas = document.createElement('canvas');
    normCanvas.width = width;
    normCanvas.height = height;
    const nCtx = normCanvas.getContext('2d');
    if (!nCtx) throw new Error('Canvas unavailable');
    nCtx.drawImage(sourceImg, 0, 0, width, height);

    const normalizedBlob: Blob | null = await new Promise((res) =>
      normCanvas.toBlob(res, 'image/jpeg', 0.88)
    );
    if (!normalizedBlob) throw new Error('Unable to encode normalized receipt image');

    // Grayscale + contrast boost canvas improves thermal receipt OCR accuracy in Tesseract.js v6
    const ocrCanvas = document.createElement('canvas');
    ocrCanvas.width = width;
    ocrCanvas.height = height;
    const oCtx = ocrCanvas.getContext('2d');
    if (!oCtx) return { normalizedBlob, ocrCanvas: normCanvas };
    oCtx.drawImage(normCanvas, 0, 0);
    try {
      const imgData = oCtx.getImageData(0, 0, width, height);
      const d = imgData.data;
      const contrast = 1.35;
      for (let i = 0; i < d.length; i += 4) {
        const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const boosted = Math.max(0, Math.min(255, Math.round((gray - 128) * contrast + 128)));
        d[i] = boosted;
        d[i + 1] = boosted;
        d[i + 2] = boosted;
      }
      oCtx.putImageData(imgData, 0, 0);
    } catch {
      // Fallback to unadjusted canvas if imageData fails
    }

    return { normalizedBlob, ocrCanvas };
  }

  async function loadImageElement(src: string): Promise<HTMLImageElement> {
    const img = new Image();
    img.src = src;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('Could not decode selected image. Please try a JPEG, PNG, or WebP photo.'));
    });
    return img;
  }

  async function handleFile(file: File) {
    setStatusMsg(null);
    let tempUrl: string | null = null;
    try {
      const rawBuf = new Uint8Array(await file.arrayBuffer());
      const rawCheck = validateReceiptFileBytes(rawBuf, file.type);
      if (!rawCheck.ok || !rawCheck.detectedMime) {
        setStatusMsg({ kind: 'err', text: t(rawCheck.errorCode ?? 'err_receipt_invalid_format') });
        return;
      }

      tempUrl = URL.createObjectURL(new Blob([rawBuf], { type: rawCheck.detectedMime }));
      const img = await loadImageElement(tempUrl);
      const { normalizedBlob, ocrCanvas } = await buildOcrCanvas(img);
      const normBytes = new Uint8Array(await normalizedBlob.arrayBuffer());
      const normCheck = validateReceiptFileBytes(normBytes, 'image/jpeg');
      if (!normCheck.ok || !normCheck.detectedMime) {
        setStatusMsg({ kind: 'err', text: t(normCheck.errorCode ?? 'err_receipt_invalid_format') });
        return;
      }

      if (imageUrl) URL.revokeObjectURL(imageUrl);
      const nextUrl = URL.createObjectURL(normalizedBlob);
      setImageBytes(normBytes);
      setImageMime(normCheck.detectedMime);
      setImageUrl(nextUrl);
      setRotation(0);
      await runRealOcr(ocrCanvas);
    } catch (err) {
      setStatusMsg({ kind: 'err', text: err instanceof Error ? err.message : t('err_receipt_invalid_format') });
    } finally {
      if (tempUrl) URL.revokeObjectURL(tempUrl);
    }
  }

  async function runRealOcr(source: HTMLCanvasElement | string) {
    setScanning(true);
    setProgress(5);
    setWarnings([]);
    let worker: Awaited<ReturnType<typeof import('tesseract.js')['createWorker']>> | null = null;
    try {
      const { createWorker } = await import('tesseract.js');
      worker = await createWorker('eng', 1, {
        logger: (m: { progress?: number }) => {
          if (typeof m.progress === 'number') setProgress(Math.round(m.progress * 100));
        },
      });
      // Tesseract.js v6 requires { blocks: true } explicitly to populate blocks/paragraphs/lines
      const result = await worker.recognize(source, {}, { blocks: true });

      const pageData = result.data as unknown as {
        text: string;
        confidence?: number;
        blocks?: { paragraphs?: { lines?: { text: string; confidence?: number }[] }[] }[] | null;
        lines?: { text: string; confidence?: number }[];
      };
      const rawLines =
        pageData.lines ??
        pageData.blocks?.flatMap((b) =>
          (b.paragraphs ?? []).flatMap((p) => p.lines ?? [])
        ) ??
        [];
      const lines = rawLines.map((l) => ({
        text: l.text,
        confidence: (l.confidence ?? 0) / 100,
      }));
      const fallbackLines = pageData.text
        .split('\n')
        .map((line: string) => ({ text: line, confidence: (pageData.confidence ?? 0) / 100 }));
      const parsed = parsePhilippineReceipt(lines.length ? lines : fallbackLines, pageData.text);

      setMerchant(parsed.merchant_name ?? '');
      setAddress(parsed.merchant_address ?? '');
      setReceiptNo(parsed.receipt_number ?? '');
      setRDate(parsed.receipt_date ?? getLocalDateIso());
      setRTime(parsed.receipt_time ?? '');
      setSubtotal(parsed.subtotal !== null ? String(parsed.subtotal) : '');
      setDiscount(String(parsed.discount));
      setTax(String(parsed.tax));
      setTotal(parsed.total_amount !== null ? String(parsed.total_amount) : '');
      setPaymentMethod(parsed.payment_method ?? '');
      setItems(parsed.items);
      setConfidence(parsed.overall_confidence);
      setWarnings(parsed.warnings);
      setRawText(parsed.raw_text);
    } catch (err) {
      setStatusMsg({ kind: 'err', text: `OCR error: ${err instanceof Error ? err.message : 'Unable to scan image'}` });
    } finally {
      if (worker) await worker.terminate().catch(() => undefined);
      setScanning(false);
    }
  }

  async function rotateImage90() {
    if (!imageUrl || !imageMime) return;
    setStatusMsg(null);
    try {
      const img = await loadImageElement(imageUrl);
      const canvas = document.createElement('canvas');
      canvas.width = img.height;
      canvas.height = img.width;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.rotate(Math.PI / 2);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      const blob: Blob | null = await new Promise((res) => canvas.toBlob(res, imageMime, 0.9));
      if (!blob) return;
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const nextUrl = URL.createObjectURL(blob);
      const rotatedImg = await loadImageElement(nextUrl);
      const { ocrCanvas } = await buildOcrCanvas(rotatedImg);
      URL.revokeObjectURL(imageUrl);
      setImageBytes(bytes);
      setImageUrl(nextUrl);
      setRotation((r) => (r + 90) % 360);
      await runRealOcr(ocrCanvas);
    } catch (err) {
      setStatusMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Unable to rotate image.' });
    }
  }

  async function confirmAndSave(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    if (!userId) return;
    const chosenWallet = walletId || activeWallets[0]?.id;
    if (!chosenWallet) {
      setStatusMsg({ kind: 'err', text: t('err_wallet_required') });
      return;
    }
    const totalNum = Number(total);
    const discNum = Number(discount) || 0;
    const taxNum = Number(tax) || 0;
    const recCheck = validateReceiptReconciliation({
      mode,
      totalAmount: totalNum,
      items: items.map((i) => ({ line_total: i.line_total })),
      discount: discNum,
      tax: taxNum,
    });
    if (!recCheck.ok) {
      setStatusMsg({ kind: 'err', text: t(recCheck.errorCode ?? 'err_receipt_reconcile_mismatch') });
      return;
    }

    let storagePath: string | null = null;
    if (imageBytes && imageMime) {
      const ext = imageMime === 'image/png' ? 'png' : imageMime === 'image/webp' ? 'webp' : 'jpg';
      const path = `${userId}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage.from('receipts').upload(path, imageBytes, {
        contentType: imageMime,
        upsert: false,
      });
      if (upErr) {
        setStatusMsg({ kind: 'err', text: `Upload failed: ${upErr.message}` });
        return;
      }
      storagePath = path;
    }

    const { error } = await supabase.rpc('save_receipt_with_expenses', {
      p_receipt: {
        storage_path: storagePath,
        file_mime: imageMime,
        file_size_bytes: imageBytes?.length ?? null,
        merchant_name: merchant,
        merchant_address: address,
        receipt_number: receiptNo,
        receipt_date: rDate,
        receipt_time: rTime,
        subtotal: subtotal || null,
        discount: discNum,
        tax: taxNum,
        total_amount: totalNum,
        payment_method: paymentMethod,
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
      p_wallet_id: chosenWallet,
      p_category_id: catId || null,
      p_occurred_at: `${rDate}T12:00:00+08:00`,
      p_idempotency_key: `web-rcp-${crypto.randomUUID()}`,
    });

    if (error) {
      setStatusMsg({ kind: 'err', text: error.message });
      return;
    }

    setStatusMsg({ kind: 'ok', text: 'Receipt and reconciled expense(s) saved.' });
    setImageUrl(null);
    setImageBytes(null);
    setMerchant('');
    setTotal('');
    setItems([]);
    await refresh();
  }

  async function deleteReceipt(id: string) {
    if (!userId || !window.confirm('Soft-delete this receipt record?')) return;
    await supabase.from('receipts').update({ is_deleted: true }).eq('id', id).eq('user_id', userId);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{t('ocr_title')}</h1>
        <p className="text-xs text-[#A4A9B6]">{t('ocr_subtitle')} · {t('ocr_manual_review_note')}</p>
      </div>

      {statusMsg && (
        <div className={`rounded-xl px-4 py-3 text-xs flex items-center gap-2 ${statusMsg.kind === 'ok' ? 'bg-[#15803D]/20 text-[#86EFAC]' : 'bg-[#B91C1C]/20 text-[#FCA5A5]'}`}>
          {statusMsg.kind === 'ok' ? <CheckCircle2 className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />}
          {statusMsg.text}
        </div>
      )}

      {/* Capture / Upload Controls */}
      <div className="flex flex-wrap gap-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) handleFile(f);
          }}
        />
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#D4AF63] to-[#E6C983] px-5 py-2.5 text-xs font-bold text-[#111215] cursor-pointer"
        >
          <Camera className="h-4 w-4" /> {t('ocr_take_photo')}
        </button>
        <label className="inline-flex items-center gap-2 rounded-full border border-[#2D313B] bg-[#181A1F] px-5 py-2.5 text-xs font-semibold text-[#FAF8F4] cursor-pointer hover:border-[#D4AF63]">
          <Upload className="h-4 w-4 text-[#D4AF63]" /> {t('ocr_upload_gallery')}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) handleFile(f);
            }}
          />
        </label>
        {imageUrl && (
          <button
            type="button"
            onClick={rotateImage90}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2D313B] px-4 py-2.5 text-xs text-[#C8CCD6] cursor-pointer"
          >
            <RotateCw className="h-4 w-4" /> {t('ocr_rotate')} ({rotation}°)
          </button>
        )}
      </div>

      {scanning && (
        <div className="rounded-2xl border border-[#8C6A3E]/50 bg-[#181A1F] p-5 space-y-2">
          <div className="text-xs font-semibold text-[#E6C983]">{t('ocr_processing')} ({progress}%)</div>
          <div className="h-2 rounded-full bg-[#111215] overflow-hidden">
            <div className="h-full bg-[#D4AF63] transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Review Form */}
      <div className="grid gap-6 lg:grid-cols-12">
        {imageUrl && (
          <div className="lg:col-span-5 rounded-2xl border border-[#2D313B] bg-[#181A1F] p-4">
            <img src={imageUrl} alt="Receipt preview" className="w-full rounded-xl object-contain max-h-[500px]" />
            {confidence !== null && (
              <div className="mt-3 text-xs text-center text-[#E6C983]">
                {t('ocr_confidence')}: {Math.round(confidence * 100)}%
              </div>
            )}
          </div>
        )}

        <form onSubmit={confirmAndSave} className={`${imageUrl ? 'lg:col-span-7' : 'lg:col-span-12'} rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3`}>
          <h2 className="text-sm font-bold">{t('ocr_review_title')}</h2>

          {activeWallets.length === 0 && (
            <div className="rounded-xl border border-[#B45309]/50 bg-[#B45309]/15 px-3 py-2.5 text-xs text-[#FBBF24] flex flex-wrap items-center justify-between gap-2">
              <span>{t('err_wallet_required')} Create a wallet before saving a scanned receipt.</span>
              <Link href="/app/wallets" className="underline font-semibold text-[#FDE68A]">
                {t('wallet_add')} →
              </Link>
            </div>
          )}

          {isDuplicate && total && (
            <div className="rounded-xl bg-[#B45309]/25 px-3 py-2 text-xs text-[#FBBF24]">
              {t('ocr_duplicate_warning')}
            </div>
          )}
          {warnings.map((w) => (
            <div key={w} className="rounded-xl bg-[#B45309]/15 px-3 py-2 text-xs text-[#FBBF24]">
              {t(`ocr_warn_${w}` as string) || w}
            </div>
          ))}

          <div className="grid gap-3 sm:grid-cols-2">
            <input value={merchant} onChange={(e) => setMerchant(e.target.value)} placeholder={t('ocr_merchant')} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
            <input value={receiptNo} onChange={(e) => setReceiptNo(e.target.value)} placeholder={t('ocr_receipt_no')} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
            <input type="date" value={rDate} onChange={(e) => setRDate(e.target.value)} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
            <input value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} placeholder={t('ocr_payment_method')} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
            <input required type="number" step="0.01" value={total} onChange={(e) => setTotal(e.target.value)} placeholder={t('ocr_total')} className="rounded-xl border border-[#D4AF63]/60 bg-[#111215] px-3 py-2 text-sm font-bold" />
            <input type="number" step="0.01" value={tax} onChange={(e) => setTax(e.target.value)} placeholder={t('ocr_tax')} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm" />
            <select required value={walletId} onChange={(e) => setWalletId(e.target.value)} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm">
              <option value="">{t('tx_wallet')}</option>
              {activeWallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
            <select value={catId} onChange={(e) => setCatId(e.target.value)} className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-sm">
              <option value="">{t('tx_category')}</option>
              {expenseCats.map((c) => <option key={c.id} value={c.id}>{translateCategoryName(c, lang)}</option>)}
            </select>
          </div>

          <div className="flex gap-2">
            {(['total', 'itemized'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMode(m)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer ${mode === m ? 'bg-[#D4AF63] text-[#111215]' : 'border border-[#2D313B] text-[#A4A9B6]'}`}
              >
                {m === 'total' ? t('ocr_mode_total') : t('ocr_mode_itemized')}
              </button>
            ))}
          </div>

          {items.length > 0 && (
            <div className="space-y-1.5 text-xs border-t border-[#2D313B] pt-3">
              <div className="font-semibold text-[#C8CCD6]">{t('ocr_items')} ({items.length})</div>
              {items.map((it, idx) => (
                <div key={idx} className="flex justify-between gap-2 text-[#A4A9B6]">
                  <span className="truncate">{it.quantity}× {it.name}</span>
                  <span>{formatCurrencyPHP(it.line_total, lang)}</span>
                </div>
              ))}
            </div>
          )}

          {rawText && (
            <details className="rounded-xl border border-[#2D313B] bg-[#111215] px-3 py-2 text-xs">
              <summary className="cursor-pointer font-semibold text-[#E6C983]">
                Raw OCR Text
              </summary>
              <pre className="mt-2 whitespace-pre-wrap break-words text-[11px] text-[#A4A9B6] max-h-48 overflow-y-auto">
                {rawText}
              </pre>
            </details>
          )}

          <button type="submit" className="w-full rounded-full bg-gradient-to-r from-[#D4AF63] to-[#E6C983] py-3 text-xs font-bold text-[#111215] cursor-pointer">
            {t('ocr_confirm_save')}
          </button>
        </form>
      </div>

      {/* Receipt History */}
      <div className="rounded-2xl border border-[#2D313B] bg-[#181A1F] p-5 space-y-3">
        <h2 className="text-sm font-semibold">{t('ocr_history')}</h2>
        {receipts.length === 0 ? (
          <p className="text-xs text-[#8F96A6]">{t('ocr_empty_history')}</p>
        ) : (
          <div className="divide-y divide-[#2D313B]/60">
            {receipts.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                <div>
                  <div className="font-semibold text-[#FAF8F4]">{r.merchant_name ?? 'Receipt'}</div>
                  <div className="text-[#8F96A6]">
                    {r.receipt_date ? formatDateLocalized(r.receipt_date, lang) : '—'} · {r.expense_mode}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-[#E6C983]">
                    {r.total_amount !== null ? formatCurrencyPHP(r.total_amount, lang) : '—'}
                  </span>
                  <button type="button" onClick={() => deleteReceipt(r.id)} className="text-[#8F96A6] hover:text-[#F87171] cursor-pointer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
