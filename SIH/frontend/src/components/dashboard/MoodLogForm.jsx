import { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalBody,
  ModalCloseButton,
  Button,
  VStack,
  Text,
  Textarea,
  useToast,
  HStack,
  IconButton,
  Tooltip,
  useColorModeValue,
} from '@chakra-ui/react';
import { FaRegSmile, FaRegMeh, FaRegFrown, FaRegGrinBeam, FaRegSadTear } from 'react-icons/fa';
import { logMood } from '../../api/mood';

const moodOptions = [
  { value: 1, icon: FaRegSadTear, label: 'Very Bad', color: 'red.500' },
  { value: 2, icon: FaRegFrown, label: 'Bad', color: 'orange.500' },
  { value: 3, icon: FaRegMeh, label: 'Neutral', color: 'yellow.500' },
  { value: 4, icon: FaRegSmile, label: 'Good', color: 'blue.500' },
  { value: 5, icon: FaRegGrinBeam, label: 'Great', color: 'green.500' },
];

const MoodLogForm = ({ isOpen, onClose }) => {
  const [mood, setMood] = useState(null);
  const [notes, setNotes] = useState('');
  const toast = useToast();
  const queryClient = useQueryClient();
  
  const resetForm = () => {
    setMood(null);
    setNotes('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const moodMutation = useMutation(logMood, {
    onSuccess: () => {
      queryClient.invalidateQueries('moodHistory');
      queryClient.invalidateQueries('moodStats');
      toast({
        title: 'Mood logged successfully!',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      handleClose();
    },
    onError: (error) => {
      toast({
        title: 'Error logging mood',
        description: error.message || 'An error occurred while logging your mood.',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });

  const handleSubmit = () => {
    if (mood === null) {
      toast({
        title: 'Select your mood',
        description: 'Please select how you\'re feeling today.',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    moodMutation.mutate({
      moodLevel: mood,
      notes: notes.trim() || undefined,
    });
  };

  const hoverBg = useColorModeValue('gray.100', 'gray.600');
  const selectedBg = useColorModeValue('blue.50', 'blue.900');
  const selectedBorderColor = useColorModeValue('blue.200', 'blue.600');

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md" isCentered>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>How are you feeling today?</ModalHeader>
        <ModalCloseButton />
        <ModalBody pb={6}>
          <VStack spacing={6}>
            <HStack spacing={4} justify="center" w="100%" flexWrap="wrap">
              {moodOptions.map((option) => {
                const IconComponent = option.icon;
                const isSelected = mood === option.value;
                
                return (
                  <Tooltip key={option.value} label={option.label} placement="top">
                    <IconButton
                      aria-label={option.label}
                      icon={<IconComponent size={24} />}
                      boxSize="60px"
                      fontSize="2xl"
                      color={isSelected ? option.color : 'gray.400'}
                      bg={isSelected ? selectedBg : 'transparent'}
                      borderWidth="2px"
                      borderColor={isSelected ? selectedBorderColor : 'transparent'}
                      _hover={{
                        bg: isSelected ? selectedBg : hoverBg,
                        transform: 'scale(1.1)',
                      }}
                      transition="all 0.2s"
                      onClick={() => setMood(option.value)}
                    />
                  </Tooltip>
                );
              })}
            </HStack>

            <VStack w="100%" spacing={2} align="stretch">
              <Text fontWeight="medium">Notes (optional)</Text>
              <Textarea
                placeholder="Add any notes about how you're feeling..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={4}
                resize="vertical"
              />
              <Text fontSize="sm" color="gray.500">
                Your notes are private and only visible to you.
              </Text>
            </VStack>
          </VStack>
        </ModalBody>

        <ModalFooter>
          <Button variant="ghost" mr={3} onClick={handleClose}>
            Cancel
          </Button>
          <Button
            colorScheme="brand"
            onClick={handleSubmit}
            isLoading={moodMutation.isLoading}
            loadingText="Saving..."
            isDisabled={mood === null}
          >
            Save Mood
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
};

export default MoodLogForm;
