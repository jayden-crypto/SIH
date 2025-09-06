import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  Textarea,
  useColorModeValue,
  VStack,
  HStack,
  Avatar,
  IconButton,
  useDisclosure,
  useToast,
  Skeleton,
  Divider,
  Badge,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
} from '@chakra-ui/react';
import { FiSend, FiMoreVertical, FiHeart, FiMessageSquare, FiFlag } from 'react-icons/fi';
import { FaRegSmile, FaRegFrown, FaRegMeh } from 'react-icons/fa';
import { getPosts, createPost, likePost, reportPost } from '../../api/posts';
import { useAuth } from '../../context/AuthContext';

const PostCard = ({ post, onLike, onReport }) => {
  const { user } = useAuth();
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const textColor = useColorModeValue('gray.700', 'gray.200');
  const mutedTextColor = useColorModeValue('gray.500', 'gray.400');
  const hoverBg = useColorModeValue('gray.50', 'gray.600');
  
  const isLiked = post.likes?.includes(user?._id);
  const isOwnPost = post.user?._id === user?._id;
  
  // Format date to relative time (e.g., "2 hours ago")
  const formatRelativeTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    
    if (diffInSeconds < 60) return 'Just now';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  
  // Get mood icon based on mood level
  const getMoodIcon = () => {
    if (!post.moodLevel) return null;
    
    const moodIcons = {
      1: <FaRegFrown color="#E53E3E" />,
      2: <FaRegFrown color="#DD6B20" />,
      3: <FaRegMeh color="#D69E2E" />,
      4: <FaRegSmile color="#3182CE" />,
      5: <FaRegSmile color="#38A169" />,
    };
    
    return moodIcons[post.moodLevel] || null;
  };

  return (
    <Box
      bg={bgColor}
      borderRadius="lg"
      borderWidth="1px"
      borderColor={borderColor}
      p={4}
      mb={4}
      _hover={{ boxShadow: 'sm' }}
    >
      <Flex justify="space-between" align="flex-start" mb={3}>
        <HStack spacing={3}>
          <Avatar
            name={post.isAnonymous ? 'Anonymous' : post.user?.username}
            src={post.isAnonymous ? '' : post.user?.avatar}
            size="sm"
            bg={post.isAnonymous ? 'gray.500' : 'brand.500'}
            color="white"
          />
          <Box>
            <Text fontWeight="medium">
              {post.isAnonymous ? 'Anonymous' : post.user?.username}
            </Text>
            <HStack spacing={2} color={mutedTextColor} fontSize="sm">
              <Text>{formatRelativeTime(post.createdAt)}</Text>
              {post.moodLevel && (
                <HStack spacing={1}>
                  <Box>{getMoodIcon()}</Box>
                  <Text>•</Text>
                  <Text>Feeling {getMoodLabel(post.moodLevel)}</Text>
                </HStack>
              )}
            </HStack>
          </Box>
        </HStack>
        
        <Menu>
          <MenuButton
            as={IconButton}
            icon={<FiMoreVertical />}
            variant="ghost"
            size="sm"
            aria-label="Post options"
          />
          <MenuList>
            {!isOwnPost && (
              <MenuItem 
                icon={<FiFlag />} 
                onClick={() => onReport(post._id)}
              >
                Report
              </MenuItem>
            )}
            {isOwnPost && (
              <MenuItem color="red.500" icon={<FiFlag />}>
                Delete
              </MenuItem>
            )}
          </MenuList>
        </Menu>
      </Flex>
      
      <Text mb={4} color={textColor} whiteSpace="pre-line">
        {post.content}
      </Text>
      
      <Flex justify="space-between" align="center" color={mutedTextColor} fontSize="sm">
        <HStack spacing={4}>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<FiHeart color={isLiked ? '#E53E3E' : ''} fill={isLiked ? '#E53E3E' : 'none'} />}
            onClick={() => onLike(post._id, isLiked)}
            _hover={{ bg: hoverBg }}
          >
            {post.likes?.length || 0}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<FiMessageSquare />}
            _hover={{ bg: hoverBg }}
          >
            {post.comments?.length || 0} comments
          </Button>
        </HStack>
      </Flex>
    </Box>
  );
};

// Helper function to get mood label
const getMoodLabel = (moodLevel) => {
  const moodLabels = {
    1: 'Very Bad',
    2: 'Bad',
    3: 'Neutral',
    4: 'Good',
    5: 'Great',
  };
  return moodLabels[moodLevel] || '';
};

const CommunityPage = () => {
  const [postContent, setPostContent] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [selectedMood, setSelectedMood] = useState(null);
  const { isOpen, onOpen, onClose } = useDisclosure();
  const toast = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Fetch posts
  const { data: posts = [], isLoading } = useQuery('posts', getPosts, {
    onError: (error) => {
      toast({
        title: 'Error loading posts',
        description: error.message || 'Failed to load community posts',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });
  
  // Create post mutation
  const createPostMutation = useMutation(createPost, {
    onSuccess: () => {
      queryClient.invalidateQueries('posts');
      setPostContent('');
      setSelectedMood(null);
      toast({
        title: 'Posted!',
        description: 'Your post has been shared with the community.',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error creating post',
        description: error.message || 'Failed to create post',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });
  
  // Like post mutation
  const likePostMutation = useMutation(
    ({ postId, isLiked }) => (isLiked ? unlikePost(postId) : likePost(postId)),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('posts');
      },
      onError: (error) => {
        toast({
          title: 'Error',
          description: error.message || 'Failed to update like',
          status: 'error',
          duration: 5000,
          isClosable: true,
        });
      },
    }
  );
  
  // Report post mutation
  const reportPostMutation = useMutation(reportPost, {
    onSuccess: () => {
      toast({
        title: 'Reported',
        description: 'Thank you for your report. Our team will review it shortly.',
        status: 'info',
        duration: 5000,
        isClosable: true,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error',
        description: error.message || 'Failed to report post',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });
  
  const handleSubmitPost = (e) => {
    e.preventDefault();
    if (!postContent.trim()) {
      toast({
        title: 'Empty post',
        description: 'Please write something before posting.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    createPostMutation.mutate({
      content: postContent,
      isAnonymous,
      moodLevel: selectedMood,
    });
  };
  
  const handleLikePost = (postId, isLiked) => {
    if (!user) {
      toast({
        title: 'Please sign in',
        description: 'You need to be signed in to like posts.',
        status: 'info',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    likePostMutation.mutate({ postId, isLiked });
  };
  
  const handleReportPost = (postId) => {
    if (!user) {
      toast({
        title: 'Please sign in',
        description: 'You need to be signed in to report posts.',
        status: 'info',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    reportPostMutation.mutate(postId);
  };
  
  const moodOptions = [1, 2, 3, 4, 5].map((level) => ({
    value: level,
    icon: level <= 2 ? FaRegFrown : level <= 3 ? FaRegMeh : FaRegSmile,
    color: level <= 2 ? 'red' : level <= 3 ? 'yellow' : 'green',
  }));
  
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  
  return (
    <Box>
      <Flex justify="space-between" align="center" mb={6}>
        <Box>
          <Heading size="lg" mb={1}>
            Community
          </Heading>
          <Text color={useColorModeValue('gray.600', 'gray.300')}>
            Share your thoughts and connect with others
          </Text>
        </Box>
        <Button colorScheme="brand" onClick={onOpen}>
          New Post
        </Button>
      </Flex>
      
      {/* Create Post Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="xl">
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Create a Post</ModalHeader>
          <ModalCloseButton />
          <form onSubmit={handleSubmitPost}>
            <ModalBody>
              <VStack spacing={4} align="stretch">
                <Textarea
                  placeholder="What's on your mind?"
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  minH="150px"
                  resize="vertical"
                />
                
                <Box>
                  <Text mb={2} fontSize="sm" color={useColorModeValue('gray.600', 'gray.300')}>
                    How are you feeling? (optional)
                  </Text>
                  <HStack spacing={2}>
                    {moodOptions.map((mood) => (
                      <Button
                        key={mood.value}
                        variant={selectedMood === mood.value ? 'solid' : 'outline'}
                        colorScheme={mood.color}
                        size="sm"
                        leftIcon={<mood.icon />}
                        onClick={() => setSelectedMood(mood.value === selectedMood ? null : mood.value)}
                      >
                        {mood.value <= 2 ? 'Bad' : mood.value <= 3 ? 'Neutral' : 'Good'}
                      </Button>
                    ))}
                  </HStack>
                </Box>
                
                <Flex justify="space-between" align="center" mt={2}>
                  <HStack spacing={4}>
                    <Button
                      leftIcon={<FiSend />}
                      colorScheme="brand"
                      type="submit"
                      isLoading={createPostMutation.isLoading}
                      loadingText="Posting..."
                      isDisabled={!postContent.trim()}
                    >
                      Post
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={onClose}
                      isDisabled={createPostMutation.isLoading}
                    >
                      Cancel
                    </Button>
                  </HStack>
                  <HStack spacing={2}>
                    <Text fontSize="sm" color={useColorModeValue('gray.600', 'gray.300')}>
                      Post as:
                    </Text>
                    <Button
                      size="sm"
                      variant={isAnonymous ? 'solid' : 'outline'}
                      onClick={() => setIsAnonymous(true)}
                    >
                      Anonymous
                    </Button>
                    <Button
                      size="sm"
                      variant={!isAnonymous ? 'solid' : 'outline'}
                      onClick={() => setIsAnonymous(false)}
                      isDisabled={!user}
                      title={!user ? 'Sign in to post with your name' : ''}
                    >
                      {user?.username || 'My Name'}
                    </Button>
                  </HStack>
                </Flex>
              </VStack>
            </ModalBody>
          </form>
        </ModalContent>
      </Modal>
      
      {/* Posts Feed */}
      <Box>
        {isLoading ? (
          // Loading skeleton
          Array(3)
            .fill()
            .map((_, i) => (
              <Box
                key={i}
                bg={bgColor}
                borderRadius="lg"
                borderWidth="1px"
                borderColor={borderColor}
                p={4}
                mb={4}
              >
                <Skeleton height="20px" width="60%" mb={4} />
                <Skeleton height="60px" mb={4} />
                <Skeleton height="20px" width="40%" />
              </Box>
            ))
        ) : posts.length > 0 ? (
          // Posts list
          posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              onLike={handleLikePost}
              onReport={handleReportPost}
            />
          ))
        ) : (
          // Empty state
          <Box
            bg={bgColor}
            borderRadius="lg"
            borderWidth="1px"
            borderColor={borderColor}
            p={8}
            textAlign="center"
          >
            <Text fontSize="lg" fontWeight="medium" mb={2}>
              No posts yet
            </Text>
            <Text color={useColorModeValue('gray.600', 'gray.300')} mb={4}>
              Be the first to share something with the community!
            </Text>
            <Button colorScheme="brand" onClick={onOpen}>
              Create a Post
            </Button>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default CommunityPage;
