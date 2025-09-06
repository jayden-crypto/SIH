import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  Box,
  Flex,
  Grid,
  GridItem,
  Heading,
  Text,
  Button,
  useColorModeValue,
  Skeleton,
  useToast,
  VStack,
  HStack,
  Icon,
  Badge,
} from '@chakra-ui/react';
import { FiPlus, FiActivity, FiCalendar, FiMessageSquare, FiBookOpen } from 'react-icons/fi';
import { FaRegSmile, FaRegFrown, FaRegMeh } from 'react-icons/fa';
import { getMoodHistory, getMoodStats } from '../../api/mood';
import MoodLogForm from '../../components/dashboard/MoodLogForm';
import MoodChart from '../../components/dashboard/MoodChart';
import { useAuth } from '../../context/AuthContext';

const DashboardPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [showMoodForm, setShowMoodForm] = useState(false);
  
  // Fetch mood history
  const { data: moodHistory = [], isLoading: isLoadingMoodHistory } = useQuery(
    'moodHistory',
    getMoodHistory,
    {
      onError: (error) => {
        toast({
          title: 'Error fetching mood history',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      },
    }
  );

  // Fetch mood stats
  const { data: moodStats = {}, isLoading: isLoadingMoodStats } = useQuery(
    'moodStats',
    getMoodStats,
    {
      onError: (error) => {
        toast({
          title: 'Error fetching mood statistics',
          description: error.message,
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      },
    }
  );

  // Get greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  // Get mood icon based on average mood
  const getMoodIcon = (averageMood) => {
    if (averageMood >= 4) return <Icon as={FaRegSmile} color="green.500" boxSize={8} />;
    if (averageMood >= 2.5) return <Icon as={FaRegMeh} color="yellow.500" boxSize={8} />;
    return <Icon as={FaRegFrown} color="red.500" boxSize={8} />;
  };

  const cardBg = useColorModeValue('white', 'gray.700');
  const cardBorder = useColorModeValue('gray.200', 'gray.600');

  return (
    <Box>
      {/* Header */}
      <Flex justify="space-between" align="center" mb={8}>
        <Box>
          <Heading size="lg" mb={1}>
            {getGreeting()}, {user?.username || 'there'}! 👋
          </Heading>
          <Text color={useColorModeValue('gray.600', 'gray.300')}>
            Here's what's happening with your mental wellbeing.
          </Text>
        </Box>
        <Button
          leftIcon={<FiPlus />}
          colorScheme="brand"
          onClick={() => setShowMoodForm(true)}
        >
          Log Mood
        </Button>
      </Flex>

      {/* Mood Log Form Modal */}
      <MoodLogForm isOpen={showMoodForm} onClose={() => setShowMoodForm(false)} />

      {/* Stats Grid */}
      <Grid
        templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
        gap={6}
        mb={8}
      >
        {/* Mood Summary Card */}
        <GridItem
          bg={cardBg}
          p={6}
          borderRadius="lg"
          borderWidth="1px"
          borderColor={cardBorder}
        >
          <Skeleton isLoaded={!isLoadingMoodStats}>
            <VStack spacing={4} align="center" textAlign="center">
              {getMoodIcon(moodStats.averageMood || 3)}
              <Box>
                <Text fontSize="sm" color="gray.500">
                  Current Mood
                </Text>
                <Heading size="lg">
                  {moodStats.averageMood ? moodStats.averageMood.toFixed(1) : 'N/A'}/5
                </Heading>
              </Box>
              <Badge colorScheme="green" fontSize="0.8em" px={2} py={1} borderRadius="full">
                {moodStats.trend || 'Stable'}
              </Badge>
            </VStack>
          </Skeleton>
        </GridItem>

        {/* Streak Card */}
        <GridItem
          bg={cardBg}
          p={6}
          borderRadius="lg"
          borderWidth="1px"
          borderColor={cardBorder}
        >
          <Skeleton isLoaded={!isLoadingMoodStats}>
            <VStack spacing={4} align="center" textAlign="center">
              <Icon as={FiActivity} color="blue.500" boxSize={8} />
              <Box>
                <Text fontSize="sm" color="gray.500">
                  Current Streak
                </Text>
                <Heading size="lg">{moodStats.streak || 0} days</Heading>
              </Box>
              <Text fontSize="sm" color="gray.500">
                Keep it up! {moodStats.streak > 0 ? '🔥' : '💪'}
              </Text>
            </VStack>
          </Skeleton>
        </GridItem>

        {/* Quick Actions Card */}
        <GridItem
          bg={cardBg}
          p={6}
          borderRadius="lg"
          borderWidth="1px"
          borderColor={cardBorder}
        >
          <VStack spacing={4} align="stretch">
            <Text fontWeight="medium" color="gray.500">
              Quick Actions
            </Text>
            <Button
              leftIcon={<FiMessageSquare />}
              variant="outline"
              justifyContent="flex-start"
              onClick={() => navigate('/chat')}
            >
              Start Chat
            </Button>
            <Button
              leftIcon={<FiBookOpen />}
              variant="outline"
              justifyContent="flex-start"
              onClick={() => navigate('/resources')}
            >
              View Resources
            </Button>
          </VStack>
        </GridItem>
      </Grid>

      {/* Mood Chart */}
      <Box
        bg={cardBg}
        p={6}
        borderRadius="lg"
        borderWidth="1px"
        borderColor={cardBorder}
        mb={8}
      >
        <Text fontWeight="medium" mb={4}>
          Your Mood Over Time
        </Text>
        <Skeleton isLoaded={!isLoadingMoodHistory} h="300px">
          <MoodChart data={moodHistory} />
        </Skeleton>
      </Box>

      {/* Recent Mood Logs */}
      <Box
        bg={cardBg}
        p={6}
        borderRadius="lg"
        borderWidth="1px"
        borderColor={cardBorder}
      >
        <Flex justify="space-between" align="center" mb={4}>
          <Text fontWeight="medium">Recent Mood Logs</Text>
          <Button
            variant="ghost"
            colorScheme="brand"
            size="sm"
            onClick={() => navigate('/mood/history')}
          >
            View All
          </Button>
        </Flex>
        <Skeleton isLoaded={!isLoadingMoodHistory}>
          {moodHistory.length > 0 ? (
            <VStack align="stretch" spacing={4}>
              {moodHistory.slice(0, 5).map((log) => (
                <Box
                  key={log._id}
                  p={4}
                  borderRadius="md"
                  borderWidth="1px"
                  borderColor={cardBorder}
                >
                  <Flex justify="space-between" align="center">
                    <HStack>
                      {getMoodIcon(log.moodLevel)}
                      <Box>
                        <Text fontWeight="medium">
                          {new Date(log.createdAt).toLocaleDateString()}
                        </Text>
                        <Text fontSize="sm" color="gray.500">
                          {log.notes || 'No notes'}
                        </Text>
                      </Box>
                    </HStack>
                    <Badge
                      colorScheme={
                        log.moodLevel >= 4 ? 'green' : log.moodLevel >= 2.5 ? 'yellow' : 'red'
                      }
                    >
                      {log.moodLevel.toFixed(1)}/5
                    </Badge>
                  </Flex>
                </Box>
              ))}
            </VStack>
          ) : (
            <Box textAlign="center" py={8}>
              <Text color="gray.500" mb={4}>
                No mood logs yet. Log your first mood to get started!
              </Text>
              <Button
                colorScheme="brand"
                leftIcon={<FiPlus />}
                onClick={() => setShowMoodForm(true)}
              >
                Log Mood
              </Button>
            </Box>
          )}
        </Skeleton>
      </Box>
    </Box>
  );
};

export default DashboardPage;
