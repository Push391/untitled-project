import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { router } from 'expo-router';
import {
  BadgeCheck,
  ChevronRight,
  Globe,
  Info,
  Languages,
  MessageCircle,
  Moon,
  Pencil,
  Receipt,
  RotateCcw,
  Sparkles,
  Store,
  Sun,
  Trash2,
  TrendingUp,
  User,
  Volume2,
  Wallet,
} from 'lucide-react-native';
import {
  Avatar,
  Badge,
  Button,
  Card,
  FadeIn,
  PageHeader,
  Screen,
  Segmented,
  SectionHeader,
  StatCard,
} from '@/components/ui';
import { ModalSheet } from '@/components/ModalSheet';
import { SettingsForm } from '@/components/forms/SettingsForm';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import { useVoiceAssistant } from '@/lib/voiceAssistant';
import {
  sumExpenses,
  sumSales,
  totalCogs,
  totalPending,
} from '@/lib/analytics';
import { formatCurrency, formatNumber } from '@/lib/format';
import { VOICE_EXAMPLES } from '@/lib/voiceParser';
import type { Language, ThemeMode } from '@/lib/types';

export default function ProfileScreen() {
  const { data, t, language, updateSettings, resetDemo, clearData } = useApp();
  const { confirm, showToast } = useFeedback();
  const { colors, isDark } = useTheme();
  const { openVoice } = useVoiceAssistant();
  const { width } = useWindowDimensions();
  const [showSettings, setShowSettings] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const wide = width >= 820;

  const lifetimeSales = useMemo(() => sumSales(data.sales), [data.sales]);
  const lifetimeProfit = useMemo(
    () =>
      sumSales(data.sales) -
      totalCogs(data.sales, data.products) -
      sumExpenses(data.expenses),
    [data]
  );
  const pending = useMemo(
    () => totalPending(data.customers, data.credits),
    [data.customers, data.credits]
  );

  const reset = async () => {
    const ok = await confirm({
      title: t('profile.resetDemo'),
      message: t('profile.resetDemoConfirm'),
      confirmLabel: t('common.confirm'),
      cancelLabel: t('common.cancel'),
    });
    if (!ok) return;
    resetDemo();
    showToast(t('profile.dataReset'), 'success');
  };

  const clear = async () => {
    const ok = await confirm({
      title: t('profile.clearData'),
      message: t('profile.clearConfirm'),
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      destructive: true,
    });
    if (!ok) return;
    clearData();
    showToast(t('profile.dataCleared'), 'success');
  };

  const SettingRow = ({
    icon,
    label,
    value,
    onPress,
    destructive,
  }: {
    icon: React.ReactNode;
    label: string;
    value?: string;
    onPress?: () => void;
    destructive?: boolean;
  }) => (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.settingRow,
        { opacity: pressed ? 0.65 : 1 },
      ]}
    >
      <View
        style={[
          styles.settingIcon,
          {
            backgroundColor: destructive ? colors.redSoft : colors.surfaceAlt,
          },
        ]}
      >
        {icon}
      </View>
      <Text
        style={[
          styles.settingLabel,
          { color: destructive ? colors.red : colors.text },
        ]}
      >
        {label}
      </Text>
      {value ? (
        <Text style={[styles.settingValue, { color: colors.muted }]}>{value}</Text>
      ) : null}
      <ChevronRight size={15} color={colors.muted} />
    </Pressable>
  );

  const leftColumn = (
    <>
      <FadeIn>
        <Card style={styles.profileCard} padded>
          <View style={styles.profileTop}>
            <Avatar name={data.settings.ownerName} size={58} tone="primary" />
            <View style={{ flex: 1 }}>
              <Text
                style={[styles.shopName, { color: colors.text }]}
                numberOfLines={1}
              >
                {data.settings.shopName}
              </Text>
              <Text style={[styles.ownerName, { color: colors.muted }]}>
                {data.settings.ownerName}
              </Text>
              <View style={{ flexDirection: 'row', gap: 5, marginTop: 6 }}>
                <Badge label={data.settings.shopCategory} tone="primary" />
              </View>
            </View>
            <Pressable
              onPress={() => setShowSettings(true)}
              style={({ pressed }) => [
                styles.editButton,
                {
                  backgroundColor: colors.primarySoft,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Pencil size={15} color={colors.primary} />
            </Pressable>
          </View>
          <View style={styles.profileMeta}>
            <View style={styles.profileMetaItem}>
              <Globe size={13} color={colors.muted} />
              <Text style={[styles.profileMetaText, { color: colors.muted }]}>
                {language === 'hi' ? 'हिंदी' : 'English'}
              </Text>
            </View>
            <View style={styles.profileMetaItem}>
              {isDark ? (
                <Moon size={13} color={colors.muted} />
              ) : (
                <Sun size={13} color={colors.muted} />
              )}
              <Text style={[styles.profileMetaText, { color: colors.muted }]}>
                {isDark ? t('profile.dark') : t('profile.light')}
              </Text>
            </View>
            <View style={styles.profileMetaItem}>
              <Sparkles size={13} color={colors.green} />
              <Text style={[styles.profileMetaText, { color: colors.muted }]}>
                VoiceDukaan
              </Text>
            </View>
          </View>
        </Card>
      </FadeIn>

      <FadeIn delay={50}>
        <SectionHeader title={t('profile.stats')} />
        <View style={styles.statsGrid}>
          <StatCard
            compact
            label={t('profile.lifetimeSales')}
            value={formatCurrency(lifetimeSales)}
            icon={<Wallet size={16} color={colors.primary} />}
            tone="primary"
          />
          <StatCard
            compact
            label={t('profile.lifetimeProfit')}
            value={formatCurrency(lifetimeProfit)}
            icon={<TrendingUp size={16} color={colors.greenDark} />}
            tone="green"
          />
          <StatCard
            compact
            label={t('profile.allCustomers')}
            value={formatNumber(data.customers.length)}
            icon={<User size={16} color={colors.purple} />}
            tone="purple"
          />
          <StatCard
            compact
            label={t('dashboard.pending')}
            value={formatCurrency(pending)}
            icon={<Wallet size={16} color={colors.amber} />}
            tone="amber"
          />
        </View>
      </FadeIn>

      <FadeIn delay={90}>
        <SectionHeader title={t('profile.language')} />
        <Card>
          <View style={styles.inlineLabelRow}>
            <Languages size={17} color={colors.primary} />
            <Text style={[styles.inlineLabel, { color: colors.text }]}>
              {t('profile.language')}
            </Text>
          </View>
          <Segmented
            options={[
              { label: 'हिंदी', value: 'hi' as Language },
              { label: 'English', value: 'en' as Language },
            ]}
            value={language}
            onChange={(value) => {
              updateSettings({ language: value });
              showToast(t('profile.saved'), 'success');
            }}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.inlineLabelRow}>
            <Moon size={17} color={colors.primary} />
            <Text style={[styles.inlineLabel, { color: colors.text }]}>
              {t('profile.appearance')}
            </Text>
          </View>
          <Segmented
            options={[
              { label: t('profile.light'), value: 'light' as ThemeMode },
              { label: t('profile.dark'), value: 'dark' as ThemeMode },
            ]}
            value={data.settings.theme}
            onChange={(value) => updateSettings({ theme: value })}
          />
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.switchRow}>
            <View style={styles.inlineLabelRow}>
              <Volume2 size={17} color={colors.primary} />
              <View>
                <Text style={[styles.inlineLabel, { color: colors.text }]}>
                  {t('profile.voiceReplies')}
                </Text>
                <Text style={[styles.inlineHint, { color: colors.muted }]}>
                  {t('profile.voiceRepliesHint')}
                </Text>
              </View>
            </View>
            <Switch
              value={data.settings.voiceReplies}
              onValueChange={(value) => updateSettings({ voiceReplies: value })}
              trackColor={{ false: colors.borderStrong, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>
        </Card>
      </FadeIn>
    </>
  );

  const rightColumn = (
    <>
      <FadeIn delay={70}>
        <SectionHeader title={t('profile.manage')} />
        <Card padded={false} style={styles.settingsCard}>
          <SettingRow
            icon={<Receipt size={16} color={colors.red} />}
            label={t('profile.expenses')}
            onPress={() => router.push('/expenses' as never)}
          />
          <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
          <SettingRow
            icon={<TrendingUp size={16} color={colors.greenDark} />}
            label={t('profile.reports')}
            onPress={() => router.push('/reports' as never)}
          />
          <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
          <SettingRow
            icon={<MessageCircle size={16} color={colors.primary} />}
            label={t('profile.help')}
            onPress={() => setShowGuide(true)}
          />
          <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
          <SettingRow
            icon={<Store size={16} color={colors.purple} />}
            label={t('profile.shopDetails')}
            onPress={() => setShowSettings(true)}
          />
        </Card>
      </FadeIn>

      <FadeIn delay={110}>
        <SectionHeader title={t('profile.data')} />
        <Card padded={false} style={styles.settingsCard}>
          <SettingRow
            icon={<RotateCcw size={16} color={colors.amber} />}
            label={t('profile.resetDemo')}
            onPress={reset}
          />
          <View style={[styles.rowDivider, { backgroundColor: colors.border }]} />
          <SettingRow
            icon={<Trash2 size={16} color={colors.red} />}
            label={t('profile.clearData')}
            onPress={clear}
            destructive
          />
        </Card>
      </FadeIn>

      <FadeIn delay={140}>
        <SectionHeader title={t('profile.voiceHelp')} />
        <Card>
          <Text style={[styles.guideHint, { color: colors.muted }]}>
            {t('profile.voiceHelpHint')}
          </Text>
          <ScrollView
            style={{ maxHeight: 220 }}
            nestedScrollEnabled
            showsVerticalScrollIndicator={false}
          >
            {VOICE_EXAMPLES.map((example) => (
              <Pressable
                key={example.en}
                onPress={() => {
                  setShowGuide(false);
                  openVoice(language === 'hi' ? example.hi : example.en);
                }}
                style={({ pressed }) => [
                  styles.exampleRow,
                  { opacity: pressed ? 0.65 : 1 },
                ]}
              >
                <View style={[styles.exampleIcon, { backgroundColor: colors.primarySoft }]}>
                  <Sparkles size={13} color={colors.primary} />
                </View>
                <Text
                  style={[styles.exampleText, { color: colors.textSecondary }]}
                  numberOfLines={2}
                >
                  {language === 'hi' ? example.hi : example.en}
                </Text>
                <ChevronRight size={14} color={colors.muted} />
              </Pressable>
            ))}
          </ScrollView>
          <Button
            label={t('voice.tapToSpeak')}
            variant="soft"
            icon={<Sparkles size={15} color={colors.primary} />}
            onPress={() => openVoice()}
            style={{ marginTop: 10 }}
          />
        </Card>
      </FadeIn>

      <FadeIn delay={170}>
        <SectionHeader title={t('profile.about')} />
        <Card>
          <View style={styles.aboutRow}>
            <View style={[styles.aboutIcon, { backgroundColor: colors.primarySoft }]}>
              <BadgeCheck size={22} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.aboutName, { color: colors.text }]}>
                {t('app.name')}
              </Text>
              <Text style={[styles.aboutTagline, { color: colors.muted }]}>
                {t('app.tagline')}
              </Text>
              <Text style={[styles.aboutVersion, { color: colors.muted }]}>
                {t('profile.version')}
              </Text>
            </View>
          </View>
          <View style={styles.aboutInfo}>
            <Info size={13} color={colors.muted} />
            <Text style={[styles.aboutInfoText, { color: colors.muted }]}>
              {language === 'hi'
                ? 'आपका डेटा आपके फ़ोन में ही सुरक्षित रहता है।'
                : 'Your data stays private on your device.'}
            </Text>
          </View>
        </Card>
      </FadeIn>
    </>
  );

  return (
    <Screen>
      <PageHeader title={t('profile.title')} subtitle={t('app.tagline')} />
      {wide ? (
        <View style={styles.columns}>
          <View style={{ flex: 1 }}>{leftColumn}</View>
          <View style={{ flex: 1 }}>{rightColumn}</View>
        </View>
      ) : (
        <>
          {leftColumn}
          <View style={{ marginTop: 18 }}>{rightColumn}</View>
        </>
      )}

      <SettingsForm visible={showSettings} onClose={() => setShowSettings(false)} />

      <ModalSheet
        visible={showGuide}
        onClose={() => setShowGuide(false)}
        title={t('profile.voiceHelp')}
        subtitle={t('profile.voiceHelpHint')}
        icon={<MessageCircle size={20} color={colors.primary} />}
        maxWidth={480}
      >
        {VOICE_EXAMPLES.map((example) => (
          <Pressable
            key={`guide-${example.en}`}
            onPress={() => {
              setShowGuide(false);
              openVoice(language === 'hi' ? example.hi : example.en);
            }}
            style={({ pressed }) => [
              styles.guideRow,
              {
                backgroundColor: colors.surfaceAlt,
                borderColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={[styles.guideRowText, { color: colors.text }]}>
              {language === 'hi' ? example.hi : example.en}
            </Text>
            <Sparkles size={14} color={colors.primary} />
          </Pressable>
        ))}
      </ModalSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    gap: 18,
    alignItems: 'flex-start',
  },
  profileCard: {
    borderRadius: 20,
  },
  profileTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  shopName: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  ownerName: {
    fontSize: 11.5,
    marginTop: 2,
  },
  editButton: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileMeta: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,150,180,0.18)',
    paddingTop: 11,
  },
  profileMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  profileMetaText: {
    fontSize: 10.5,
    fontWeight: '600',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 16,
  },
  inlineLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 9,
  },
  inlineLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  inlineHint: {
    fontSize: 10,
    marginTop: 1,
  },
  divider: {
    height: 1,
    marginVertical: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  settingsCard: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 12,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingLabel: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  settingValue: {
    fontSize: 11,
    fontWeight: '600',
  },
  rowDivider: {
    height: 1,
    marginLeft: 45,
  },
  guideHint: {
    fontSize: 11,
    marginBottom: 10,
  },
  exampleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 8,
  },
  exampleIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exampleText: {
    flex: 1,
    fontSize: 11.5,
    fontWeight: '600',
    lineHeight: 16,
  },
  aboutRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  aboutIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutName: {
    fontSize: 16,
    fontWeight: '800',
  },
  aboutTagline: {
    fontSize: 11,
    marginTop: 1,
  },
  aboutVersion: {
    fontSize: 9.5,
    marginTop: 4,
  },
  aboutInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,150,180,0.18)',
    paddingTop: 10,
  },
  aboutInfoText: {
    fontSize: 10,
    flex: 1,
  },
  guideRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 8,
  },
  guideRowText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
