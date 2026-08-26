import * as React from "react";
import { View, ScrollView, TouchableOpacity, StyleSheet, LayoutChangeEvent, NativeSyntheticEvent, NativeScrollEvent } from "react-native";
import { ArrowLeft, ArrowRight } from "lucide-react-native";

interface CarouselContextProps {
  scrollPrev: () => void;
  scrollNext: () => void;
  canScrollPrev: boolean;
  canScrollNext: boolean;
}

const CarouselContext = React.createContext<CarouselContextProps | null>(null);

function useCarousel() {
  const context = React.useContext(CarouselContext);
  if (!context) {
    throw new Error("useCarousel must be used within a <Carousel />");
  }
  return context;
}

interface CarouselProps {
  children: React.ReactNode;
  style?: any;
}

const Carousel = ({ children, style }: CarouselProps) => {
  const scrollViewRef = React.useRef<ScrollView>(null);
  const [contentWidth, setContentWidth] = React.useState(0);
  const [layoutWidth, setLayoutWidth] = React.useState(0);
  const [scrollX, setScrollX] = React.useState(0);

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollX(event.nativeEvent.contentOffset.x);
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    setLayoutWidth(event.nativeEvent.layout.width);
  };

  const handleContentSizeChange = (w: number) => {
    setContentWidth(w);
  };

  const scrollPrev = () => {
    if (layoutWidth > 0) {
      scrollViewRef.current?.scrollTo({
        x: Math.max(0, scrollX - layoutWidth),
        animated: true,
      });
    }
  };

  const scrollNext = () => {
    if (layoutWidth > 0) {
      scrollViewRef.current?.scrollTo({
        x: Math.min(contentWidth - layoutWidth, scrollX + layoutWidth),
        animated: true,
      });
    }
  };

  const canScrollPrev = scrollX > 0;
  const canScrollNext = scrollX < contentWidth - layoutWidth - 1; // Tolerance

  return (
    <CarouselContext.Provider
      value={{
        scrollPrev,
        scrollNext,
        canScrollPrev,
        canScrollNext,
      }}
    >
      <View style={[styles.carousel, style]} onLayout={handleLayout}>
        <ScrollView
          ref={scrollViewRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          onContentSizeChange={handleContentSizeChange}
          contentContainerStyle={styles.contentContainer}
        >
          {children}
        </ScrollView>
      </View>
    </CarouselContext.Provider>
  );
};

const CarouselContent = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  return <View style={[styles.content, style]}>{children}</View>;
};

const CarouselItem = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  // CarouselItem usually takes full width in a carousel
  return <View style={[styles.item, style]}>{children}</View>;
};

const CarouselPrevious = ({ style, ...props }: any) => {
  const { scrollPrev, canScrollPrev } = useCarousel();

  return (
    <TouchableOpacity
      onPress={scrollPrev}
      disabled={!canScrollPrev}
      style={[styles.button, !canScrollPrev && styles.disabledButton, style]}
      {...props}
    >
      <ArrowLeft size={16} color={!canScrollPrev ? "#94A3B8" : "#0F172A"} />
    </TouchableOpacity>
  );
};

const CarouselNext = ({ style, ...props }: any) => {
  const { scrollNext, canScrollNext } = useCarousel();

  return (
    <TouchableOpacity
      onPress={scrollNext}
      disabled={!canScrollNext}
      style={[styles.button, !canScrollNext && styles.disabledButton, style]}
      {...props}
    >
      <ArrowRight size={16} color={!canScrollNext ? "#94A3B8" : "#0F172A"} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  carousel: {
    width: '100%',
  },
  contentContainer: {
    alignItems: 'center',
  },
  content: {
    flexDirection: 'row',
  },
  item: {
    // Width needs to be handled by parent or explicit
    // But for a generic item, we might just let it be.
    // However, pagingEnabled expects items to be width of scrollview usually.
    // If not, we might need to adjust.
    // For now, let's assume usage sets width or we default to something.
    // But often CarouselItem is used with basis-full which is 100%.
  },
  button: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    zIndex: 10,
  },
  disabledButton: {
    opacity: 0.5,
    backgroundColor: '#F1F5F9',
  },
});

export {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
};

// Types placeholder
type CarouselApi = any;
