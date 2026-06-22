import { Box, Heading, Text, VStack, Button } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

export default function Reflect() {
  const navigate = useNavigate();

  return (
    <Box minH="100vh" bg="#0e0e0e" color="white" display="flex" justifyContent="center" alignItems="center" p={6}>
      <VStack spacing={6} textAlign="center">
        <Heading size="lg">Reflection History</Heading>
        <Text color="gray.400" maxW="400px">
          Your reflection history is undergoing transformation to a cloud-based layout.
        </Text>
        <Button colorScheme="purple" variant="ghost" onClick={() => navigate('/')}>
          Go Back Home
        </Button>
      </VStack>
    </Box>
  );
}
