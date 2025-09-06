import React from 'react';
import { Box, Heading, Text } from '@chakra-ui/react';

const AdminDashboardPage = () => {
  return (
    <Box p={4}>
      <Heading as="h1" size="xl" mb={4}>
        Admin Dashboard
      </Heading>
      <Text>This is a placeholder for the admin dashboard.</Text>
      <Text mt={4} color="gray.500">
        TODO: Implement admin dashboard functionality
      </Text>
    </Box>
  );
};

export default AdminDashboardPage;
