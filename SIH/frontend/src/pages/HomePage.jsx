import { Box, Button, Container, Flex, Heading, Stack, Text, useColorModeValue } from '@chakra-ui/react';
import { Link as RouterLink } from 'react-router-dom';
import { FaLeaf, FaHeart, FaUsers, FaCommentAlt } from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const Feature = ({ title, text, icon, color }) => {
  return (
    <Stack
      direction={{ base: 'column', md: 'row' }}
      spacing={4}
      p={6}
      bg={useColorModeValue('white', 'gray.700')}
      borderRadius="lg"
      boxShadow="sm"
      _hover={{
        boxShadow: 'md',
        transform: 'translateY(-2px)',
        transition: 'all 0.2s',
      }}
    >
      <Flex
        w={16}
        h={16}
        align={'center'}
        justify={'center'}
        color={'white'}
        rounded={'full'}
        bg={color}
        mb={1}
      >
        {icon}
      </Flex>
      <Stack spacing={0}>
        <Text fontWeight={600} fontSize="lg">{title}</Text>
        <Text color={useColorModeValue('gray.600', 'gray.400')}>{text}</Text>
      </Stack>
    </Stack>
  );
};

const HomePage = () => {
  const { isAuthenticated } = useAuth();
  const bgGradient = useColorModeValue(
    'linear(to-r, brand.50, teal.50)',
    'linear(to-r, gray.800, gray.900)'
  );

  return (
    <Box>
      {/* Hero Section */}
      <Box bgGradient={bgGradient} py={20}>
        <Container maxW={'6xl'} px={4}>
          <Stack
            textAlign={'center'}
            align={'center'}
            spacing={{ base: 8, md: 10 }}
            py={{ base: 20, md: 28 }}
          >
            <Heading
              fontWeight={700}
              fontSize={{ base: '3xl', sm: '4xl', md: '6xl' }}
              lineHeight={'110%'}
            >
              Nurture Your{' '}
              <Text as={'span'} color={'brand.500'}>
                Mental Wellbeing
              </Text>
            </Heading>
            <Text color={useColorModeValue('gray.600', 'gray.300')} maxW={'3xl'} fontSize="lg">
              MindGarden is your personal sanctuary for mental health support. Track your mood, 
              connect with professionals, and grow your mental wellbeing in a safe, supportive community.
            </Text>
            <Stack spacing={6} direction={{ base: 'column', sm: 'row' }}>
              <Button
                as={RouterLink}
                to={isAuthenticated ? '/dashboard' : '/register'}
                rounded={'full'}
                px={6}
                colorScheme={'brand'}
                _hover={{ transform: 'translateY(-2px)', boxShadow: 'lg' }}
                size="lg"
              >
                {isAuthenticated ? 'Go to Dashboard' : 'Get Started'}
              </Button>
              <Button
                as={RouterLink}
                to="/about"
                rounded={'full'}
                px={6}
                variant={'outline'}
                _hover={{ transform: 'translateY(-2px)', boxShadow: 'lg' }}
                size="lg"
              >
                Learn more
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      {/* Features Section */}
      <Box py={20} bg={useColorModeValue('gray.50', 'gray.900')}>
        <Container maxW={'6xl'} px={4}>
          <Stack spacing={4} textAlign={'center'} mb={12}>
            <Text
              textTransform={'uppercase'}
              color={'brand.500'}
              fontWeight={600}
              fontSize={'sm'}
              bg={useColorModeValue('brand.50', 'brand.900')}
              p={2}
              alignSelf={'center'}
              rounded={'md'}
            >
              Features
            </Text>
            <Heading>Your Mental Health Companion</Heading>
            <Text color={useColorModeValue('gray.600', 'gray.300')} maxW={'2xl'} mx="auto">
              MindGarden offers a range of tools to support your mental wellbeing journey.
            </Text>
          </Stack>

          <Stack spacing={8} maxW={'4xl'} mx="auto">
            <Feature
              icon={<FaLeaf size={24} />}
              title="Mood Tracking"
              color="green.500"
              text="Track your daily mood and emotions to identify patterns and triggers in your mental wellbeing."
            />
            <Feature
              icon={<FaHeart size={24} />}
              title="Professional Support"
              color="red.500"
              text="Connect with licensed counselors and mental health professionals when you need expert guidance."
            />
            <Feature
              icon={<FaUsers size={24} />}
              title="Supportive Community"
              color="blue.500"
              text="Join a safe and supportive community where you can share experiences and find encouragement."
            />
            <Feature
              icon={<FaCommentAlt size={24} />}
              title="AI-Powered Chat"
              color="purple.500"
              text="Get immediate support and guidance from our AI companion, available 24/7."
            />
          </Stack>
        </Container>
      </Box>

      {/* CTA Section */}
      <Box py={20} bgGradient={bgGradient}>
        <Container maxW={'6xl'} px={4} textAlign="center">
          <Heading mb={6}>Ready to start your journey?</Heading>
          <Text fontSize="xl" mb={8} maxW="2xl" mx="auto">
            Join thousands of others who are taking control of their mental health with MindGarden.
          </Text>
          <Button
            as={RouterLink}
            to={isAuthenticated ? '/dashboard' : '/register'}
            colorScheme="brand"
            size="lg"
            px={8}
            _hover={{
              transform: 'translateY(-2px)',
              boxShadow: 'lg',
            }}
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Create Free Account'}
          </Button>
        </Container>
      </Box>
    </Box>
  );
};

export default HomePage;
