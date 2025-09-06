import { ChakraProvider, Box, Heading, Text } from '@chakra-ui/react';

function App() {
  return (
    <ChakraProvider>
      <Box p={4}>
        <Heading>Welcome to MindGarden</Heading>
        <Text>Mental health support platform</Text>
      </Box>
    </ChakraProvider>
  );
}

export default App;
