import React from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { HIT_SLOP, spacing } from '@/theme';
import { AppText } from './AppText';
import { Row } from './Row';

interface TextLinkProps {
  label: string;
  onPress: () => void;
  /** Plain text shown before the link, e.g. "Don't have an account?" */
  prefix?: string;
  testID?: string;
  disabled?: boolean;
  /** On a coloured block: that block's text colour. */
  tint?: string;
}

/** Inline text link; with a prefix it reads "Prefix  Link". */
export function TextLink({ label, onPress, prefix, testID, disabled, tint }: TextLinkProps) {
  const link = (
    <Pressable onPress={onPress} hitSlop={HIT_SLOP} accessibilityRole="link" testID={testID} disabled={disabled}>
      <AppText
        variant="label"
        weight="bold"
        color={disabled ? 'muted' : 'primary'}
        style={tint ? { color: tint } : undefined}>
        {label}
      </AppText>
    </Pressable>
  );

  if (!prefix) {
    return link;
  }

  return (
    <Row gap={spacing.xs} wrap justify="center" style={styles.row}>
      <AppText variant="label" weight="regular" color="textSecondary">
        {prefix}
      </AppText>
      {link}
    </Row>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: 'center' },
});
