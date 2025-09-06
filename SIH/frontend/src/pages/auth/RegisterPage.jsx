import { useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useMutation } from 'react-query';
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Input,
  InputGroup,
  InputRightElement,
  Stack,
  Text,
  useColorModeValue,
  useToast,
  Heading,
  Divider,
  Select,
  Icon,
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon, EmailIcon, LockIcon, AtSignIcon } from '@chakra-ui/icons';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import { register } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();
  const toast = useToast();
  const { login: loginContext } = useAuth();
  
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm();

  const registerMutation = useMutation(register, {
    onSuccess: (data) => {
      loginContext(data.user, data.token);
      navigate('/dashboard');
      
      toast({
        title: 'Account created successfully',
        description: 'Welcome to MindGarden!',
        status: 'success',
        duration: 5000,
        isClosable: true,
      });
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'An error occurred during registration';
      
      toast({
        title: 'Registration failed',
        description: message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });

  const onSubmit = async (data) => {
    try {
      await registerMutation.mutateAsync({
        username: data.username,
        email: data.email,
        password: data.password,
        role: data.role,
      });
    } catch (error) {
      // Error is handled by the mutation's onError
    }
  };

  // Handle social registration (placeholder)
  const handleSocialRegister = (provider) => {
    // In a real app, this would redirect to the OAuth provider
    console.log(`Registering with ${provider}`);
    // For demo purposes, we'll show a toast
    toast({
      title: 'Social Registration',
      description: `Redirecting to ${provider}...`,
      status: 'info',
      duration: 3000,
      isClosable: true,
    });
  };

  return (
    <Flex
      minH="100vh"
      align="center"
      justify="center"
      bg={useColorModeValue('gray.50', 'gray.800')}
      py={12}
      px={4}
    >
      <Box
        maxW="md"
        w="full"
        bg={useColorModeValue('white', 'gray.700')}
        rounded={'lg'}
        boxShadow={'lg'}
        p={8}
      >
        <Stack spacing={8}>
          <Stack spacing={4} textAlign="center">
            <Heading fontSize="3xl" fontWeight="bold">
              Create an account
            </Heading>
            <Text fontSize="lg" color={useColorModeValue('gray.600', 'gray.300')}>
              Join MindGarden and start your mental wellbeing journey
            </Text>
          </Stack>

          {/* Social Registration Buttons */}
          <Stack spacing={4}>
            <Button
              variant="outline"
              leftIcon={<Icon as={FaGoogle} color="red.500" />}
              onClick={() => handleSocialRegister('Google')}
            >
              Continue with Google
            </Button>
            <Button
              variant="outline"
              leftIcon={<Icon as={FaGithub} />}
              onClick={() => handleSocialRegister('GitHub')}
            >
              Continue with GitHub
            </Button>
          </Stack>

          <Flex align="center" my={4}>
            <Divider />
            <Text px={4} color="gray.500">
              OR
            </Text>
            <Divider />
          </Flex>

          {/* Registration Form */}
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={4}>
              <FormControl id="username" isInvalid={errors.username}>
                <FormLabel>Username</FormLabel>
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <AtSignIcon color="gray.300" />
                  </InputLeftElement>
                  <Input
                    type="text"
                    placeholder="johndoe"
                    {...register('username', {
                      required: 'Username is required',
                      minLength: {
                        value: 3,
                        message: 'Username must be at least 3 characters',
                      },
                    })}
                  />
                </InputGroup>
                <FormErrorMessage>
                  {errors.username && errors.username.message}
                </FormErrorMessage>
              </FormControl>

              <FormControl id="email" isInvalid={errors.email}>
                <FormLabel>Email address</FormLabel>
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <EmailIcon color="gray.300" />
                  </InputLeftElement>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: 'Invalid email address',
                      },
                    })}
                  />
                </InputGroup>
                <FormErrorMessage>
                  {errors.email && errors.email.message}
                </FormErrorMessage>
              </FormControl>

              <FormControl id="role" isInvalid={errors.role}>
                <FormLabel>I am a</FormLabel>
                <Select
                  placeholder="Select role"
                  {...register('role', {
                    required: 'Please select a role',
                  })}
                >
                  <option value="student">Student</option>
                  <option value="counselor">Counselor</option>
                </Select>
                <FormErrorMessage>
                  {errors.role && errors.role.message}
                </FormErrorMessage>
              </FormControl>

              <FormControl id="password" isInvalid={errors.password}>
                <FormLabel>Password</FormLabel>
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <LockIcon color="gray.300" />
                  </InputLeftElement>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    {...register('password', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters',
                      },
                    })}
                  />
                  <InputRightElement>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowPassword(!showPassword)}
                      _hover={{ bg: 'transparent' }}
                    >
                      {showPassword ? <ViewOffIcon /> : <ViewIcon />}
                    </Button>
                  </InputRightElement>
                </InputGroup>
                <FormErrorMessage>
                  {errors.password && errors.password.message}
                </FormErrorMessage>
              </FormControl>

              <FormControl id="confirmPassword" isInvalid={errors.confirmPassword}>
                <FormLabel>Confirm Password</FormLabel>
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <LockIcon color="gray.300" />
                  </InputLeftElement>
                  <Input
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    {...register('confirmPassword', {
                      required: 'Please confirm your password',
                      validate: (value) =>
                        value === watch('password') || "Passwords don't match",
                    })}
                  />
                  <InputRightElement>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      _hover={{ bg: 'transparent' }}
                    >
                      {showConfirmPassword ? <ViewOffIcon /> : <ViewIcon />}
                    </Button>
                  </InputRightElement>
                </InputGroup>
                <FormErrorMessage>
                  {errors.confirmPassword && errors.confirmPassword.message}
                </FormErrorMessage>
              </FormControl>

              <Button
                type="submit"
                colorScheme="brand"
                size="lg"
                fontSize="md"
                mt={4}
                isLoading={isSubmitting}
                loadingText="Creating account..."
              >
                Create account
              </Button>
            </Stack>
          </form>

          <Text textAlign="center" mt={4}>
            Already have an account?{' '}
            <Button
              as={RouterLink}
              to="/login"
              variant="link"
              colorScheme="brand"
              ml={1}
            >
              Sign in
            </Button>
          </Text>
        </Stack>
      </Box>
    </Flex>
  );
};

export default RegisterPage;
