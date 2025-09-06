import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Box, useColorModeValue } from '@chakra-ui/react';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const MoodChart = ({ data = [] }) => {
  const textColor = useColorModeValue('gray.800', 'white');
  const gridColor = useColorModeValue('rgba(0, 0, 0, 0.1)', 'rgba(255, 255, 255, 0.1)');
  const pointBackgroundColor = useColorModeValue('white', 'rgba(26, 32, 44, 1)');
  const pointBorderColor = useColorModeValue('rgba(99, 102, 241, 1)', 'rgba(129, 140, 248, 1)');

  // Process data for the chart
  const chartData = useMemo(() => {
    // Sort data by date (oldest first)
    const sortedData = [...data].sort((a, b) => new Date(a.date) - new Date(b.date));

    // Get labels (dates) and mood values
    const labels = sortedData.map(entry => {
      const date = new Date(entry.date);
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const moodValues = sortedData.map(entry => entry.moodLevel);

    // Generate gradient for the area under the line
    const generateGradient = (ctx) => {
      const gradient = ctx.createLinearGradient(0, 0, 0, 400);
      gradient.addColorStop(0, 'rgba(79, 70, 229, 0.2)');
      gradient.addColorStop(1, 'rgba(79, 70, 229, 0)');
      return gradient;
    };

    return {
      labels,
      datasets: [
        {
          label: 'Mood Level',
          data: moodValues,
          borderColor: 'rgba(99, 102, 241, 1)',
          backgroundColor: (context) => {
            const chart = context.chart;
            const { ctx, chartArea } = chart;
            
            if (!chartArea) return null;
            return generateGradient(ctx);
          },
          borderWidth: 2,
          pointBackgroundColor: pointBackgroundColor,
          pointBorderColor: pointBorderColor,
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.3,
          fill: true,
        },
      ],
    };
  }, [data, pointBackgroundColor, pointBorderColor]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: useColorModeValue('white', 'rgba(26, 32, 44, 1)'),
        titleColor: textColor,
        bodyColor: textColor,
        borderColor: 'rgba(0, 0, 0, 0.1)',
        borderWidth: 1,
        padding: 12,
        callbacks: {
          label: (context) => {
            const value = context.parsed.y;
            let moodText = '';
            
            if (value >= 4) moodText = 'Great';
            else if (value >= 3) moodText = 'Good';
            else if (value >= 2) moodText = 'Neutral';
            else if (value >= 1) moodText = 'Bad';
            else moodText = 'Very Bad';
            
            return `Mood: ${value.toFixed(1)} (${moodText})`;
          },
          title: (context) => {
            const date = new Date(data[context[0].dataIndex].date);
            return date.toLocaleDateString('en-US', { 
              weekday: 'short', 
              month: 'short', 
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });
          },
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          color: textColor,
          maxRotation: 45,
          minRotation: 45,
        },
      },
      y: {
        min: 0,
        max: 5,
        ticks: {
          stepSize: 1,
          color: textColor,
          callback: (value) => {
            if (value === 5) return 'Great';
            if (value === 4) return 'Good';
            if (value === 3) return 'Neutral';
            if (value === 2) return 'Bad';
            if (value === 1) return 'Very Bad';
            return '';
          },
        },
        grid: {
          color: gridColor,
        },
      },
    },
    elements: {
      line: {
        borderJoinStyle: 'round',
      },
    },
  };

  return (
    <Box w="100%" h="300px" position="relative">
      <Line data={chartData} options={options} />
    </Box>
  );
};

export default MoodChart;
