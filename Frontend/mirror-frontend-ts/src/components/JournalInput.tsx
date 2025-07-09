import { useState } from 'react';
import { Textarea, Button, Box, Text, VStack, useToast } from '@chakra-ui/react';
import axios from 'axios';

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

export default function JournalInput() {
  const [text, setText] = useState('');
  const [emotions, setEmotions] = useState<Emotion[]>([]);
  const [reflection, setReflection] = useState('');
  const toast = useToast();

  const handleSubmit = async () => {
    if (!text.trim()) return;

    try {
      const res = await axios.post('http://localhost:8000/analyze', { text });
      const topEmotions = res.data.emotions.slice(0, 3);
      const reflection = res.data.reflection;
      const timestamp = new Date().toISOString();

      const entry: JournalEntry = {
        text,
        emotions: topEmotions,
        reflection,
        timestamp,
      };

      // Save to localStorage
      const existing = localStorage.getItem('mirror_journals');
      const journalList: JournalEntry[] = existing ? JSON.parse(existing) : [];
      journalList.push(entry);
      localStorage.setItem('mirror_journals', JSON.stringify(journalList));

      // Update state for current display
      setEmotions(topEmotions);
      setReflection(reflection);

      toast({
        title: 'Saved successfully.',
        description: "Your entry has been added to your reflection history.",
        status: 'success',
        duration: 4000,
        isClosable: true,
      });

      setText('');
    } catch (error) {
      console.error("Error:", error);
      toast({
        title: 'Something went wrong.',
        description: "We couldn't save your entry. Please try again.",
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  return (
    <VStack spacing={6} maxW="600px" mx="auto" mt={10}>
      <Textarea
        placeholder="What's on your mind today?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        size="md"
        resize="vertical"
        bg="gray.800"
        color="white"
      />
      <Button colorScheme="blue" onClick={handleSubmit}>
        Reflect
      </Button>

      {emotions.length > 0 && (
        <Box w="100%" bg="gray.700" p={4} rounded="md" shadow="sm">
          <Text fontWeight="bold" mb={2}>Top Emotions:</Text>
          {emotions.map((e, i) => (
            <Text key={i}>
              {e.label} ({(e.score * 100).toFixed(1)}%)
            </Text>
          ))}
        </Box>
      )}

      {reflection && (
        <Box w="100%" bg="blue.800" p={4} rounded="md">
          <Text fontStyle="italic">{reflection}</Text>
        </Box>
      )}
    </VStack>
  );
}
