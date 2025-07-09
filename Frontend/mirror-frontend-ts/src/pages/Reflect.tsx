import { useEffect, useState } from 'react';
import { Box, Text, VStack, Heading, Divider } from '@chakra-ui/react';
import { motion } from 'framer-motion';
import { Button, useToast } from '@chakra-ui/react';



interface Emotion {
  label: string;
  score: number;
}

interface JournalEntry {
  text: string;
  emotions: Emotion[];
  reflection: string;
  timestamp: string;
}

export default function Reflect() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('mirror_journals');
    if (saved) {
      setEntries(JSON.parse(saved));
    }
  }, []);

  const toast=useToast();
  const clearHistory = () => {
    localStorage.removeItem('mirror_journals');
    setEntries([]);
    toast({
      title:'Reflection history cleared.',
      description:"Your journal has been gently let go.",
      status:"info",
      duration:3000,
      isClosable:true,
    });
  };


  const getPrimaryEmotion = (entry: JournalEntry) => {
    return entry.emotions?.[0]?.label || 'neutral';
  };

  const getCardColor = (emotion: string) => {
    const colors: { [key: string]: string } = {
      sadness: 'blue.800',
      joy: 'yellow.500',
      anger: 'red.600',
      love: 'pink.400',
      anxiety: 'gray.600',
      neutral: 'gray.700',
    };
    return colors[emotion] || 'gray.700';
  };

  return (
    <Box p={6}>
      <Heading mb={6} color="white" textAlign="center">Your Reflection History</Heading>
      <Button onClick={clearHistory} size="sm" variant={"outline"} colorScheme='red' mb={4}>
        Clear History
      </Button>
      <VStack spacing={6}>
        {entries.length === 0 ? (
          <Text color="gray.400">No entries yet. Write your first journal and come back here 🌱</Text>
        ) : (
          entries.slice().reverse().map((entry, idx) => {
            const emotion = getPrimaryEmotion(entry);
            return (
              <motion.div
                key={idx}

                initial={{opacity:0,y:10}}
                animate={{opacity:1,y:0}}
                transition={{duration:0.4,delay:idx*0.08}}
              >
                <Box
                bg={getCardColor(emotion)}
                color="white"
                p={4}
                rounded="md"
                w="100%"
                maxW="600px"
                boxShadow="md"
              >
                <Text fontSize="sm" color="gray.300" mb={2}>
                  {new Date(entry.timestamp).toLocaleString()}
                </Text>
                <Text fontWeight="bold" mb={2}>You wrote:</Text>
                <Text mb={3}>"{entry.text}"</Text>
                <Divider my={2} />
                <Text fontWeight="semibold">Top Emotions:</Text>
                <VStack align="start" spacing={1}>
                  {entry.emotions.map((e, i) => (
                    <Text key={i}>{e.label} ({(e.score * 100).toFixed(1)}%)</Text>
                  ))}
                </VStack>
                <Divider my={2} />
                <Text fontStyle="italic" mt={2}>{entry.reflection}</Text>
              </Box>
            </motion.div>
            );
          })
        )}
      </VStack>
    </Box>
  );
}
