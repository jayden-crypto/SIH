import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { format, addDays, isToday, isTomorrow, isAfter, parseISO } from 'date-fns';
import {
  Box,
  Button,
  Flex,
  Heading,
  Text,
  useColorModeValue,
  VStack,
  HStack,
  Divider,
  useDisclosure,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  ModalFooter,
  FormControl,
  FormLabel,
  Textarea,
  Select,
  useToast,
  Badge,
  IconButton,
  Menu,
  MenuButton,
  MenuList,
  MenuItem,
  SimpleGrid,
  Skeleton,
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Link as ChakraLink,
} from '@chakra-ui/react';
import { FiPlus, FiCalendar, FiClock, FiUser, FiX, FiCheck, FiVideo, FiPhone } from 'react-icons/fi';
import { getCounselors, getBookings, createBooking, cancelBooking } from '../../api/bookings';
import { useAuth } from '../../context/AuthContext';

// Available time slots (in 30-minute increments from 9 AM to 8 PM)
const generateTimeSlots = () => {
  const slots = [];
  for (let hour = 9; hour <= 20; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time = new Date();
      time.setHours(hour, minute, 0, 0);
      slots.push(time);
    }
  }
  return slots;
};

const TIME_SLOTS = generateTimeSlots();

// Format time for display
const formatTime = (date) => {
  return format(date, 'h:mm a');
};

// Format date for display
const formatDateDisplay = (date) => {
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  return format(date, 'EEEE, MMMM d');
};

// Booking card component
const BookingCard = ({ booking, onCancel, isPast }) => {
  const { user } = useAuth();
  const bgColor = useColorModeValue('white', 'gray.700');
  const borderColor = useColorModeValue('gray.200', 'gray.600');
  const mutedTextColor = useColorModeValue('gray.500', 'gray.400');
  const [isCanceling, setIsCanceling] = useState(false);
  
  const isCounselor = user?.role === 'counselor';
  const otherPerson = isCounselor ? booking.student : booking.counselor;
  const isUpcoming = !isPast && isAfter(parseISO(booking.dateTime), new Date());
  
  const handleCancel = async () => {
    try {
      setIsCanceling(true);
      await onCancel(booking._id);
    } finally {
      setIsCanceling(false);
    }
  };
  
  return (
    <Box
      bg={bgColor}
      borderRadius="lg"
      borderWidth="1px"
      borderColor={borderColor}
      p={4}
      position="relative"
      opacity={isPast ? 0.8 : 1}
    >
      <Flex justify="space-between" align="flex-start" mb={3}>
        <Box>
          <HStack spacing={2} mb={1}>
            <Badge
              colorScheme={isUpcoming ? 'green' : 'gray'}
              variant="subtle"
              fontSize="xs"
            >
              {isUpcoming ? 'Upcoming' : isPast ? 'Completed' : 'In Progress'}
            </Badge>
            {booking.type === 'video' && (
              <Badge colorScheme="blue" variant="subtle" fontSize="xs">
                <HStack spacing={1}>
                  <FiVideo size={12} />
                  <Text>Video Call</Text>
                </HStack>
              </Badge>
            )}
            {booking.type === 'phone' && (
              <Badge colorScheme="teal" variant="subtle" fontSize="xs">
                <HStack spacing={1}>
                  <FiPhone size={12} />
                  <Text>Phone Call</Text>
                </HStack>
              </Badge>
            )}
          </HStack>
          
          <Heading size="md" mb={2}>
            {isCounselor ? 'Session with Student' : 'Session with Counselor'}
          </Heading>
          
          <HStack spacing={4} color={mutedTextColor} mb={2}>
            <HStack spacing={1}>
              <FiCalendar size={16} />
              <Text fontSize="sm">
                {format(parseISO(booking.dateTime), 'EEEE, MMMM d, yyyy')}
              </Text>
            </HStack>
            <HStack spacing={1}>
              <FiClock size={16} />
              <Text fontSize="sm">
                {format(parseISO(booking.dateTime), 'h:mm a')} -{' '}
                {format(
                  new Date(new Date(booking.dateTime).getTime() + booking.duration * 60000),
                  'h:mm a'
                )}
              </Text>
            </HStack>
          </HStack>
          
          <HStack spacing={1} color={mutedTextColor} mb={3}>
            <FiUser size={16} />
            <Text fontSize="sm">
              {isCounselor ? 'Student' : 'Counselor'}: {otherPerson?.name || 'N/A'}
            </Text>
          </HStack>
          
          {booking.notes && (
            <Box
              bg={useColorModeValue('gray.50', 'gray.600')}
              p={3}
              borderRadius="md"
              mt={2}
            >
              <Text fontSize="sm" fontStyle="italic">
                "{booking.notes}"
              </Text>
            </Box>
          )}
        </Box>
        
        {isUpcoming && (
          <Menu>
            <MenuButton
              as={IconButton}
              aria-label="Booking options"
              icon={<FiMoreVertical />}
              variant="ghost"
              size="sm"
            />
            <MenuList>
              <MenuItem
                icon={<FiX />}
                color="red.500"
                onClick={handleCancel}
                isDisabled={isCanceling}
              >
                {isCanceling ? 'Canceling...' : 'Cancel Session'}
              </MenuItem>
              {booking.type === 'video' && booking.meetingLink && (
                <MenuItem
                  as="a"
                  href={booking.meetingLink}
                  target="_blank"
                  icon={<FiVideo />}
                >
                  Join Meeting
                </MenuItem>
              )}
            </MenuList>
          </Menu>
        )}
      </Flex>
      
      {isUpcoming && (
        <Button
          leftIcon={<FiVideo />}
          colorScheme="blue"
          size="sm"
          w="full"
          as="a"
          href={booking.meetingLink || '#'}
          target="_blank"
          isDisabled={!booking.meetingLink}
        >
          {booking.meetingLink ? 'Join Video Session' : 'Meeting link will be provided soon'}
        </Button>
      )}
    </Box>
  );
};

// Booking form modal
const BookingForm = ({ isOpen, onClose, counselorId, selectedDate, selectedTime }) => {
  const [notes, setNotes] = useState('');
  const [type, setType] = useState('video');
  const toast = useToast();
  const queryClient = useQueryClient();
  
  const { data: counselors = [] } = useQuery('counselors', getCounselors);
  
  const createBookingMutation = useMutation(createBooking, {
    onSuccess: () => {
      queryClient.invalidateQueries('bookings');
      onClose();
      toast({
        title: 'Booking created!',
        description: 'Your counseling session has been scheduled.',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error creating booking',
        description: error.message || 'Failed to create booking',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });
  
  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!selectedDate || !selectedTime) {
      toast({
        title: 'Select date and time',
        description: 'Please select both date and time for your booking.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }
    
    const dateTime = new Date(selectedDate);
    dateTime.setHours(selectedTime.getHours(), selectedTime.getMinutes(), 0, 0);
    
    createBookingMutation.mutate({
      counselorId,
      dateTime: dateTime.toISOString(),
      duration: 60, // 60 minutes by default
      type,
      notes: notes.trim() || undefined,
    });
  };
  
  const selectedCounselor = counselors.find(c => c._id === counselorId);
  
  return (
    <Modal isOpen={isOpen} onClose={onClose} size="lg">
      <ModalOverlay />
      <ModalContent as="form" onSubmit={handleSubmit}>
        <ModalHeader>Book a Counseling Session</ModalHeader>
        <ModalCloseButton />
        <ModalBody>
          <VStack spacing={4}>
            {selectedCounselor && (
              <Box w="100%" p={3} bg={useColorModeValue('gray.50', 'gray.700')} borderRadius="md">
                <Text fontWeight="medium">Counselor:</Text>
                <Text>{selectedCounselor.name}</Text>
                {selectedCounselor.specialties && (
                  <HStack mt={1} spacing={2} flexWrap="wrap">
                    {selectedCounselor.specialties.map((specialty, i) => (
                      <Badge key={i} colorScheme="blue" variant="subtle" fontSize="xs">
                        {specialty}
                      </Badge>
                    ))}
                  </HStack>
                )}
              </Box>
            )}
            
            <SimpleGrid columns={{ base: 1, md: 2 }} gap={4} w="100%">
              <FormControl isRequired>
                <FormLabel>Date</FormLabel>
                <Input
                  type="date"
                  value={selectedDate ? format(selectedDate, 'yyyy-MM-dd') : ''}
                  onChange={(e) => {
                    // This is a read-only field in this modal
                  }}
                  min={format(new Date(), 'yyyy-MM-dd')}
                  disabled
                />
              </FormControl>
              
              <FormControl isRequired>
                <FormLabel>Time</FormLabel>
                <Input
                  type="time"
                  value={selectedTime ? format(selectedTime, 'HH:mm') : ''}
                  onChange={(e) => {
                    // This is a read-only field in this modal
                  }}
                  disabled
                />
              </FormControl>
            </SimpleGrid>
            
            <FormControl>
              <FormLabel>Session Type</FormLabel>
              <Select
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="video">Video Call</option>
                <option value="phone">Phone Call</option>
                <option value="in_person">In-Person</option>
              </Select>
            </FormControl>
            
            <FormControl>
              <FormLabel>Notes (optional)</FormLabel>
              <Textarea
                placeholder="Any specific topics you'd like to discuss?"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
              />
              <Text fontSize="xs" color="gray.500" mt={1}>
                This information will help your counselor prepare for your session.
              </Text>
            </FormControl>
            
            <Alert status="info" borderRadius="md" fontSize="sm">
              <AlertIcon />
              <Box>
                <AlertTitle>Important</AlertTitle>
                <AlertDescription>
                  Please be on time for your session. You'll receive a reminder email 1 hour before.
                </AlertDescription>
              </Box>
            </Alert>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={onClose}>
            Cancel
          </Button>
          <Button
            colorScheme="brand"
            type="submit"
            isLoading={createBookingMutation.isLoading}
            loadingText="Booking..."
          >
            Confirm Booking
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

const BookingsPage = () => {
  const { user } = useAuth();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedCounselor, setSelectedCounselor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  
  const { isOpen, onOpen, onClose } = useDisclosure();
  
  // Fetch counselors and bookings
  const { data: counselors = [], isLoading: isLoadingCounselors } = useQuery(
    'counselors',
    getCounselors
  );
  
  const { data: bookings = [], isLoading: isLoadingBookings } = useQuery(
    'bookings',
    getBookings
  );
  
  // Filter bookings
  const { upcomingBookings, pastBookings } = useMemo(() => {
    const now = new Date();
    const upcoming = [];
    const past = [];
    
    bookings.forEach(booking => {
      const bookingDate = new Date(booking.dateTime);
      if (bookingDate >= now) {
        upcoming.push(booking);
      } else {
        past.push(booking);
      }
    });
    
    // Sort upcoming by date (ascending)
    upcoming.sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
    
    // Sort past by date (descending)
    past.sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
    
    return { upcomingBookings: upcoming, pastBookings: past };
  }, [bookings]);
  
  // Cancel booking mutation
  const cancelBookingMutation = useMutation(cancelBooking, {
    onSuccess: () => {
      queryClient.invalidateQueries('bookings');
      toast({
        title: 'Booking canceled',
        description: 'Your booking has been successfully canceled.',
        status: 'info',
        duration: 5000,
        isClosable: true,
      });
    },
    onError: (error) => {
      toast({
        title: 'Error canceling booking',
        description: error.message || 'Failed to cancel booking',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });
  
  // Handle booking cancellation
  const handleCancelBooking = async (bookingId) => {
    if (window.confirm('Are you sure you want to cancel this booking?')) {
      await cancelBookingMutation.mutateAsync(bookingId);
    }
  };
  
  // Handle new booking flow
  const startNewBooking = (counselor) => {
    setSelectedCounselor(counselor);
    setActiveStep(1);
  };
  
  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setActiveStep(2);
  };
  
  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    onOpen();
  };
  
  // Generate available dates (next 14 days)
  const availableDates = Array.from({ length: 14 }, (_, i) => addDays(new Date(), i));
  
  // Check if a date is available (not fully booked)
  const isDateAvailable = (date) => {
    // In a real app, you would check counselor's availability
    // For now, we'll assume all dates are available
    return true;
  };
  
  // Get available time slots for the selected date
  const availableTimeSlots = useMemo(() => {
    if (!selectedDate) return [];
    
    // In a real app, you would fetch available slots from the API
    // For now, we'll return all time slots
    return TIME_SLOTS;
  }, [selectedDate]);
  
  // Reset booking flow
  const resetBookingFlow = () => {
    setSelectedCounselor(null);
    setSelectedDate(null);
    setSelectedTime(null);
    setActiveStep(0);
  };
  
  return (
    <Box>
      <Flex justify="space-between" align="center" mb={8}>
        <Box>
          <Heading size="lg" mb={1}>
            My Bookings
          </Heading>
          <Text color={useColorModeValue('gray.600', 'gray.300')}>
            Manage your counseling sessions and book new appointments
          </Text>
        </Box>
        <Button
          leftIcon={<FiPlus />}
          colorScheme="brand"
          onClick={() => setActiveStep(1)}
        >
          New Booking
        </Button>
      </Flex>
      
      {/* Booking flow */}
      {activeStep > 0 && (
        <Box
          bg={useColorModeValue('white', 'gray.700')}
          borderRadius="lg"
          borderWidth="1px"
          borderColor={useColorModeValue('gray.200', 'gray.600')}
          p={6}
          mb={6}
        >
          <Flex justify="space-between" align="center" mb={6}>
            <Heading size="md">
              {activeStep === 1 && 'Select a Counselor'}
              {activeStep === 2 && 'Select a Date'}
              {activeStep === 3 && 'Select a Time'}
            </Heading>
            <Button variant="ghost" colorScheme="gray" onClick={resetBookingFlow}>
              Cancel
            </Button>
          </Flex>
          
          {/* Progress steps */}
          <HStack spacing={4} mb={6} justify="center">
            {[1, 2, 3].map((step) => (
              <HStack key={step} spacing={2}>
                <Box
                  w={8}
                  h={8}
                  borderRadius="full"
                  bg={activeStep >= step ? 'brand.500' : 'gray.200'}
                  color={activeStep >= step ? 'white' : 'gray.500'}
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  fontWeight="bold"
                >
                  {step}
                </Box>
                {step < 3 && (
                  <Box
                    w={8}
                    h={1}
                    bg={activeStep > step ? 'brand.500' : 'gray.200'}
                  />
                )}
              </HStack>
            ))}
          </HStack>
          
          {/* Step 1: Select Counselor */}
          {activeStep === 1 && (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
              {isLoadingCounselors ? (
                Array(6).fill().map((_, i) => (
                  <Skeleton key={i} h="120px" borderRadius="md" />
                ))
              ) : (
                counselors.map((counselor) => (
                  <Box
                    key={counselor._id}
                    p={4}
                    borderWidth="1px"
                    borderRadius="md"
                    cursor="pointer"
                    _hover={{
                      borderColor: 'brand.500',
                      boxShadow: 'sm',
                    }}
                    onClick={() => startNewBooking(counselor)}
                  >
                    <HStack spacing={3}>
                      <Avatar
                        name={counselor.name}
                        src={counselor.avatar}
                        size="md"
                        bg="brand.500"
                        color="white"
                      />
                      <Box>
                        <Text fontWeight="medium">{counselor.name}</Text>
                        <Text fontSize="sm" color={useColorModeValue('gray.600', 'gray.300')} noOfLines={1}>
                          {counselor.specialties?.join(', ')}
                        </Text>
                        <HStack spacing={1} mt={1}>
                          {counselor.languages?.map((lang, i) => (
                            <Badge key={i} colorScheme="blue" variant="subtle" fontSize="xs">
                              {lang}
                            </Badge>
                          ))}
                        </HStack>
                      </Box>
                    </HStack>
                  </Box>
                ))
              )}
            </SimpleGrid>
          )}
          
          {/* Step 2: Select Date */}
          {activeStep === 2 && (
            <Box>
              <Text mb={4} color={useColorModeValue('gray.600', 'gray.300')}>
                Select an available date for your session with {selectedCounselor?.name}
              </Text>
              <SimpleGrid columns={{ base: 2, sm: 3, md: 4, lg: 7 }} spacing={3}>
                {availableDates.map((date) => {
                  const isAvailable = isDateAvailable(date);
                  const isSelected = selectedDate && date.toDateString() === selectedDate.toDateString();
                  
                  return (
                    <Button
                      key={date.toISOString()}
                      variant={isSelected ? 'solid' : 'outline'}
                      colorScheme={isSelected ? 'brand' : 'gray'}
                      h="auto"
                      p={3}
                      isDisabled={!isAvailable}
                      onClick={() => handleDateSelect(date)}
                    >
                      <VStack spacing={1}>
                        <Text fontSize="xs">{format(date, 'EEE')}</Text>
                        <Text fontSize="lg" fontWeight="bold">
                          {format(date, 'd')}
                        </Text>
                        <Text fontSize="xs">{format(date, 'MMM')}</Text>
                      </VStack>
                    </Button>
                  );
                })}
              </SimpleGrid>
            </Box>
          )}
          
          {/* Step 3: Select Time */}
          {activeStep === 3 && selectedDate && (
            <Box>
              <Text mb={4} color={useColorModeValue('gray.600', 'gray.300')}>
                Select an available time on {formatDateDisplay(selectedDate)} with{' '}
                {selectedCounselor?.name}
              </Text>
              <SimpleGrid columns={3} spacing={2} maxH="400px" overflowY="auto" p={2}>
                {availableTimeSlots.map((time) => (
                  <Button
                    key={time.toISOString()}
                    variant="outline"
                    size="sm"
                    onClick={() => handleTimeSelect(time)}
                  >
                    {formatTime(time)}
                  </Button>
                ))}
              </SimpleGrid>
            </Box>
          )}
        </Box>
      )}
      
      {/* Bookings List */}
      {activeStep === 0 && (
        <Tabs variant="enclosed" isLazy defaultIndex={0} onChange={(index) => setSelectedTab(index)}>
          <TabList>
            <Tab>Upcoming ({upcomingBookings.length})</Tab>
            <Tab>Past ({pastBookings.length})</Tab>
          </TabList>
          
          <TabPanels mt={4}>
            {/* Upcoming Bookings */}
            <TabPanel p={0}>
              {isLoadingBookings ? (
                <VStack spacing={4}>
                  {Array(3).fill().map((_, i) => (
                    <Skeleton key={i} h="180px" w="100%" borderRadius="lg" />
                  ))}
                </VStack>
              ) : upcomingBookings.length > 0 ? (
                <VStack spacing={4}>
                  {upcomingBookings.map((booking) => (
                    <BookingCard
                      key={booking._id}
                      booking={booking}
                      onCancel={handleCancelBooking}
                      isPast={false}
                    />
                  ))}
                </VStack>
              ) : (
                <Box
                  bg={useColorModeValue('white', 'gray.700')}
                  p={8}
                  borderRadius="lg"
                  borderWidth="1px"
                  borderColor={useColorModeValue('gray.200', 'gray.600')}
                  textAlign="center"
                >
                  <Text fontSize="lg" mb={2}>
                    No upcoming bookings
                  </Text>
                  <Text color={useColorModeValue('gray.600', 'gray.300')} mb={4}>
                    You don't have any upcoming counseling sessions.
                  </Text>
                  <Button
                    leftIcon={<FiPlus />}
                    colorScheme="brand"
                    onClick={() => setActiveStep(1)}
                  >
                    Book a Session
                  </Button>
                </Box>
              )}
            </TabPanel>
            
            {/* Past Bookings */}
            <TabPanel p={0}>
              {isLoadingBookings ? (
                <VStack spacing={4}>
                  {Array(3).fill().map((_, i) => (
                    <Skeleton key={i} h="180px" w="100%" borderRadius="lg" />
                  ))}
                </VStack>
              ) : pastBookings.length > 0 ? (
                <VStack spacing={4}>
                  {pastBookings.map((booking) => (
                    <BookingCard
                      key={booking._id}
                      booking={booking}
                      onCancel={handleCancelBooking}
                      isPast={true}
                    />
                  ))}
                </VStack>
              ) : (
                <Box
                  bg={useColorModeValue('white', 'gray.700')}
                  p={8}
                  borderRadius="lg"
                  borderWidth="1px"
                  borderColor={useColorModeValue('gray.200', 'gray.600')}
                  textAlign="center"
                >
                  <Text fontSize="lg" mb={2}>
                    No past bookings
                  </Text>
                  <Text color={useColorModeValue('gray.600', 'gray.300')}>
                    Your past counseling sessions will appear here.
                  </Text>
                </Box>
              )}
            </TabPanel>
          </TabPanels>
        </Tabs>
      )}
      
      {/* Booking Form Modal */}
      <BookingForm
        isOpen={isOpen}
        onClose={() => {
          onClose();
          resetBookingFlow();
        }}
        counselorId={selectedCounselor?._id}
        selectedDate={selectedDate}
        selectedTime={selectedTime}
      />
    </Box>
  );
};

export default BookingsPage;
