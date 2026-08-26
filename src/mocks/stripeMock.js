// Mock for @stripe/stripe-react-native on web
export const StripeProvider = ({ children }) => children;
export const useStripe = () => ({ createPaymentMethod: jest.fn() });
export const useConfirmPayment = () => ({ confirmPayment: jest.fn() });
export const CardField = () => null;
