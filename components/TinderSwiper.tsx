import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import TinderCard, { CardData } from './TinderCard';

// Base cards data
const BASE_CARDS = [
  { title: 'Card 1', image: 'mountain', color: '#1e3a5f' },
  { title: 'Card 2', image: 'leopard', color: '#8B4513' },
  { title: 'Card 3', image: 'sunset', color: '#c44536' },
];

const TinderSwiper: React.FC = () => {
  // Counter for unique IDs
  const idCounterRef = useRef(1);

  // Generate a card with unique ID
  const createCard = useCallback((baseIndex: number): CardData => {
    const baseCard = BASE_CARDS[baseIndex];
    const uniqueId = idCounterRef.current++;
    return {
      id: uniqueId,
      title: baseCard.title,
      image: baseCard.image,
      color: baseCard.color,
    };
  }, []);

  // Generate initial queue
  const generateInitialQueue = useCallback((): CardData[] => {
    const queue: CardData[] = [];
    // Create 6 cards (2 full cycles)
    for (let i = 0; i < 6; i++) {
      queue.push(createCard(i % 3));
    }
    return queue;
  }, [createCard]);

  const [cards, setCards] = useState<CardData[]>(() => generateInitialQueue());

  // Track which base card index we're on
  const currentBaseIndexRef = useRef(0);

  const handleSwipe = useCallback(() => {
    setCards((prev: CardData[]) => {
      // Remove first card
      const newCards = prev.slice(1);

      // Add next card to the end
      const nextBaseIndex = currentBaseIndexRef.current % 3;
      const newCard = createCard(nextBaseIndex);
      currentBaseIndexRef.current += 1;

      return [...newCards, newCard];
    });
  }, [createCard]);

  // Get visible cards (show max 3)
  const visibleCards = cards.slice(0, 3);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Tinder Cards</Text>
        <Text style={styles.subtitle}>
          ← Swipe left for ✕ • Swipe right for ❤️ →
        </Text>
      </View>

      {/* Card Stack Container */}
      <View style={styles.cardContainer}>
        {/* Render cards in reverse order so the first card is on top */}
        {visibleCards
          .slice()
          .reverse()
          .map((card: CardData, reversedIndex: number) => {
            const actualIndex = visibleCards.length - 1 - reversedIndex;
            return (
              <TinderCard
                key={card.id}
                card={card}
                index={actualIndex}
                totalCards={visibleCards.length}
                isTop={actualIndex === 0}
                onSwipe={handleSwipe}
              />
            );
          })}
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>Swipe to continue</Text>
      </View>
    </View>
  );
};

export default TinderSwiper;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 16,
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1f2937',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 6,
  },
  cardContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingBottom: 36,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 15,
    color: '#6b7280',
    fontWeight: '500',
  },
});
