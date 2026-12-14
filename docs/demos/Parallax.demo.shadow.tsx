import { Parallax, ParallaxProps } from '@gfazioli/mantine-parallax';
import { Box, Center, Paper, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo(props: ParallaxProps) {
  return (
    <Center w="100%" h={320}>
      <Parallax {...props} p="xl" radius="lg" bg="blue">
        {/* The first child moves less than the panel above it and reads as its shadow */}
        <Box
          pos="absolute"
          w={{ base: 220, xs: 280 }}
          h={180}
          bdrs="lg"
          bg="var(--mantine-color-dark-9)"
          opacity={0.5}
          style={{ boxShadow: 'var(--mantine-shadow-xl)' }}
        />
        <Paper w={{ base: 220, xs: 280 }} h={180} radius="lg" p="md">
          <Title order={3}>Parallax</Title>
          <Text c="dimmed" mt="xs">
            A hand-made shadow: the panel moves twice as far as the box under it.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Box, Center, Paper, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Center w="100%" h={320}>
      <Parallax{{props}} p="xl" radius="lg" bg="blue">
        {/* The first child moves less than the panel above it and reads as its shadow */}
        <Box
          pos="absolute"
          w={{ base: 220, xs: 280 }}
          h={180}
          bdrs="lg"
          bg="var(--mantine-color-dark-9)"
          opacity={0.5}
          style={{ boxShadow: 'var(--mantine-shadow-xl)' }}
        />
        <Paper w={{ base: 220, xs: 280 }} h={180} radius="lg" p="md">
          <Title order={3}>Parallax</Title>
          <Text c="dimmed" mt="xs">
            A hand-made shadow: the panel moves twice as far as the box under
            it.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}
`;

export const shadow: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  controls: [
    {
      prop: 'contentParallax',
      type: 'boolean',
      initialValue: true,
      libraryValue: false,
    },
    {
      prop: 'contentParallaxDistance',
      type: 'number',
      initialValue: 0.8,
      libraryValue: 0,
      min: 0,
      max: 2,
      step: 0.05,
    },
    {
      prop: 'threshold',
      type: 'number',
      initialValue: 40,
      libraryValue: 40,
      min: 2,
      max: 100,
      step: 1,
    },
    {
      prop: 'hoverScale',
      type: 'number',
      initialValue: 1,
      libraryValue: 1,
      min: 0.8,
      max: 1.2,
      step: 0.01,
    },
  ],
};
