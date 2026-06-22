import { Box, Heading, Text, VStack, Button } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

export default function Journal() {
  const navigate = useNavigate();

  return (
    <Box minH="100vh" bg="#0e0e0e" color="white" display="flex" justifyContent="center" alignItems="center" p={6}>
      <VStack spacing={6} textAlign="center">
        <Heading size="lg">Journal Space</Heading>
        <Text color="gray.400" maxW="400px">
          An ephemeral 3D canvas will live here soon. All heavy local ML processing has been purged.
        </Text>
        <Button colorScheme="blue" variant="ghost" onClick={() => navigate('/')}>
          Go Back Home
        </Button>
      </VStack>
    </Box>
  );
}
