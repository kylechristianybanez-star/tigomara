import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { brandColors, translateCategoryName, type CategoryKind } from '@tigomara/shared';
import { useMobile } from '@/lib/AppContext';
import { supabase } from '@/lib/supabase';

export default function CategoriesScreen() {
  const { lang, t, userId, categories, refresh } = useMobile();
  const [kind, setKind] = useState<CategoryKind>('expense');
  const [name, setName] = useState('');

  async function addCategory() {
    if (!userId || !name.trim()) return;
    const { error } = await supabase.from('categories').insert({
      user_id: userId,
      name: name.trim(),
      kind,
      color: brandColors.gold,
      icon: 'tag',
      is_system: false,
    });
    if (error) Alert.alert(error.message);
    else {
      setName('');
      await refresh();
    }
  }

  return (
    <ScrollView style={styles.root} contentContainerStyle={{ padding: 14, gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['expense', 'income'] as const).map((k) => (
          <Pressable key={k} onPress={() => setKind(k)} style={[styles.chip, kind === k && styles.chipActive]}>
            <Text style={[styles.chipText, kind === k && { color: brandColors.obsidian }]}>
              {k === 'expense' ? t('tx_expenses') : t('tx_income')}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput value={name} onChangeText={setName} placeholder="Category name" placeholderTextColor="#6B707C" style={[styles.input, { flex: 1 }]} />
        <Pressable onPress={addCategory} style={styles.cta}><Text style={styles.ctaText}>+ {t('action_add')}</Text></Pressable>
      </View>

      {categories.filter((c) => c.kind === kind && !c.is_archived).map((c) => (
        <View key={c.id} style={styles.row}>
          <View style={[styles.dot, { backgroundColor: c.color }]} />
          <Text style={styles.label}>{translateCategoryName(c, lang)}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: brandColors.obsidian },
  chip: { borderRadius: 99, borderWidth: 1, borderColor: brandColors.obsidianBorder, paddingHorizontal: 14, paddingVertical: 7 },
  chipActive: { backgroundColor: brandColors.gold, borderColor: brandColors.gold },
  chipText: { fontSize: 12, fontWeight: '600', color: '#A4A9B6' },
  input: { borderWidth: 1, borderColor: brandColors.obsidianBorder, backgroundColor: brandColors.obsidianSoft, color: brandColors.ivory, borderRadius: 12, padding: 12, fontSize: 14 },
  cta: { backgroundColor: brandColors.gold, borderRadius: 99, paddingHorizontal: 16, justifyContent: 'center' },
  ctaText: { color: brandColors.obsidian, fontWeight: '700', fontSize: 13 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: brandColors.obsidianSoft, borderRadius: 14, padding: 14 },
  dot: { width: 12, height: 12, borderRadius: 6 },
  label: { color: brandColors.ivory, fontSize: 14, fontWeight: '600' },
});
