import React from 'react';
import { Dimensions, Image, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
    Easing,
    interpolate,
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;
const CARD_HEIGHT = height * 0.55;
const SWIPE_THRESHOLD = width * 0.25;

export interface CardData {
  id: number;
  title: string;
  image: string;
  color: string;
}

interface TinderCardProps {
  card: CardData;
  index: number;
  totalCards: number;
  isTop: boolean;
  onSwipe: (direction: 'left' | 'right') => void;
}

const TinderCard: React.FC<TinderCardProps> = ({
  card,
  index,
  totalCards,
  isTop,
  onSwipe,
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  // Reset position when card changes or becomes top
  React.useEffect(() => {
    translateX.value = 0;
    translateY.value = 0;
  }, [card.id, isTop, translateX, translateY]);

  const handleSwipe = (direction: 'left' | 'right') => {
    onSwipe(direction);
  };

  const panGesture = React.useMemo(
    () =>
      Gesture.Pan()
        .onStart(() => {
          // Ensure we can start the gesture
        })
        .onUpdate((event) => {
          if (isTop) {
            translateX.value = event.translationX;
            translateY.value = event.translationY * 0.5;
          }
        })
        .onEnd(() => {
          if (!isTop) return;
          
          if (translateX.value > SWIPE_THRESHOLD) {
            // Swiped RIGHT → LOVE (Heart icon)
            translateX.value = withTiming(
              width * 1.5,
              { duration: 300, easing: Easing.ease },
              () => {
                runOnJS(handleSwipe)('right');
              }
            );
          } else if (translateX.value < -SWIPE_THRESHOLD) {
            // Swiped LEFT → DELETE (X icon)
            translateX.value = withTiming(
              -width * 1.5,
              { duration: 300, easing: Easing.ease },
              () => {
                runOnJS(handleSwipe)('left');
              }
            );
          } else {
            translateX.value = withSpring(0, { damping: 15, stiffness: 150 });
            translateY.value = withSpring(0, { damping: 15, stiffness: 150 });
          }
        }),
    [isTop, translateX, translateY]
  );

  const cardAnimatedStyle = useAnimatedStyle(() => {
    // Only animate top card
    if (!isTop) {
      // Static positioning for cards behind - no animation
      const scale = 1 - index * 0.05;
      const translateYOffset = index * 10;
      return {
        transform: [
          { translateX: 0 },
          { translateY: translateYOffset },
          { rotate: '0deg' },
          { scale },
        ],
      };
    }

    // Top card animation
    const rotate = interpolate(
      translateX.value,
      [-width, 0, width],
      [-25, 0, 25]
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
        { scale: 1 },
      ],
    };
  });

  // Heart icon (LOVE) - appears on RIGHT swipe - positioned at top center
  const heartStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD * 0.5, SWIPE_THRESHOLD * 1.2],
      [0, 0.8, 1]
    );
    const scale = interpolate(
      translateX.value,
      [0, SWIPE_THRESHOLD * 0.5, SWIPE_THRESHOLD * 1.2],
      [0.5, 1, 1.15]
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  // X/Delete icon - appears on LEFT swipe - positioned at top center
  const deleteStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD * 1.2, -SWIPE_THRESHOLD * 0.5, 0],
      [1, 0.8, 0]
    );
    const scale = interpolate(
      translateX.value,
      [-SWIPE_THRESHOLD * 1.2, -SWIPE_THRESHOLD * 0.5, 0],
      [1.15, 1, 0.5]
    );

    return {
      opacity,
      transform: [{ scale }],
    };
  });

  // Helper function to get placeholder images
  const getImageUrl = (type: string): string => {
    const images: { [key: string]: string } = {
      mountain: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800&h=1200&fit=crop',
      leopard: 'https://images.unsplash.com/photo-1456926631375-92c8ce872def?w=800&h=1200&fit=crop',
      sunset: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=800&h=1200&fit=crop',
      ocean: 'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=1200&fit=crop',
      forest: 'https://images.unsplash.com/photo-1448375240586-882707db888b?w=800&h=1200&fit=crop',
    };
    return images[type] || images.mountain;
  };

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View
        style={[
          styles.card,
          cardAnimatedStyle,
          {
            zIndex: totalCards - index,
            backgroundColor: card.color || '#1a365d',
          },
        ]}
      >
        {/* Card Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: getImageUrl(card.image) }}
            style={styles.cardImage}
            resizeMode="cover"
          />
          {/* Gradient overlay at bottom for text readability */}
          <View style={styles.gradientOverlay} />
        </View>

        {/* Heart Icon (LOVE) - appears on RIGHT swipe - TOP RIGHT corner */}
        <Animated.View style={[styles.heartIconContainer, heartStyle]}>
          <Text style={styles.heartIcon}>❤️</Text>
        </Animated.View>

        {/* X/Delete Icon - appears on LEFT swipe - TOP LEFT corner */}
        <Animated.View style={[styles.deleteIconContainer, deleteStyle]}>
          <Text style={styles.deleteIcon}>✕</Text>
        </Animated.View>

        {/* Card Title at bottom */}
        <View style={styles.cardContent}>
          <Text style={styles.cardTitle}>{card.title}</Text>
        </View>
      </Animated.View>
    </GestureDetector>
  );
};

export default TinderCard;

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  imageContainer: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  gradientOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'transparent',
    // Simulating gradient with multiple layers
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  heartIconContainer: {
    position: 'absolute',
    top: 20,
    left: 20,
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
    height: 50,
  },
  deleteIconContainer: {
    position: 'absolute',
    top: 20,
    right: 20,
    justifyContent: 'center',
    alignItems: 'center',
    width: 50,
    height: 50,
  },
  heartIcon: {
    fontSize: 32,
  },
  deleteIcon: {
    fontSize: 32,
    color: '#EF4444',
    fontWeight: 'bold',
  },
  cardContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 24,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
