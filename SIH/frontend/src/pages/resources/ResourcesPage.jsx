import { useState } from 'react';
import { useQuery } from 'react-query';
import {
  Box,
  Button,
  Container,
  Flex,
  Grid,
  GridItem,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
  Select,
  Skeleton,
  Tab,
  TabList,
  TabPanel,
  TabPanels,
  Tabs,
  Text,
  useColorModeValue,
  VStack,
  HStack,
  Icon,
  Badge,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  Link as ChakraLink,
  Divider,
} from '@chakra-ui/react';
import { FiSearch, FiBookOpen, FiVideo, FiExternalLink, FiFilter } from 'react-icons/fi';
import { FaRegBookmark, FaBookmark } from 'react-icons/fa';
import { getResources } from '../../api/resources';
import { useAuth } from '../../context/AuthContext';

// Sample categories for resources
const categories = [
  { id: 'all', name: 'All Resources' },
  { id: 'anxiety', name: 'Anxiety' },
  { id: 'depression', name: 'Depression' },
  { id: 'stress', name: 'Stress Management' },
  { id: 'mindfulness', name: 'Mindfulness' },
  { id: 'sleep', name: 'Sleep' },
];

// Sample resource types
const resourceTypes = [
  { id: 'all', name: 'All Types' },
  { id: 'article', name: 'Articles' },
  { id: 'video', name: 'Videos' },
  { id: 'book', name: 'Books' },
  { id: 'podcast', name: 'Podcasts' },
  { id: 'app', name: 'Apps' },
];

const ResourceCard = ({ resource, onSave, isSaved }) => {
  const { isOpen, onOpen, onClose } = useDisclosure();
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const hoverBg = useColorModeValue('gray.50', 'gray.600');
  const tagBg = useColorModeValue('gray.100', 'gray.600');
  
  const getResourceIcon = () => {
    switch (resource.type) {
      case 'video':
        return <Icon as={FiVideo} color="red.500" />;
      case 'book':
        return <Icon as={FiBookOpen} color="blue.500" />;
      case 'podcast':
        return <Icon as={FiVideo} color="purple.500" />;
      case 'app':
        return <Icon as={FiExternalLink} color="green.500" />;
      default:
        return <Icon as={FiBookOpen} color="gray.500" />;
    }
  };

  return (
    <Box
      bg={bgColor}
      borderRadius="lg"
      borderWidth="1px"
      borderColor={borderColor}
      overflow="hidden"
      _hover={{ boxShadow: 'md', transform: 'translateY(-2px)' }}
      transition="all 0.2s"
      position="relative"
    >
      {/* Save button */}
      <IconButton
        aria-label={isSaved ? 'Remove from saved' : 'Save resource'}
        icon={isSaved ? <FaBookmark color="#3182ce" /> : <FaRegBookmark />}
        position="absolute"
        top={2}
        right={2}
        variant="ghost"
        size="sm"
        onClick={(e) => {
          e.stopPropagation();
          onSave(resource.id, isSaved);
        }}
        zIndex={1}
      />
      
      <Box p={5} cursor="pointer" onClick={onOpen}>
        <HStack spacing={3} mb={3} align="flex-start">
          <Box p={2} bg={useColorModeValue('gray.100', 'gray.600')} borderRadius="md">
            {getResourceIcon()}
          </Box>
          <VStack align="flex-start" spacing={0} flex={1}>
            <Text fontWeight="bold" fontSize="lg" noOfLines={2}>
              {resource.title}
            </Text>
            <Text fontSize="sm" color={useColorModeValue('gray.600', 'gray.300')} noOfLines={1}>
              {resource.source}
            </Text>
          </VStack>
        </HStack>
        
        <Text fontSize="sm" color={useColorModeValue('gray.700', 'gray.200')} noOfLines={3} mb={3}>
          {resource.description}
        </Text>
        
        <HStack spacing={2} flexWrap="wrap">
          <Badge colorScheme="blue" variant="subtle" fontSize="xs">
            {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
          </Badge>
          {resource.tags?.map((tag) => (
            <Badge key={tag} colorScheme="gray" variant="subtle" fontSize="xs">
              {tag}
            </Badge>
          ))}
          {resource.duration && (
            <Badge colorScheme="gray" variant="outline" fontSize="xs">
              {resource.duration}
            </Badge>
          )}
        </HStack>
      </Box>
      
      {/* Resource Detail Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>
            <HStack spacing={3} align="center">
              <Box p={2} bg={useColorModeValue('gray.100', 'gray.600')} borderRadius="md">
                {getResourceIcon()}
              </Box>
              <Box>
                <Text fontSize="lg" fontWeight="bold" noOfLines={2}>
                  {resource.title}
                </Text>
                <Text fontSize="sm" color={useColorModeValue('gray.600', 'gray.300')}>
                  {resource.source}
                </Text>
              </Box>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody>
            <VStack spacing={4} align="stretch">
              <HStack spacing={2} flexWrap="wrap">
                <Badge colorScheme="blue" variant="subtle">
                  {resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}
                </Badge>
                {resource.tags?.map((tag) => (
                  <Badge key={tag} colorScheme="gray" variant="subtle">
                    {tag}
                  </Badge>
                ))}
                {resource.duration && (
                  <Badge colorScheme="gray" variant="outline">
                    {resource.duration}
                  </Badge>
                )}
              </HStack>
              
              <Text>{resource.description}</Text>
              
              {resource.keyPoints && (
                <Box>
                  <Text fontWeight="bold" mb={2}>Key Points:</Text>
                  <VStack align="stretch" spacing={2} pl={4}>
                    {resource.keyPoints.map((point, i) => (
                      <HStack key={i} align="flex-start">
                        <Text>•</Text>
                        <Text>{point}</Text>
                      </HStack>
                    ))}
                  </VStack>
                </Box>
              )}
              
              {resource.content && (
                <Box>
                  <Text fontWeight="bold" mb={2}>Content:</Text>
                  <Text whiteSpace="pre-line">{resource.content}</Text>
                </Box>
              )}
            </VStack>
          </ModalBody>
          <ModalFooter>
            <Button
              as="a"
              href={resource.url}
              target="_blank"
              rel="noopener noreferrer"
              colorScheme="brand"
              rightIcon={<FiExternalLink />}
              mr={3}
            >
              {resource.type === 'video' ? 'Watch Now' : resource.type === 'book' ? 'View Book' : 'View Resource'}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

const ResourcesPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [savedResources, setSavedResources] = useState([]);
  const { isAuthenticated } = useAuth();
  
  // Fetch resources
  const { data: resources = [], isLoading } = useQuery('resources', getResources, {
    select: (data) => {
      // Transform the data to include all necessary fields
      return data.map((resource) => ({
        ...resource,
        isSaved: savedResources.includes(resource.id),
      }));
    },
  });
  
  // Filter resources based on search query, category, and type
  const filteredResources = resources.filter((resource) => {
    const matchesSearch = resource.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      resource.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || 
      resource.tags?.includes(selectedCategory) || 
      resource.category === selectedCategory;
    
    const matchesType = selectedType === 'all' || resource.type === selectedType;
    
    return matchesSearch && matchesCategory && matchesType;
  });
  
  // Toggle save resource
  const toggleSaveResource = (resourceId, isCurrentlySaved) => {
    if (!isAuthenticated) {
      // Show login prompt or redirect to login
      return;
    }
    
    setSavedResources(prev => {
      if (isCurrentlySaved) {
        return prev.filter(id => id !== resourceId);
      } else {
        return [...prev, resourceId];
      }
    });
    
    // In a real app, you would also update the backend here
  };
  
  // Group resources by type for the tabbed interface
  const resourcesByType = resourceTypes.reduce((acc, type) => {
    if (type.id === 'all') return acc;
    
    const typeResources = filteredResources.filter(
      resource => resource.type === type.id
    );
    
    if (typeResources.length > 0) {
      acc[type.id] = typeResources;
    }
    
    return acc;
  }, {});
  
  const hasResourcesByType = Object.keys(resourcesByType).length > 0;
  
  return (
    <Container maxW="container.xl" py={8}>
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <Box>
          <Heading size="lg" mb={2}>
            Mental Health Resources
          </Heading>
          <Text color={useColorModeValue('gray.600', 'gray.300')}>
            Discover helpful resources to support your mental wellbeing journey
          </Text>
        </Box>
        
        {/* Search and Filter Bar */}
        <Box
          bg={useColorModeValue('white', 'gray.700')}
          p={4}
          borderRadius="lg"
          borderWidth="1px"
          borderColor={useColorModeValue('gray.200', 'gray.600')}
        >
          <VStack spacing={4}>
            {/* Search Input */}
            <InputGroup>
              <InputLeftElement pointerEvents="none">
                <Icon as={FiSearch} color="gray.400" />
              </InputLeftElement>
              <Input
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                bg={useColorModeValue('white', 'gray.800')}
              />
            </InputGroup>
            
            {/* Filter Controls */}
            <HStack spacing={4} w="100%" flexWrap="wrap">
              <HStack flex={1} minW="200px">
                <Icon as={FiFilter} color="gray.500" />
                <Select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  size="sm"
                  variant="filled"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </Select>
              </HStack>
              
              <HStack flex={1} minW="200px">
                <Icon as={FiFilter} color="gray.500" opacity={0} />
                <Select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  size="sm"
                  variant="filled"
                >
                  {resourceTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name}
                    </option>
                  ))}
                </Select>
              </HStack>
            </HStack>
          </VStack>
        </Box>
        
        {/* Resources Grid */}
        <Box>
          {isLoading ? (
            // Loading skeleton
            <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }} gap={6}>
              {Array(6)
                .fill()
                .map((_, i) => (
                  <Box
                    key={i}
                    bg={useColorModeValue('white', 'gray.700')}
                    borderRadius="lg"
                    borderWidth="1px"
                    borderColor={useColorModeValue('gray.200', 'gray.600')}
                    p={5}
                  >
                    <Skeleton height="24px" width="80%" mb={4} />
                    <Skeleton height="16px" mb={2} />
                    <Skeleton height="16px" width="90%" mb={2} />
                    <Skeleton height="16px" width="60%" mb={4} />
                    <Skeleton height="24px" width="40%" />
                  </Box>
                ))}
            </Grid>
          ) : filteredResources.length > 0 ? (
            // Tabs for different resource types
            <Tabs variant="enclosed" isLazy>
              <TabList overflowX="auto" overflowY="hidden" pb={1}>
                <Tab>All ({filteredResources.length})</Tab>
                {hasResourcesByType && (
                  <>
                    {Object.entries(resourcesByType).map(([type, items]) => {
                      const typeName = resourceTypes.find(t => t.id === type)?.name || type;
                      return (
                        <Tab key={type}>
                          {typeName} ({items.length})
                        </Tab>
                      );
                    })}
                  </>
                )}
              </TabList>
              
              <TabPanels mt={4}>
                {/* All Resources Tab */}
                <TabPanel p={0}>
                  <Grid
                    templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
                    gap={6}
                  >
                    {filteredResources.map((resource) => (
                      <ResourceCard
                        key={resource.id}
                        resource={resource}
                        onSave={toggleSaveResource}
                        isSaved={savedResources.includes(resource.id)}
                      />
                    ))}
                  </Grid>
                </TabPanel>
                
                {/* Resource Type Tabs */}
                {hasResourcesByType &&
                  Object.entries(resourcesByType).map(([type, items]) => (
                    <TabPanel key={type} p={0}>
                      <Grid
                        templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
                        gap={6}
                      >
                        {items.map((resource) => (
                          <ResourceCard
                            key={resource.id}
                            resource={resource}
                            onSave={toggleSaveResource}
                            isSaved={savedResources.includes(resource.id)}
                          />
                        ))}
                      </Grid>
                    </TabPanel>
                  ))}
              </TabPanels>
            </Tabs>
          ) : (
            // No results found
            <Box
              bg={useColorModeValue('white', 'gray.700')}
              p={8}
              borderRadius="lg"
              borderWidth="1px"
              borderColor={useColorModeValue('gray.200', 'gray.600')}
              textAlign="center"
            >
              <Text fontSize="lg" mb={2}>
                No resources found
              </Text>
              <Text color={useColorModeValue('gray.600', 'gray.300')} mb={4}>
                Try adjusting your search or filters
              </Text>
              <Button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedType('all');
                }}
                colorScheme="brand"
              >
                Clear all filters
              </Button>
            </Box>
          )}
        </Box>
        
        {/* Saved Resources Section (only for authenticated users) */}
        {isAuthenticated && savedResources.length > 0 && (
          <Box mt={8}>
            <Heading size="md" mb={4}>
              Your Saved Resources
            </Heading>
            <Grid
              templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }}
              gap={6}
            >
              {resources
                .filter((resource) => savedResources.includes(resource.id))
                .map((resource) => (
                  <ResourceCard
                    key={resource.id}
                    resource={resource}
                    onSave={toggleSaveResource}
                    isSaved={true}
                  />
                ))}
            </Grid>
          </Box>
        )}
      </VStack>
    </Container>
  );
};

export default ResourcesPage;
