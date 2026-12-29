import React, { useRef } from 'react';
import { Animated, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import FastImage, { FastImageProps } from '@d11/react-native-fast-image';
import { makeStyles } from '@/theme';
import { resolveImageUrl } from '@/utils/imageUrl';

interface CachedImageProps {
  uri: string | null | undefined;
  style?: StyleProp<ViewStyle>;
  resizeMode?: 'cover' | 'contain';
  priority?: 'low' | 'normal' | 'high';
  testID?: string;
}

const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);

/**
 * Disk-cached remote image (FastImage) on a grey placeholder that fades in
 * once loaded. FastImage still declares its own ImageStyle type, which no
 * longer matches React Native 0.88's, so the cast lives here.
 */
export function CachedImage({
  uri: rawUri,
  style,
  resizeMode = 'cover',
  priority = 'normal',
  testID,
}: CachedImageProps) {
  const styles = useStyles();
  const uri = resolveImageUrl(rawUri);
  const opacity = useRef(new Animated.Value(0)).current;

  return (
    <View style={[styles.placeholder, style]} testID={testID}>
      {uri ? (
        <AnimatedFastImage
          source={{ uri, priority: FastImage.priority[priority] }}
          style={
            [StyleSheet.absoluteFill as FastImageProps['style'], { opacity }] as unknown as FastImageProps['style']
          }
          resizeMode={FastImage.resizeMode[resizeMode]}
          onLoad={() => Animated.timing(opacity, { toValue: 1, duration: 250, useNativeDriver: true }).start()}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(colors => ({
  placeholder: { backgroundColor: colors.surfaceMuted, overflow: 'hidden' },
}));
