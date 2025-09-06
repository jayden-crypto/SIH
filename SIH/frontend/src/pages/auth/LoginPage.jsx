import { useState } from 'react';
import { Link as RouterLink, useNavigate, useLocation } from 'react-router-dom';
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
  Icon,
} from '@chakra-ui/react';
import { ViewIcon, ViewOffIcon, EmailIcon, LockIcon } from '@chakra-ui/icons';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import { login } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const { login: loginContext } = useAuth();
  
  const from = location.state?.from?.pathname || '/dashboard';
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  const loginMutation = useMutation(login, {
    onSuccess: (data) => {
      loginContext(data.user, data.token);
      navigate(from, { replace: true });
      
      toast({
        title: 'Login successful',
        description: 'Welcome back!',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    },
    onError: (error) => {
      const message = error.response?.data?.message || 'An error occurred during login';
      
      toast({
        title: 'Login failed',
        description: message,
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    },
  });

  const onSubmit = async (data) => {
    try {
      await loginMutation.mutateAsync({
        email: data.email,
        password: data.password,
      });
    } catch (error) {
      // Error is handled by the mutation's onError
    }
  };

  // Handle social login (placeholder)
  const handleSocialLogin = (provider) => {
    // In a real app, this would redirect to the OAuth provider
    console.log(`Logging in with ${provider}`);
    // For demo purposes, we'll show a toast
    toast({
      title: 'Social Login',
      description: `Redirecting to ${provider} login...`,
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
              Welcome back!
            </Heading>
            <Text fontSize="lg" color={useColorModeValue('gray.600', 'gray.300')}>
              Sign in to your account to continue
            </Text>
          </Stack>

          {/* Social Login Buttons */}
          <Stack spacing={4}>
            <Button
              variant="outline"
              leftIcon={<Icon as={FaGoogle} color="red.500" />}
              onClick={() => handleSocialLogin('Google')}
            >
              Continue with Google
            </Button>
            <Button
              variant="outline"
              leftIcon={<Icon as={FaGithub} />}
              onClick={() => handleSocialLogin('GitHub')}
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

          {/* Email/Password Form */}
          <form onSubmit={handleSubmit(onSubmit)}>
            <Stack spacing={4}>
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

              <Flex justify="flex-end">
                <Button
                  as={RouterLink}
                  to="/forgot-password"
                  variant="link"
                  colorScheme="brand"
                  size="sm"
                >
                  Forgot password?
                </Button>
              </Flex>

              <Button
                type="submit"
                colorScheme="brand"
                size="lg"
                fontSize="md"
                isLoading={isSubmitting}
                loadingText="Signing in..."
              >
                Sign in
              </Button>
            </Stack>
          </form>

          <Text textAlign="center" mt={4}>
            Don't have an account?{' '}
            <Button
              as={RouterLink}
              to="/register"
              variant="link"
              colorScheme="brand"
              ml={1}
            >
              Sign up
            </Button>
          </Text>
        </Stack>
      </Box>
    </Flex>
  );
};

export default LoginPage;
