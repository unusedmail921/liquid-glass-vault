import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  Text,
  Pressable,
  Platform,
  ViewStyle,
  StyleProp,
  TextInputProps,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Eye, EyeOff, XCircle } from 'lucide-react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../../theme/ThemeContext';

interface GlassInputProps extends Omit<TextInputProps, 'style'> {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  isPassword?: boolean;
  style?: StyleProp<ViewStyle>;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  allowClear?: boolean;
}

export const GlassInput: React.FC<GlassInputProps> = ({
  label,
  value,
  onChangeText,
  isPassword = false,
  style,
  error,
  helperText,
  leftIcon,
  allowClear = true,
  ...textInputProps
}) => {
  const { colors, typography, reduceTransparency, reduceMotion } = useTheme();
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Floating label animation: 0 = unfloated (placeholder), 1 = floated (top label)
  const isFloated = isFocused || value.length > 0;
  const focusAnim = useSharedValue(isFloated ? 1 : 0);

  React.useEffect(() => {
    if (reduceMotion) {
      focusAnim.value = isFloated ? 1 : 0;
    } else {
      focusAnim.value = withTiming(isFloated ? 1 : 0, { duration: 180 });
    }
  }, [isFloated, reduceMotion]);

  const labelAnimatedStyle = useAnimatedStyle(() => {
    const translateY = interpolate(focusAnim.value, [0, 1], [0, -14]);
    const fontSize = interpolate(focusAnim.value, [0, 1], [15, 11]);
    return {
      transform: [{ translateY }],
      fontSize,
    };
  });

  const togglePasswordVisibility = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    setShowPassword(prev => !prev);
  };

  const handleClear = () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {}
    onChangeText('');
  };

  const borderColor = error
    ? colors.destructive
    : isFocused
    ? colors.accent
    : reduceTransparency
    ? colors.solidBorder
    : colors.glassBorder;

  return (
    <View style={[styles.wrapper, style]}>
      <View
        style={[
          styles.container,
          {
            backgroundColor: reduceTransparency ? colors.solidSurface : colors.inputBackground,
            borderColor,
            shadowColor: isFocused ? colors.accent : '#000',
            shadowOpacity: isFocused ? 0.25 : 0.05,
            shadowRadius: isFocused ? 12 : 4,
          },
        ]}
      >
        {/* Frosted glass blur background */}
        {!reduceTransparency && (
          <BlurView
            intensity={40}
            tint={colors.glassTint}
            style={StyleSheet.absoluteFill}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          />
        )}

        {/* Left Icon if provided */}
        {leftIcon && <View style={styles.leftIconContainer}>{leftIcon}</View>}

        {/* Floating Label & Text Input Stack */}
        <View style={styles.inputArea}>
          <Animated.Text
            style={[
              styles.floatingLabel,
              {
                color: error
                  ? colors.destructive
                  : isFocused
                  ? colors.accent
                  : colors.textSecondary,
              },
              labelAnimatedStyle,
            ]}
            pointerEvents="none"
          >
            {label}
          </Animated.Text>

          <TextInput
            {...textInputProps}
            value={value}
            onChangeText={onChangeText}
            onFocus={e => {
              setIsFocused(true);
              textInputProps.onFocus?.(e);
            }}
            onBlur={e => {
              setIsFocused(false);
              textInputProps.onBlur?.(e);
            }}
            secureTextEntry={isPassword && !showPassword}
            style={[
              styles.textInput,
              {
                color: colors.textPrimary,
                paddingTop: isFloated ? 14 : 0,
              },
            ]}
            placeholderTextColor="transparent" // label acts as placeholder
          />
        </View>

        {/* Clear Button */}
        {allowClear && value.length > 0 && !isPassword && (
          <Pressable
            onPress={handleClear}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel={`Clear ${label}`}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <XCircle size={18} color={colors.textTertiary} />
          </Pressable>
        )}

        {/* Show/Hide Password Eye Icon */}
        {isPassword && (
          <Pressable
            onPress={togglePasswordVisibility}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            {showPassword ? (
              <EyeOff size={20} color={colors.accent} />
            ) : (
              <Eye size={20} color={colors.textSecondary} />
            )}
          </Pressable>
        )}
      </View>

      {/* Helper or Error Message */}
      {(error || helperText) && (
        <Text
          style={[
            typography.caption,
            styles.helperText,
            { color: error ? colors.destructive : colors.textTertiary },
          ]}
        >
          {error || helperText}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginVertical: 6,
    width: '100%',
  },
  container: {
    minHeight: 56,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    overflow: 'hidden',
    position: 'relative',
    shadowOffset: { width: 0, height: 4 },
  },
  leftIconContainer: {
    marginRight: 10,
    justifyContent: 'center',
  },
  inputArea: {
    flex: 1,
    justifyContent: 'center',
    height: 54,
    position: 'relative',
  },
  floatingLabel: {
    position: 'absolute',
    left: 0,
    fontWeight: '500',
    zIndex: 1,
  },
  textInput: {
    fontSize: 16,
    height: '100%',
    padding: 0,
    margin: 0,
    fontWeight: '400',
  },
  iconButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  helperText: {
    marginTop: 4,
    marginLeft: 6,
  },
});
