/**
 * DEGRADED DetailsScreen - For Performance Testing
 *
 * This file demonstrates common anti-patterns that cause Key Pressed/Released
 * latency issues in TV apps. These are realistic mistakes developers make.
 *
 * Anti-patterns included:
 * 1. Non-native animations (useNativeDriver: false) - blocks JS thread
 * 2. Synchronous blocking work in focus handlers
 * 3. Inline style computation on every render
 */

import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Pressable,
  Animated,
} from 'react-native';
import type {NativeStackScreenProps} from '@amazon-devices/react-navigation__native-stack';
import type {RootStackParamList} from '../App';

type Props = NativeStackScreenProps<RootStackParamList, 'Details'>;

/**
 * Simulates blocking work that might happen in a real app:
 * - Checking user entitlements
 * - Reading from local storage
 * - Processing analytics data
 * 
 * Uses a more intensive blocking pattern to ensure JS thread is blocked.
 */
const simulateBlockingWork = (duration: number) => {
  const start = Date.now();
  let result = 0;
  while (Date.now() - start < duration) {
    // Intensive computation to ensure JS thread is truly blocked
    for (let i = 0; i < 1000; i++) {
      result += Math.sqrt(i) * Math.sin(i);
    }
  }
  // Prevent optimization from removing the loop
  if (result === -999999) console.log(result);
};

const DetailsScreenDegraded = ({route, navigation}: Props) => {
  const {banner, title, description, videoUrl} = route.params;

  // Focus states
  const [playFocused, setPlayFocused] = useState(false);
  const [watchlistFocused, setWatchlistFocused] = useState(false);
  const [backFocused, setBackFocused] = useState(false);

  // Animation values for non-native animations
  const playScaleAnim = useRef(new Animated.Value(1)).current;
  const playOpacityAnim = useRef(new Animated.Value(1)).current;
  const watchlistScaleAnim = useRef(new Animated.Value(1)).current;
  const backScaleAnim = useRef(new Animated.Value(1)).current;

  /**
   * ANTI-PATTERN: Non-native animations + blocking work in focus handler
   *
   * Real scenario: Developer wants a "premium" focus animation with
   * scale + opacity changes, and checks entitlements on focus.
   */
  const handlePlayFocus = () => {
    setPlayFocused(true);

    // BAD: Simulating synchronous entitlement check (100ms)
    // In real apps, this might be reading from AsyncStorage synchronously
    // or processing user subscription data
    simulateBlockingWork(100);

    // BAD: Non-native animations - runs on JS thread, blocking input processing
    Animated.parallel([
      Animated.spring(playScaleAnim, {
        toValue: 1.1,
        useNativeDriver: false, // Blocks JS thread!
        friction: 8,
        tension: 100,
      }),
      Animated.timing(playOpacityAnim, {
        toValue: 0.9,
        duration: 150,
        useNativeDriver: false, // Blocks JS thread!
      }),
    ]).start();
  };

  const handlePlayBlur = () => {
    setPlayFocused(false);

    // BAD: More non-native animations on blur
    Animated.parallel([
      Animated.spring(playScaleAnim, {
        toValue: 1,
        useNativeDriver: false,
        friction: 8,
      }),
      Animated.timing(playOpacityAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  };

  /**
   * ANTI-PATTERN: Blocking work simulating "add to watchlist" preparation
   */
  const handleWatchlistFocus = () => {
    setWatchlistFocused(true);

    // BAD: Simulating synchronous check if item is already in watchlist (40ms)
    simulateBlockingWork(40);

    // BAD: Non-native animation
    Animated.spring(watchlistScaleAnim, {
      toValue: 1.1,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

  const handleWatchlistBlur = () => {
    setWatchlistFocused(false);

    Animated.spring(watchlistScaleAnim, {
      toValue: 1,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

  /**
   * ANTI-PATTERN: Blocking work on back button focus
   */
  const handleBackFocus = () => {
    setBackFocused(true);

    // BAD: Simulating "save state" check before navigation (30ms)
    simulateBlockingWork(30);

    // BAD: Non-native animation
    Animated.spring(backScaleAnim, {
      toValue: 1.1,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

  const handleBackBlur = () => {
    setBackFocused(false);

    Animated.spring(backScaleAnim, {
      toValue: 1,
      useNativeDriver: false,
      friction: 8,
    }).start();
  };

  const handlePlay = () => {
    navigation.navigate('VideoPlayer', {videoUrl});
  };

  const handleAddToWatchlist = () => {
    console.log('Add to Watchlist pressed for:', title);
  };

  // ANTI-PATTERN: Inline style computation on every render
  const getButtonStyle = (isFocused: boolean, baseStyle: object) => [
    styles.button,
    baseStyle,
    isFocused && styles.buttonFocused,
    isFocused && {
      shadowColor: '#fff',
      shadowOffset: {width: 0, height: 0},
      shadowOpacity: 0.8,
      shadowRadius: 10,
    },
  ];

  return (
    <ImageBackground
      source={{uri: banner}}
      style={styles.background}
      resizeMode="cover">
      <View style={styles.overlay}>
        <View style={styles.content}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>

          <View style={styles.buttonContainer}>
            {/* Play Button with non-native animation wrapper */}
            <Animated.View
              style={{
                transform: [{scale: playScaleAnim}],
                opacity: playOpacityAnim,
              }}>
              <Pressable
                style={getButtonStyle(playFocused, styles.playButton)}
                onPress={handlePlay}
                onFocus={handlePlayFocus}
                onBlur={handlePlayBlur}
                hasTVPreferredFocus>
                <Text style={styles.buttonText}>Play</Text>
              </Pressable>
            </Animated.View>

            {/* Watchlist Button */}
            <Animated.View style={{transform: [{scale: watchlistScaleAnim}]}}>
              <Pressable
                style={getButtonStyle(watchlistFocused, styles.watchlistButton)}
                onPress={handleAddToWatchlist}
                onFocus={handleWatchlistFocus}
                onBlur={handleWatchlistBlur}>
                <Text style={styles.buttonText}>Add to Watchlist</Text>
              </Pressable>
            </Animated.View>

            {/* Back Button */}
            <Animated.View style={{transform: [{scale: backScaleAnim}]}}>
              <Pressable
                style={getButtonStyle(backFocused, styles.backButton)}
                onPress={() => navigation.goBack()}
                onFocus={handleBackFocus}
                onBlur={handleBackBlur}>
                <Text style={styles.buttonText}>Back</Text>
              </Pressable>
            </Animated.View>
          </View>
        </View>
      </View>
    </ImageBackground>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    paddingHorizontal: 80,
  },
  content: {
    maxWidth: 1200,
  },
  title: {
    color: '#fff',
    fontSize: 72,
    fontWeight: 'bold',
    marginBottom: 30,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 2, height: 2},
    textShadowRadius: 4,
  },
  description: {
    color: '#fff',
    fontSize: 32,
    lineHeight: 48,
    marginBottom: 50,
    textShadowColor: 'rgba(0, 0, 0, 0.8)',
    textShadowOffset: {width: 1, height: 1},
    textShadowRadius: 3,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 20,
  },
  button: {
    paddingHorizontal: 40,
    paddingVertical: 20,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  playButton: {
    backgroundColor: '#1DB954',
  },
  watchlistButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  backButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  buttonFocused: {
    borderColor: '#fff',
    borderWidth: 3,
  },
  buttonText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
});

export default DetailsScreenDegraded;
