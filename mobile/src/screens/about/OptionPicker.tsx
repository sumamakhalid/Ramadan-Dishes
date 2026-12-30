import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Check, ChevronDown, Search, X } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { AppText, Emoji, EmptyState, Icon, Input, Row } from '@/components';
import { HIT_SLOP, makeStyles, radius, spacing, useColors } from '@/theme';

export interface PickerOption {
  id: string;
  label: string;
  emoji: string;
}

interface OptionPickerProps {
  label: string;
  placeholder: string;
  options: PickerOption[];
  value?: string;
  onChange: (id?: string) => void;
  searchable?: boolean;
  /** Leaves out "Prefer not to say". */
  required?: boolean;
  testID: string;
}

/** A field that opens a full-screen list to pick one option from, or none. */
export function OptionPicker({
  label,
  placeholder,
  options,
  value,
  onChange,
  searchable,
  required,
  testID,
}: OptionPickerProps) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const selected = options.find(option => option.id === value);

  const shown = useMemo(() => {
    const text = query.trim().toLowerCase();
    return text ? options.filter(option => option.label.toLowerCase().includes(text)) : options;
  }, [options, query]);

  const close = () => {
    setOpen(false);
    setQuery('');
  };
  const pick = (id?: string) => {
    onChange(id);
    close();
  };

  return (
    <View>
      <AppText variant="h3" style={styles.label}>
        {label}
      </AppText>
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        style={({ pressed }) => [styles.field, pressed && styles.pressed]}
        testID={testID}>
        <Row gap={spacing.sm}>
          {selected ? <Emoji style={styles.emoji}>{selected.emoji}</Emoji> : null}
          <AppText variant="body" color={selected ? 'text' : 'muted'} style={styles.flex} numberOfLines={1}>
            {selected?.label ?? placeholder}
          </AppText>
          <Icon icon={ChevronDown} size={20} color={colors.muted} />
        </Row>
      </Pressable>

      <Modal visible={open} animationType="slide" onRequestClose={close} statusBarTranslucent navigationBarTranslucent>
        <SafeAreaProvider>
          <SafeAreaView style={styles.root} testID={`${testID}-list`}>
            <Row gap={spacing.md} style={styles.header}>
              <AppText variant="h2" style={styles.flex} accessibilityRole="header">
                {placeholder}
              </AppText>
              <Pressable
                onPress={close}
                hitSlop={HIT_SLOP}
                accessibilityRole="button"
                accessibilityLabel={t('common.close')}
                testID={`${testID}-close`}>
                <Icon icon={X} />
              </Pressable>
            </Row>
            {searchable ? (
              <View style={styles.search}>
                <Input
                  icon={Search}
                  value={query}
                  onChangeText={setQuery}
                  placeholder={t('aboutYou.search')}
                  autoCorrect={false}
                  testID={`${testID}-search`}
                />
              </View>
            ) : null}
            <FlatList
              data={shown}
              keyExtractor={option => option.id}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={20}
              contentContainerStyle={styles.list}
              ListHeaderComponent={
                query || required ? undefined : (
                  <OptionRow
                    label={t('aboutYou.notSaid')}
                    emoji="🤐"
                    onPress={() => pick(undefined)}
                    testID="option-none"
                  />
                )
              }
              ListEmptyComponent={<EmptyState title={t('aboutYou.noResults')} />}
              renderItem={({ item }) => (
                <OptionRow
                  label={item.label}
                  emoji={item.emoji}
                  selected={item.id === value}
                  onPress={() => pick(item.id)}
                  testID={`option-${item.id}`}
                />
              )}
            />
          </SafeAreaView>
        </SafeAreaProvider>
      </Modal>
    </View>
  );
}

interface OptionRowProps {
  label: string;
  emoji: string;
  selected?: boolean;
  onPress: () => void;
  testID: string;
}

function OptionRow({ label, emoji, selected = false, onPress, testID }: OptionRowProps) {
  const styles = useStyles();
  const colors = useColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [styles.option, pressed && styles.pressed]}
      testID={testID}>
      <Row gap={spacing.md}>
        <Emoji style={styles.emojiBig}>{emoji}</Emoji>
        <AppText variant="body" weight={selected ? 'semibold' : 'regular'} style={styles.flex}>
          {label}
        </AppText>
        {selected ? <Icon icon={Check} size={20} color={colors.primary} /> : null}
      </Row>
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  flex: { flex: 1 },
  label: { marginBottom: spacing.sm },
  field: {
    minHeight: 56,
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    paddingHorizontal: spacing.lg,
  },
  pressed: { opacity: 0.7 },
  emoji: { fontSize: 16, lineHeight: 22, color: colors.text },
  emojiBig: { fontSize: 21, lineHeight: 28, color: colors.text },
  root: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.xl, minHeight: 64 },
  search: { paddingHorizontal: spacing.xl, paddingBottom: spacing.sm },
  list: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  option: { minHeight: 56, justifyContent: 'center' },
}));
