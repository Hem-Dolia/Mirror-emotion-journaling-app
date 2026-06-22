import { Box, Heading, Text, VStack, Button } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

export default function Vent() {
  const navigate = useNavigate();

  return (
    <Box minH="100vh" bg="#0e0e0e" color="white" display="flex" justifyContent="center" alignItems="center" p={6}>
      <VStack spacing={6} textAlign="center">
        <Heading size="lg">Venting Space</Heading>
        <Text color="gray.400" maxW="400px">
          A safe, ephemeral space to release your thoughts (Coming Soon).
        </Text>
        <Button colorScheme="red" variant="ghost" onClick={() => navigate('/')}>
          Go Back Home
        </Button>
      </VStack>
    </Box>
  );
}
