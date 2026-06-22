import { Box, Button, VStack, Heading } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <Box minH="100vh" bg="#0e0e0e" color="white" display="flex" justifyContent="center" alignItems="center">
      <VStack spacing={6}>
        <Heading size="lg">Welcome to Kalachakra</Heading>
        <Button colorScheme="blue" onClick={() => navigate('/journal')}>Start Journaling</Button>
        <Button colorScheme="purple" onClick={() => navigate('/reflect')}>Reflection History</Button>
        <Button colorScheme="red" variant="outline" onClick={() => navigate('/vent')}>Venting Space</Button>
      </VStack>
    </Box>
  );
}
