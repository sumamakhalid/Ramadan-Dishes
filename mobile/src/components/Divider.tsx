import React from 'react';
import { StyleSheet, View } from 'react-native';
import { makeStyles, spacing } from '@/theme';
import { AppText } from './AppText';
import { Row } from './Row';

/** Horizontal rule with an optional centred label, e.g. "or". */
export function Divider({ label }: { label?: string }) {
  const styles = useStyles();
  return (
    <Row gap={spacing.md} style={styles.row}>
      <View style={styles.line} />
      {label ? (
        <AppText variant="bodySmall" color="muted">
          {label}
        </AppText>
      ) : null}
      <View style={styles.line} />
    </Row>
  );
}

const useStyles = makeStyles(colors => ({
  row: { marginVertical: spacing.lg },
  line: { flex: 1, height: StyleSheet.hairlineWidth * 2, backgroundColor: colors.border },
}));
