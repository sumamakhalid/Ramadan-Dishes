import React, { useRef } from 'react';
import { Animated, Pressable, StyleProp, ViewStyle } from 'react-native';
import { Heart } from 'lucide-react-native';
import { useTranslation } from 'react-i18next';
import { useIsFavorite, useToggleFavorite } from '@/hooks/api';
import { useAuthStore } from '@/store/authStore';
import { useLoginPromptStore } from '@/store/loginPromptStore';
import { HIT_SLOP, makeStyles, useColors } from '@/theme';
import { haptics } from '@/utils/haptics';
import { Icon } from './Icon';

interface FavoriteButtonProps {
  dishId: number;
  /** 'floating' = white circle over an image; 'plain' = just the icon. */
  variant?: 'floating' | 'plain';
  size?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Heart toggle that reads and writes the shared favorite-IDs cache, so every
 * card and screen showing the same dish stays in sync. Guests get the login prompt.
 */
export function FavoriteButton({ dishId, variant = 'floating', size = 20, style, testID }: FavoriteButtonProps) {
  const styles = useStyles();
  const colors = useColors();
  const { t } = useTranslation();
  const loggedIn = useAuthStore(s => s.status === 'authenticated');
  const isFavorite = useIsFavorite(dishId);
  const { toggle } = useToggleFavorite();

  const scale = useRef(new Animated.Value(1)).current;

  const onPress = () => {
    if (!loggedIn) {
      useLoginPromptStore.getState().open();
      return;
    }
    if (!isFavorite) {
      // Pop when a dish is added.
      haptics.light();
      scale.setValue(0.6);
      Animated.spring(scale, { toValue: 1, friction: 3, tension: 160, useNativeDriver: true }).start();
    }
    toggle(dishId, isFavorite);
  };

  return (
    <Pressable
      onPress={onPress}
      hitSlop={HIT_SLOP}
      accessibilityRole="button"
      accessibilityState={{ selected: isFavorite }}
      accessibilityLabel={isFavorite ? t('recipe.removeFromFavorites') : t('recipe.addToFavorites')}
      testID={testID ?? `favorite-${dishId}`}
      style={({ pressed }) => [
        variant === 'floating' && [
          styles.floating,
          { width: size * 2.1, height: size * 2.1, borderRadius: size * 1.05 },
        ],
        pressed && styles.pressed,
        style,
      ]}>
      <Animated.View style={{ transform: [{ scale }] }}>
        <Icon
          icon={Heart}
          size={size}
          color={isFavorite ? colors.primary : colors.text}
          fill={isFavorite ? colors.primary : undefined}
        />
      </Animated.View>
    </Pressable>
  );
}

const useStyles = makeStyles(colors => ({
  floating: { backgroundColor: colors.floatingSurface, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 0.9 }] },
}));
