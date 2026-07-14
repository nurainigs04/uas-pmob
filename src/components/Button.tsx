import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
} from 'react-native';
import { colors } from '../constants/theme';
import { typography, radius, spacing } from '../constants/theme';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const containerStyles: ViewStyle[] = [styles.base];
  if (variant === 'primary') containerStyles.push(styles.primary);
  if (variant === 'secondary') containerStyles.push(styles.secondary);
  if (variant === 'ghost') containerStyles.push(styles.ghost);
  if (isDisabled) containerStyles.push(styles.disabled);

  const labelStyles: TextStyle[] = [styles.label];
  if (variant === 'primary') labelStyles.push(styles.primaryLabel);
  if (variant === 'secondary') labelStyles.push(styles.secondaryLabel);
  if (variant === 'ghost') labelStyles.push(styles.ghostLabel);
  if (isDisabled) labelStyles.push(styles.disabledLabel);

  return (
    <TouchableOpacity
      style={[...containerStyles, style]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.7}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'primary' ? colors.white : colors.primary}
          size="small"
        />
      ) : (
        <Text style={[...labelStyles, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    ...typography.button,
  },
  primaryLabel: {
    color: colors.white,
  },
  secondaryLabel: {
    color: colors.primary,
  },
  ghostLabel: {
    color: colors.textSecondary,
  },
  disabledLabel: {
    color: colors.textMuted,
  },
});
