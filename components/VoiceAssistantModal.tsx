import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Banknote,
  Boxes,
  CircleCheck,
  CircleDollarSign,
  Package,
  Receipt,
  Send,
  Sparkles,
  TriangleAlert,
  User,
} from 'lucide-react-native';
import { ModalSheet } from './ModalSheet';
import { MicButton } from './MicButton';
import { Badge, Button, Chip, Input, Segmented, colorForTone } from './ui';
import { useApp } from '@/lib/store';
import { useFeedback } from '@/lib/feedback';
import { useTheme } from '@/lib/theme';
import {
  customerBalances,
  sumSales,
  todaySales,
  totalPending,
} from '@/lib/analytics';
import {
  formatCurrency,
  parseAmount,
} from '@/lib/format';
import {
  VOICE_EXAMPLES,
  matchCustomer,
  matchProduct,
  parseVoiceCommand,
  type VoiceIntent,
} from '@/lib/voiceParser';
import { speak, stopSpeaking, useSpeechRecognition } from '@/lib/speech';
import { EXPENSE_CATEGORIES, expenseCategoryLabel } from '@/lib/i18n';

type Stage = 'idle' | 'review' | 'answer' | 'saved';

interface Reply {
  display: string;
  spoken: string;
}

function spokenRupees(value: number): string {
  return `${Math.round(value).toLocaleString('en-IN')} rupaye`;
}

export function VoiceAssistantModal({
  visible,
  onClose,
  initialText,
}: {
  visible: boolean;
  onClose: () => void;
  initialText?: string;
}) {
  const {
    data,
    t,
    language,
    addSale,
    addCredit,
    addCustomer,
    addExpense,
    adjustStock,
  } = useApp();
  const { showToast } = useFeedback();
  const { colors } = useTheme();

  const [stage, setStage] = useState<Stage>('idle');
  const [voiceLang, setVoiceLang] = useState<'hi' | 'en'>(language);
  const [transcript, setTranscript] = useState('');
  const [manualText, setManualText] = useState('');
  const [parsed, setParsed] = useState<VoiceIntent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [amountText, setAmountText] = useState('');
  const [qtyText, setQtyText] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [productId, setProductId] = useState('');
  const [expenseCategory, setExpenseCategory] = useState('Misc');
  const [expenseDescription, setExpenseDescription] = useState('');
  const [reply, setReply] = useState<Reply | null>(null);
  const [question, setQuestion] = useState('');
  const [saving, setSaving] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const balances = useMemo(
    () => customerBalances(data.customers, data.credits),
    [data.customers, data.credits]
  );

  const say = useCallback(
    (text: string) => {
      if (data.settings.voiceReplies) speak(text, voiceLang);
    },
    [data.settings.voiceReplies, voiceLang]
  );

  const reset = useCallback(() => {
    setStage('idle');
    setTranscript('');
    setManualText('');
    setParsed(null);
    setError(null);
    setAmountText('');
    setQtyText('');
    setCustomerId('');
    setProductId('');
    setExpenseCategory('Misc');
    setExpenseDescription('');
    setReply(null);
    setQuestion('');
    setSaving(false);
    setVoiceLang(language);
  }, [language]);

  useEffect(() => {
    if (!visible) {
      stopSpeaking();
      if (closeTimer.current) clearTimeout(closeTimer.current);
      return;
    }
    reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  useEffect(() => {
    if (stage !== 'saved') return;
    closeTimer.current = setTimeout(() => onClose(), 2600);
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, [stage, onClose]);

  const answerQuery = useCallback(
    (intent: VoiceIntent) => {
      if (intent.type === 'query_sales') {
        const today = todaySales(data.sales);
        const total = sumSales(today);
        const count = today.length;
        setQuestion(
          voiceLang === 'hi' ? 'आज की बिक्री कितनी हुई?' : "What are today's sales?"
        );
        setReply({
          display:
            voiceLang === 'hi'
              ? `आज की कुल बिक्री ${formatCurrency(total)} है, ${count} सेल हुई हैं।`
              : `Today's total sales are ${formatCurrency(total)} across ${count} sale${count === 1 ? '' : 's'}.`,
          spoken:
            voiceLang === 'hi'
              ? `आज की कुल बिक्री ${spokenRupees(total)} है, ${count} सेल हुई हैं।`
              : `Today's total sales are ${spokenRupees(total)} across ${count} sales.`,
        });
        setStage('answer');
        say(
          voiceLang === 'hi'
            ? `आज की कुल बिक्री ${spokenRupees(total)} है।`
            : `Today's total sales are ${spokenRupees(total)}.`
        );
        return true;
      }
      if (intent.type === 'query_pending') {
        const pending = totalPending(data.customers, data.credits);
        const count = Object.values(balances).filter((b) => b > 0).length;
        setQuestion(
          voiceLang === 'hi' ? 'कुल उधार कितना बाकी है?' : 'How much is pending?'
        );
        setReply({
          display:
            voiceLang === 'hi'
              ? `कुल बाकी उधार ${formatCurrency(pending)} है, ${count} ग्राहकों से।`
              : `Total pending payments are ${formatCurrency(pending)} from ${count} customer${count === 1 ? '' : 's'}.`,
          spoken:
            voiceLang === 'hi'
              ? `कुल बाकी उधार ${spokenRupees(pending)} है, ${count} ग्राहकों से।`
              : `Total pending payments are ${spokenRupees(pending)} from ${count} customers.`,
        });
        setStage('answer');
        say(
          voiceLang === 'hi'
            ? `कुल बाकी उधार ${spokenRupees(pending)} है।`
            : `Total pending payments are ${spokenRupees(pending)}.`
        );
        return true;
      }
      return false;
    },
    [balances, data.customers, data.credits, data.sales, say, voiceLang]
  );

  const processCommand = useCallback(
    (text: string) => {
      const cleaned = text.trim();
      if (!cleaned) return;
      setError(null);
      setReply(null);
      const intent = parseVoiceCommand(cleaned);
      setParsed(intent);
      setManualText(cleaned);

      if (intent.type === 'unknown') {
        setStage('idle');
        setError(t('voice.notUnderstood'));
        return;
      }
      if (answerQuery(intent)) return;

      if (intent.type === 'credit' || intent.type === 'payment') {
        const customer = matchCustomer(intent.customerName, data.customers);
        setCustomerId(customer?.id ?? '');
        setAmountText(String(intent.amount));
      }
      if (intent.type === 'sale' || intent.type === 'expense') {
        setAmountText(String(intent.amount));
      }
      if (intent.type === 'sale') {
        setQtyText(String(intent.qty));
      }
      if (intent.type === 'stock') {
        const product = matchProduct(intent.productName, data.products);
        setProductId(product?.id ?? '');
        setQtyText(String(intent.qty));
      }
      if (intent.type === 'expense') {
        setExpenseCategory(intent.category);
        setExpenseDescription(intent.description);
      }
      setStage('review');
    },
    [answerQuery, data.customers, data.products, t]
  );

  useEffect(() => {
    if (!visible || !initialText) return;
    setManualText(initialText);
    const timer = setTimeout(() => processCommand(initialText), 350);
    return () => clearTimeout(timer);
  }, [visible, initialText, processCommand]);

  const { listening, supported, start, stop } = useSpeechRecognition({
    lang: voiceLang === 'hi' ? 'hi-IN' : 'en-IN',
    onInterim: (text) => setTranscript(text),
    onFinal: (text) => {
      setTranscript(text);
      setStage('idle');
      processCommand(text);
    },
    onError: (kind) => {
      setStage('idle');
      if (kind === 'permission') setError(t('voice.micDenied'));
      else if (kind === 'no-speech') setError(t('voice.noSpeech'));
      else if (kind === 'unsupported') setError(t('voice.micUnsupported'));
      else setError(t('voice.notUnderstood'));
    },
  });

  const handleMic = () => {
    if (listening) {
      stop();
      return;
    }
    setError(null);
    setTranscript('');
    setStage('idle');
    start();
  };

  const selectedCustomer = data.customers.find((c) => c.id === customerId);
  const selectedProduct = data.products.find((p) => p.id === productId);
  const saleMatchedProduct =
    parsed?.type === 'sale'
      ? matchProduct(parsed.productName, data.products)
      : undefined;

  const confirm = () => {
    if (!parsed || saving) return;
    const amount = parseAmount(amountText);
    setError(null);

    if (parsed.type === 'sale') {
      if (!amount || amount <= 0) {
        setError(t('customers.invalidAmount'));
        return;
      }
      const qty = Math.max(1, Math.round(Number(qtyText) || 1));
      const product = saleMatchedProduct;
      const unitPrice = Math.round((amount / qty) * 100) / 100;
      addSale({
        items: [
          {
            productId: product?.id,
            name: product?.name ?? parsed.productName ?? 'Shop Sale',
            qty,
            price: unitPrice,
          },
        ],
        paymentMode: 'cash',
        date: new Date().toISOString(),
      });
      const todayTotal = sumSales(todaySales(data.sales)) + amount;
      const message =
        voiceLang === 'hi'
          ? `${formatCurrency(amount)} की बिक्री सेव हो गई। आज की कुल बिक्री ${formatCurrency(todayTotal)} है।`
          : `Sale of ${formatCurrency(amount)} saved. Today's total sales are now ${formatCurrency(todayTotal)}.`;
      setReply({
        display: message,
        spoken:
          voiceLang === 'hi'
            ? `${spokenRupees(amount)} की बिक्री सेव हो गई। आज की कुल बिक्री ${spokenRupees(todayTotal)} है।`
            : `Sale of ${spokenRupees(amount)} saved. Today's total sales are now ${spokenRupees(todayTotal)}.`,
      });
      finishSave(message);
      return;
    }

    if (parsed.type === 'credit' || parsed.type === 'payment') {
      if (!amount || amount <= 0) {
        setError(t('customers.invalidAmount'));
        return;
      }
      let target = selectedCustomer;
      if (!target && parsed.type === 'credit' && parsed.customerName) {
        const id = addCustomer({ name: parsed.customerName, phone: '' });
        target = { id, name: parsed.customerName, phone: '', createdAt: new Date().toISOString() };
      }
      if (!target) {
        setError(t('sales.selectCustomer'));
        return;
      }
      if (parsed.type === 'payment') {
        const current = balances[target.id] ?? 0;
        if (amount > current) {
          setError(t('customers.paymentTooMuch'));
          return;
        }
      }
      addCredit(
        target.id,
        parsed.type,
        amount,
        parsed.type === 'credit' ? 'Voice entry — udhaar' : 'Voice entry — payment'
      );
      const current = balances[target.id] ?? 0;
      const newBalance =
        parsed.type === 'credit' ? current + amount : Math.max(0, current - amount);
      const message =
        parsed.type === 'credit'
          ? voiceLang === 'hi'
            ? `${target.name} के खाते में ${formatCurrency(amount)} उधार जोड़ दिया। अब बाकी ${formatCurrency(newBalance)} है।`
            : `Credit of ${formatCurrency(amount)} added for ${target.name}. Pending balance is now ${formatCurrency(newBalance)}.`
          : voiceLang === 'hi'
            ? `${target.name} से ${formatCurrency(amount)} का भुगतान मिल गया। अब बाकी ${formatCurrency(newBalance)} है।`
            : `Payment of ${formatCurrency(amount)} received from ${target.name}. Pending balance is now ${formatCurrency(newBalance)}.`;
      setReply({
        display: message,
        spoken:
          parsed.type === 'credit'
            ? voiceLang === 'hi'
              ? `${target.name} के खाते में ${spokenRupees(amount)} उधार जोड़ दिया। अब बाकी ${spokenRupees(newBalance)} है।`
              : `Credit of ${spokenRupees(amount)} added for ${target.name}. Pending balance is now ${spokenRupees(newBalance)}.`
            : voiceLang === 'hi'
              ? `${target.name} से ${spokenRupees(amount)} का भुगतान मिल गया। अब बाकी ${spokenRupees(newBalance)} है।`
              : `Payment of ${spokenRupees(amount)} received from ${target.name}. Pending balance is now ${spokenRupees(newBalance)}.`,
      });
      finishSave(message);
      return;
    }

    if (parsed.type === 'expense') {
      if (!amount || amount <= 0) {
        setError(t('customers.invalidAmount'));
        return;
      }
      addExpense({
        category: expenseCategory,
        amount,
        description: expenseDescription || parsed.description,
        date: new Date().toISOString(),
      });
      const message =
        voiceLang === 'hi'
          ? `${formatCurrency(amount)} का खर्च सेव हो गया।`
          : `Expense of ${formatCurrency(amount)} saved.`;
      setReply({
        display: message,
        spoken:
          voiceLang === 'hi'
            ? `${spokenRupees(amount)} का खर्च सेव हो गया।`
            : `Expense of ${spokenRupees(amount)} saved.`,
      });
      finishSave(message);
      return;
    }

    if (parsed.type === 'stock') {
      const qty = Math.max(1, Math.round(Number(qtyText) || 0));
      if (!qty) {
        setError(t('sales.qtyInvalid'));
        return;
      }
      if (!selectedProduct) {
        setError(t('voice.productNotFound'));
        return;
      }
      adjustStock(selectedProduct.id, qty);
      const newStock = selectedProduct.stock + qty;
      const message =
        voiceLang === 'hi'
          ? `${selectedProduct.name} का स्टॉक ${qty} बढ़ा दिया। अब ${newStock} यूनिट हैं।`
          : `Added ${qty} units to ${selectedProduct.name}. Stock is now ${newStock} units.`;
      setReply({
        display: message,
        spoken:
          voiceLang === 'hi'
            ? `${selectedProduct.name} का स्टॉक ${qty} बढ़ा दिया। अब ${newStock} यूनिट हैं।`
            : `Added ${qty} units to ${selectedProduct.name}. Stock is now ${newStock} units.`,
      });
      finishSave(message);
      return;
    }
  };

  const finishSave = (message: string) => {
    setSaving(false);
    setStage('saved');
    showToast(message, 'success');
  };

  useEffect(() => {
    if (stage === 'saved' && reply && data.settings.voiceReplies) {
      speak(reply.spoken, voiceLang);
    }
  }, [stage, reply, data.settings.voiceReplies, voiceLang]);

  const intentBadge = (() => {
    if (!parsed) return null;
    switch (parsed.type) {
      case 'sale':
        return { label: t('voice.saleLabel'), tone: 'primary' as const };
      case 'credit':
        return { label: t('voice.creditLabel'), tone: 'amber' as const };
      case 'payment':
        return { label: t('voice.paymentLabel'), tone: 'green' as const };
      case 'expense':
        return { label: t('voice.expenseLabel'), tone: 'red' as const };
      case 'stock':
        return { label: t('voice.stockLabel'), tone: 'purple' as const };
      case 'query_sales':
      case 'query_pending':
        return { label: t('voice.queryLabel'), tone: 'primary' as const };
      default:
        return null;
    }
  })();

  const examples = VOICE_EXAMPLES.map((e) => e[voiceLang]);

  return (
    <ModalSheet
      visible={visible}
      onClose={onClose}
      title={t('voice.title')}
      subtitle={t('voice.subtitle')}
      icon={<Sparkles size={20} color={colors.primary} />}
      maxWidth={580}
    >
      <View style={styles.langRow}>
        <Segmented
          compact
          options={[
            { label: 'हिंदी', value: 'hi' as const },
            { label: 'English', value: 'en' as const },
          ]}
          value={voiceLang}
          onChange={(value) => {
            setVoiceLang(value);
            if (listening) stop();
          }}
        />
        {intentBadge ? (
          <Badge label={intentBadge.label} tone={intentBadge.tone} />
        ) : (
          <Badge
            label={voiceLang === 'hi' ? 'हिंदी · English' : 'Hindi · English'}
            tone="neutral"
          />
        )}
      </View>

      {stage === 'idle' ? (
        <>
          <View style={styles.micArea}>
            <MicButton
              size={86}
              listening={listening}
              onPress={handleMic}
              muted={!supported}
            />
            <Text style={[styles.micStatus, { color: colors.text }]}>
              {listening
                ? t('voice.listening')
                : supported
                  ? t('voice.tapToSpeak')
                  : t('voice.typeCommand')}
            </Text>
            <Text style={[styles.micHint, { color: colors.muted }]}>
              {listening ? t('voice.speakNow') : t('voice.listeningTip')}
            </Text>
          </View>

          {listening ? (
            <View
              style={[
                styles.transcriptCard,
                { backgroundColor: colors.primarySoft, borderColor: colors.primary + '33' },
              ]}
            >
              <Text style={[styles.transcriptText, { color: colors.primary }]}>
                {transcript || t('voice.listeningHint')}
              </Text>
            </View>
          ) : null}

          {!supported ? (
            <View
              style={[
                styles.notice,
                { backgroundColor: colors.amberSoft, borderColor: colors.amber + '33' },
              ]}
            >
              <TriangleAlert size={16} color={colors.amber} />
              <Text style={[styles.noticeText, { color: colors.amber }]}>
                {t('voice.micUnsupported')}
              </Text>
            </View>
          ) : null}

          {error ? (
            <View
              style={[
                styles.notice,
                { backgroundColor: colors.redSoft, borderColor: colors.red + '33' },
              ]}
            >
              <TriangleAlert size={16} color={colors.red} />
              <Text style={[styles.noticeText, { color: colors.red }]}>{error}</Text>
            </View>
          ) : null}

          <Input
            value={manualText}
            onChangeText={setManualText}
            placeholder={t('voice.commandPlaceholder')}
            label={t('voice.typeCommand')}
            onSubmitEditing={() => processCommand(manualText)}
            returnKeyType="send"
            rightElement={
              <Pressable
                onPress={() => processCommand(manualText)}
                style={({ pressed }) => [
                  styles.sendButton,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.8 : 1 },
                ]}
              >
                <Send size={15} color="#FFFFFF" />
              </Pressable>
            }
          />

          <Text style={[styles.examplesTitle, { color: colors.muted }]}>
            {t('voice.examples')}
          </Text>
          <View style={styles.examples}>
            {examples.map((example) => (
              <Chip
                key={example}
                label={example}
                small
                onPress={() => {
                  setManualText(example);
                  processCommand(example);
                }}
              />
            ))}
          </View>
        </>
      ) : null}

      {stage === 'review' && parsed ? (
        <View>
          <Text style={[styles.reviewTitle, { color: colors.muted }]}>
            {t('voice.detected')}
          </Text>
          <View
            style={[
              styles.reviewCard,
              { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
            ]}
          >
            <View style={styles.reviewAmountRow}>
              <View>
                <Text style={[styles.reviewAmountLabel, { color: colors.muted }]}>
                  {parsed.type === 'stock' ? t('voice.quantity') : t('voice.amountLabel')}
                </Text>
                {parsed.type === 'stock' ? (
                  <Text style={[styles.reviewAmount, { color: colors.text }]}>
                    {qtyText || '0'}
                  </Text>
                ) : (
                  <Text style={[styles.reviewAmount, { color: colors.text }]}>
                    {formatCurrency(parseAmount(amountText) || 0)}
                  </Text>
                )}
              </View>
              <View
                style={[
                  styles.reviewIcon,
                  {
                    backgroundColor:
                      colorForTone(colors, intentBadge?.tone ?? 'primary') + '1A',
                  },
                ]}
              >
                {parsed.type === 'sale' ? (
                  <Banknote size={22} color={colors.primary} />
                ) : parsed.type === 'credit' ? (
                  <ArrowUpRight size={22} color={colors.amber} />
                ) : parsed.type === 'payment' ? (
                  <ArrowDownLeft size={22} color={colors.green} />
                ) : parsed.type === 'expense' ? (
                  <Receipt size={22} color={colors.red} />
                ) : (
                  <Boxes size={22} color={colors.purple} />
                )}
              </View>
            </View>

            {parsed.type === 'sale' ? (
              <>
                <ReviewRow
                  icon={<Package size={15} color={colors.muted} />}
                  label={t('voice.product')}
                  value={
                    saleMatchedProduct?.name ??
                    parsed.productName ??
                    (voiceLang === 'hi' ? 'सामान्य बिक्री' : 'General sale')
                  }
                />
                <ReviewRow
                  icon={<Boxes size={15} color={colors.muted} />}
                  label={t('voice.quantity')}
                  value={String(Math.max(1, Math.round(Number(qtyText) || 1)))}
                />
                <Input
                  label={t('common.amount')}
                  value={amountText}
                  onChangeText={setAmountText}
                  keyboardType="numeric"
                  containerStyle={{ marginTop: 12, marginBottom: 4 }}
                />
                <Text style={[styles.smallNote, { color: colors.muted }]}>
                  {t('sales.stockNote')}
                </Text>
              </>
            ) : null}

            {parsed.type === 'credit' || parsed.type === 'payment' ? (
              <>
                <Text style={[styles.pickerLabel, { color: colors.textSecondary }]}>
                  {t('voice.customer')}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  {data.customers.map((customer) => (
                    <Chip
                      key={customer.id}
                      label={customer.name}
                      small
                      selected={customer.id === customerId}
                      onPress={() => setCustomerId(customer.id)}
                    />
                  ))}
                </ScrollView>
                {!customerId && parsed.customerName ? (
                  <Text style={[styles.smallNote, { color: colors.amber }]}>
                    {t('voice.newCustomer')}: {parsed.customerName}
                  </Text>
                ) : null}
                <Input
                  label={t('common.amount')}
                  value={amountText}
                  onChangeText={setAmountText}
                  keyboardType="numeric"
                  containerStyle={{ marginTop: 12, marginBottom: 4 }}
                  hint={
                    parsed.type === 'payment' && customerId
                      ? `${t('customers.balance')}: ${formatCurrency(
                          balances[customerId] ?? 0
                        )}`
                      : undefined
                  }
                />
              </>
            ) : null}

            {parsed.type === 'expense' ? (
              <>
                <Input
                  label={t('common.amount')}
                  value={amountText}
                  onChangeText={setAmountText}
                  keyboardType="numeric"
                  containerStyle={{ marginTop: 10, marginBottom: 10 }}
                />
                <Text style={[styles.pickerLabel, { color: colors.textSecondary }]}>
                  {t('common.category')}
                </Text>
                <View style={styles.chipWrap}>
                  {EXPENSE_CATEGORIES.map((category) => (
                    <Chip
                      key={category}
                      label={expenseCategoryLabel(voiceLang, category)}
                      small
                      selected={expenseCategory === category}
                      onPress={() => setExpenseCategory(category)}
                    />
                  ))}
                </View>
                <Input
                  label={t('expenses.description')}
                  value={expenseDescription}
                  onChangeText={setExpenseDescription}
                  containerStyle={{ marginTop: 10, marginBottom: 2 }}
                />
              </>
            ) : null}

            {parsed.type === 'stock' ? (
              <>
                <Text style={[styles.pickerLabel, { color: colors.textSecondary }]}>
                  {t('voice.product')}
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  {data.products.map((product) => (
                    <Chip
                      key={product.id}
                      label={product.name}
                      small
                      selected={product.id === productId}
                      onPress={() => setProductId(product.id)}
                    />
                  ))}
                </ScrollView>
                {!selectedProduct ? (
                  <View
                    style={[
                      styles.notice,
                      { backgroundColor: colors.amberSoft, borderColor: colors.amber + '33' },
                    ]}
                  >
                    <TriangleAlert size={16} color={colors.amber} />
                    <Text style={[styles.noticeText, { color: colors.amber }]}>
                      {t('voice.productNotFound')}
                    </Text>
                  </View>
                ) : null}
                <Input
                  label={t('voice.quantity')}
                  value={qtyText}
                  onChangeText={setQtyText}
                  keyboardType="numeric"
                  containerStyle={{ marginTop: 12, marginBottom: 4 }}
                  hint={
                    selectedProduct
                      ? `${t('inventory.stock')}: ${selectedProduct.stock} → ${
                          selectedProduct.stock + (Number(qtyText) || 0)
                        }`
                      : undefined
                  }
                />
              </>
            ) : null}

            {error ? (
              <View
                style={[
                  styles.notice,
                  { backgroundColor: colors.redSoft, borderColor: colors.red + '33' },
                ]}
              >
                <TriangleAlert size={16} color={colors.red} />
                <Text style={[styles.noticeText, { color: colors.red }]}>{error}</Text>
              </View>
            ) : null}

            <Text style={[styles.rawCommand, { color: colors.muted }]} numberOfLines={2}>
              “{manualText}”
            </Text>

            <View style={styles.actions}>
              <Button
                label={t('common.cancel')}
                variant="secondary"
                onPress={() => {
                  setStage('idle');
                  setParsed(null);
                  setError(null);
                }}
                style={{ flex: 1 }}
              />
              <Button
                label={t('voice.confirmSave')}
                icon={<CircleCheck size={16} color="#FFFFFF" />}
                onPress={confirm}
                loading={saving}
                style={{ flex: 1.5 }}
              />
            </View>
          </View>
        </View>
      ) : null}

      {stage === 'answer' && reply ? (
        <View>
          <View
            style={[
              styles.answerCard,
              { backgroundColor: colors.primarySoft, borderColor: colors.primary + '22' },
            ]}
          >
            <View style={[styles.answerIcon, { backgroundColor: colors.surface }]}>
              <CircleDollarSign size={24} color={colors.primary} />
            </View>
            <Text style={[styles.answerQuestion, { color: colors.primary }]}>
              {question}
            </Text>
            <Text style={[styles.answerText, { color: colors.text }]}>
              {reply.display}
            </Text>
          </View>
          <View style={styles.actions}>
            <Button
              label={voiceLang === 'hi' ? 'फिर पूछें' : 'Ask again'}
              variant="secondary"
              onPress={() => {
                setStage('idle');
                setParsed(null);
                setReply(null);
              }}
              style={{ flex: 1 }}
            />
            <Button label={t('common.done')} onPress={onClose} style={{ flex: 1 }} />
          </View>
        </View>
      ) : null}

      {stage === 'saved' && reply ? (
        <View style={styles.savedWrap}>
          <View style={[styles.savedIcon, { backgroundColor: colors.greenSoft }]}>
            <CircleCheck size={42} color={colors.green} strokeWidth={2.4} />
          </View>
          <Text style={[styles.savedTitle, { color: colors.text }]}>
            {t('voice.saved')}
          </Text>
          <Text style={[styles.savedMessage, { color: colors.muted }]}>
            {reply.display}
          </Text>
          <Button
            label={t('common.done')}
            variant="success"
            onPress={onClose}
            style={{ marginTop: 20, minWidth: 160 }}
          />
        </View>
      ) : null}

      <View style={styles.footerNote}>
        <User size={12} color={colors.muted} />
        <Text style={[styles.footerText, { color: colors.muted }]}>
          {voiceLang === 'hi'
            ? 'अस्पष्ट कमांड कभी अपने आप सेव नहीं होती — पुष्टि ज़रूरी है।'
            : 'Unclear commands are never saved automatically — you always confirm.'}
        </Text>
      </View>
    </ModalSheet>
  );
}

function ReviewRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.reviewRow}>
      {icon}
      <Text style={[styles.reviewRowLabel, { color: colors.muted }]}>{label}</Text>
      <Text
        style={[styles.reviewRowValue, { color: colors.text }]}
        numberOfLines={2}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  langRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 6,
  },
  micArea: {
    alignItems: 'center',
    paddingTop: 4,
    paddingBottom: 6,
  },
  micStatus: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  micHint: {
    fontSize: 11.5,
    marginTop: 4,
    textAlign: 'center',
    maxWidth: 300,
  },
  transcriptCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
  },
  transcriptText: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    textAlign: 'center',
  },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    borderRadius: 12,
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
  },
  noticeText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 17,
  },
  sendButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  examplesTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 8,
    marginTop: 2,
  },
  examples: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  reviewTitle: {
    fontSize: 11.5,
    fontWeight: '700',
    marginBottom: 8,
  },
  reviewCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
  },
  reviewAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  reviewAmountLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  reviewAmount: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.8,
    marginTop: 1,
  },
  reviewIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 7,
  },
  reviewRowLabel: {
    fontSize: 12,
    fontWeight: '600',
    width: 72,
  },
  reviewRowValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    textAlign: 'right',
  },
  pickerLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 7,
  },
  chipRow: {
    gap: 7,
    paddingRight: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  smallNote: {
    fontSize: 11,
    marginTop: 4,
    lineHeight: 16,
  },
  rawCommand: {
    fontSize: 11.5,
    fontStyle: 'italic',
    marginTop: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  answerCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    alignItems: 'center',
  },
  answerIcon: {
    width: 52,
    height: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  answerQuestion: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    textAlign: 'center',
  },
  answerText: {
    fontSize: 16.5,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 24,
  },
  savedWrap: {
    alignItems: 'center',
    paddingVertical: 18,
  },
  savedIcon: {
    width: 84,
    height: 84,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  savedTitle: {
    fontSize: 19,
    fontWeight: '800',
  },
  savedMessage: {
    fontSize: 13.5,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 20,
    maxWidth: 340,
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    justifyContent: 'center',
    marginTop: 18,
  },
  footerText: {
    fontSize: 10,
    fontWeight: '500',
    flexShrink: 1,
  },
});
