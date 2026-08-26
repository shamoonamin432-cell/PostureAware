import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bot, Send, ChevronLeft } from 'lucide-react-native';
import { theme } from '../theme';
import { API_BASE_URL } from '../config/api';

interface ChatScreenProps {
  onBack?: () => void;
  navigation?: any;
}

interface Message {
  type: 'assistant' | 'user';
  text: string;
  time: string;
  isStreaming?: boolean;
}

export default function ChatScreen({ onBack, navigation }: ChatScreenProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      type: 'assistant',
      text: "Hello! I'm CareBot, your professional posture and physiotherapy assistant. How can I help you today?",
      time: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollViewRef = useRef<ScrollView>(null);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation && navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isLoading]);

  const addMessage = (text: string, type: 'user' | 'assistant', isStreaming: boolean = false) => {
    const now = new Date();
    const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    setMessages(prev => [...prev, { type, text, time, isStreaming }]);
  };

  const updateLastMessage = (text: string, isStreaming: boolean = false) => {
    setMessages(prev => {
      const newMessages = [...prev];
      if (newMessages.length > 0) {
        const lastMessage = newMessages[newMessages.length - 1];
        lastMessage.text = text;
        lastMessage.isStreaming = isStreaming;
      }
      return newMessages;
    });
  };

  const handleSendMessage = async (text: string = inputText) => {
    const messageToSend = text.trim();
    if (!messageToSend || isLoading) return;
    
    if (text === inputText) {
      addMessage(messageToSend, 'user');
      setInputText('');
    } else {
      addMessage(messageToSend, 'user');
    }

    setIsLoading(true);
    addMessage('', 'assistant', true); // Add empty streaming message

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: messageToSend }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      // Handle streaming response
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let fullText = '';
      
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          fullText += decoder.decode(value, { stream: true });
          updateLastMessage(fullText, true);
        }
      }

      // Final update
      updateLastMessage(fullText, false);

    } catch (error) {
      console.error('Chat Error:', error);
      // Remove the streaming message and add error
      setMessages(prev => {
        const newMessages = prev.slice(0, -1);
        const now = new Date();
        const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        return [...newMessages, {
          type: 'assistant',
          text: "I'm sorry, I'm having trouble connecting right now. Please try again later.",
          time
        }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    "Neck Pain",
    "Back Pain",
    "Exercises",
    "Sitting Tips",
    "Bad Posture"
  ];

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <ChevronLeft size={24} color={theme.colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <View style={styles.botIconContainer}>
              <Bot size={20} color="#FFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>CareBot</Text>
              <Text style={styles.headerStatus}>Online Assistant</Text>
            </View>
          </View>
        </View>

        <ScrollView 
          ref={scrollViewRef}
          style={styles.chatArea}
          contentContainerStyle={styles.chatContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.map((msg, index) => (
            <View 
              key={index} 
              style={[
                styles.messageWrapper,
                msg.type === 'user' ? styles.userMessageWrapper : styles.botMessageWrapper
              ]}
            >
              <View style={[
                styles.messageBubble,
                msg.type === 'user' ? styles.userBubble : styles.botBubble
              ]}>
                <Text style={[
                  styles.messageText,
                  msg.type === 'user' ? styles.userMessageText : styles.botMessageText
                ]}>
                  {msg.text}
                </Text>
                {!msg.isStreaming && (
                  <Text style={[
                    styles.messageTime,
                    msg.type === 'user' ? styles.userTime : styles.botTime
                  ]}>
                    {msg.time}
                  </Text>
                )}
                {msg.isStreaming && (
                  <ActivityIndicator 
                    size="small" 
                    color={msg.type === 'user' ? '#FFF' : theme.colors.primary}
                    style={{ marginTop: 8 }}
                  />
                )}
              </View>
            </View>
          ))}
        </ScrollView>

        <View style={styles.footer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.suggestionsScroll}
            contentContainerStyle={styles.suggestionsContainer}
          >
            {suggestions.map((suggestion, index) => (
              <TouchableOpacity 
                key={index} 
                style={styles.suggestionButton}
                onPress={() => handleSendMessage(suggestion)}
              >
                <Text style={styles.suggestionText}>{suggestion}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.input, { maxHeight: 100 }]}
              placeholder="Type your question..."
              value={inputText}
              onChangeText={setInputText}
              multiline
            />
            <TouchableOpacity 
              style={[
                styles.sendButton,
                (!inputText.trim() || isLoading) && styles.sendButtonDisabled
              ]} 
              onPress={() => handleSendMessage()}
              disabled={!inputText.trim() || isLoading}
            >
              <Send size={20} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  keyboardAvoidingView: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#FFF',
    ...theme.shadows.sm,
    zIndex: 10,
  },
  backButton: {
    padding: 8,
    marginRight: 12,
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  botIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.text.primary,
  },
  headerStatus: {
    fontSize: 12,
    color: theme.colors.success,
    fontWeight: '600',
  },
  chatArea: {
    flex: 1,
  },
  chatContent: {
    padding: 20,
    paddingBottom: 40,
  },
  messageWrapper: {
    marginBottom: 20,
    maxWidth: '85%',
  },
  userMessageWrapper: {
    alignSelf: 'flex-end',
  },
  botMessageWrapper: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    padding: 16,
    borderRadius: 20,
    ...theme.shadows.sm,
  },
  userBubble: {
    backgroundColor: theme.colors.primary,
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: '#FFF',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  userMessageText: {
    color: '#FFF',
  },
  botMessageText: {
    color: theme.colors.text.primary,
  },
  messageTime: {
    fontSize: 10,
    marginTop: 4,
  },
  userTime: {
    color: 'rgba(255,255,255,0.7)',
    textAlign: 'right',
  },
  botTime: {
    color: theme.colors.text.secondary,
  },
  footer: {
    backgroundColor: '#FFF',
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    paddingHorizontal: 20,
    paddingTop: 12,
    ...theme.shadows.md,
  },
  suggestionsScroll: {
    marginBottom: 12,
  },
  suggestionsContainer: {
    paddingRight: 20,
    gap: 10,
  },
  suggestionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.colors.primary + '15',
    borderWidth: 1,
    borderColor: theme.colors.primary + '30',
  },
  suggestionText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.primary,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#F1F5F9',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: theme.colors.text.primary,
    paddingTop: 8,
    paddingBottom: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  sendButtonDisabled: {
    backgroundColor: '#CBD5E1',
  },
});
