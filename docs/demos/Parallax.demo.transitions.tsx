import { Parallax, ParallaxProps } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo(props: ParallaxProps) {
  return (
    <Center w="100%" h={340}>
      <Parallax {...props} w={{ base: '100%', xs: 320 }}>
        <Paper shadow="md" radius="lg" p="xl" withBorder>
          <Title order={3}>Transitions</Title>
          <Text size="sm" c="dimmed" mt="xs">
            Enter from an edge, move around, then leave: three durations, one for each.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Center w="100%" h={340}>
      <Parallax{{props}} w={{ base: '100%', xs: 320 }}>
        <Paper shadow="md" radius="lg" p="xl" withBorder>
          <Title order={3}>Transitions</Title>
          <Text size="sm" c="dimmed" mt="xs">
            Enter from an edge, move around, then leave: three durations, one
            for each.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}
`;

export const transitions: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  controls: [
    {
      prop: 'transitionDuration',
      type: 'number',
      initialValue: 600,
      libraryValue: 300,
      min: 0,
      max: 2000,
      step: 50,
    },
    {
      prop: 'hoverTransitionDuration',
      type: 'number',
      initialValue: 80,
      // No fixed library value: it defaults to a third of transitionDuration
      libraryValue: null,
      min: 0,
      max: 1000,
      step: 10,
    },
    {
      prop: 'enterTransitionDuration',
      type: 'number',
      initialValue: 250,
      // Unset by default
      libraryValue: null,
      min: 0,
      max: 1000,
      step: 10,
    },
    {
      prop: 'transitionEasing',
      type: 'string',
      initialValue: 'ease-out',
      libraryValue: 'ease-out',
    },
  ],
};
