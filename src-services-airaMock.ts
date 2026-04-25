export interface AiraMessage {
  id: string;
  sender: 'user' | 'aira';
  text: string;
  title?: string;
  type?: 'text' | 'gift' | 'date' | 'movie' | 'message';
  mediaUrl?: string;
  actionLink?: string;
  actionText?: string;
  items?: Array<{
    name: string;
    image?: string;
    link?: string;
    description?: string;
    reason?: string;
    urgency?: string;
  }>;
}

export interface AiraContext {
  mood?: string;
  streak?: number;
}

const MOCK_DELAY = 1200;

export const mockProcessCommand = async (input: string, context: AiraContext): Promise<Omit<AiraMessage, 'id' | 'sender'>> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const lower = input.toLowerCase();
      const isSad = context.mood === '😔' || context.mood === '😡';
      const isHighStreak = (context.streak || 0) >= 7;

      // 1. Suggest Gift
      if (lower.includes('suggest gift') || lower.includes('gift idea')) {
        if (isSad) {
          resolve({
            title: "Comforting Care Package",
            text: "Since things have been a bit heavy lately, how about a 'Cozy Night In' kit? Include a weighted blanket, their favorite tea, and a handwritten note.",
            type: 'gift',
            mediaUrl: 'https://images.unsplash.com/photo-1544178278-d01633519358?auto=format&fit=crop&w=400&q=80',
            actionText: 'Search on Etsy',
            actionLink: 'https://www.etsy.com/search?q=hygge+gift+box'
          });
        } else if (isHighStreak) {
          resolve({
            title: "Celebration Trophy",
            text: "You're on a roll! How about a custom 'Relationship MVP' trophy or a beautiful photo book of your recent memories to celebrate your consistency?",
            type: 'gift',
            mediaUrl: 'https://images.unsplash.com/photo-1579932750651-24819842605a?auto=format&fit=crop&w=400&q=80',
            actionText: 'Build a Photo Book',
            actionLink: 'https://www.shutterfly.com/photo-books/'
          });
        } else {
          resolve({
            title: "Digital Frame",
            text: "A digital photo frame is a great way to keep your favorite moments front and center. You can even upload new photos remotely!",
            type: 'gift',
            mediaUrl: 'https://images.unsplash.com/photo-1526498460520-4c246339dccb?auto=format&fit=crop&w=400&q=80',
            actionText: 'View Options',
            actionLink: 'https://amazon.com'
          });
        }
        return;
      }

      // 2. Plan Date
      if (lower.includes('plan date') || lower.includes('date idea')) {
        if (isSad) {
          resolve({
            title: "Low-Pressure Movie Marathon",
            text: "Let's keep it simple. Order their favorite comfort food, dim the lights, and watch a nostalgic movie series. No expectations, just presence.",
            type: 'date',
            mediaUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80'
          });
        } else {
          resolve({
            title: "Sunset Stroll & Gelato",
            text: "Head to a local park or waterfront 30 minutes before sunset. Walk, talk about your dreams, and finish with a cold treat.",
            type: 'date',
            mediaUrl: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=400&q=80'
          });
        }
        return;
      }

      // 3. Suggest Movie
      if (lower.includes('suggest movie') || lower.includes('what to watch')) {
        resolve({
          title: "About Time (2013)",
          text: "A beautiful story about love, family, and making the most of every ordinary day. Perfect for a cozy night together.",
          type: 'movie',
          mediaUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=400&q=80',
          actionText: 'Watch Trailer',
          actionLink: 'https://www.youtube.com/results?search_query=about+time+trailer'
        });
        return;
      }

      // 4. Write Message
      if (lower.includes('write message') || lower.includes('what to say')) {
        resolve({
          title: "Thoughtful Message",
          text: "Try this: 'Hey love, I was just thinking about how much I appreciate having you by my side. Thanks for being you.'",
          type: 'message'
        });
        return;
      }

      // Default
      resolve({
        text: "I can help you with date plans, gift ideas, movies, or even writing sweet messages. Try saying 'suggest a gift' or 'plan a date'!",
        type: 'text'
      });
    }, MOCK_DELAY);
  });
};
