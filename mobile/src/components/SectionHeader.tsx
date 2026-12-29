import React from 'react';
import { StyleSheet } from 'react-native';
import { spacing } from '@/theme';
import { AppText } from './AppText';
import { Row } from './Row';
import { TextLink } from './TextLink';

/** Section title with an optional "See all"-style link at the reading end. */
export function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <Row justify="space-between" gap={spacing.md} style={styles.row}>
      <AppText variant="h2" style={styles.title}>
        {title}
      </AppText>
      {actionLabel && onAction ? <TextLink label={actionLabel} onPress={onAction} /> : null}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: { marginTop: spacing.xxxl, marginBottom: spacing.lg },
  title: { flexShrink: 1 },
});
