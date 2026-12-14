import { Parallax, ParallaxProps } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo(props: ParallaxProps) {
  return (
    <Center w="100%" h={380}>
      <Parallax {...props} w={{ base: '100%', xs: 320 }} radius="lg" threshold={24}>
        <Paper radius="lg" p="xl">
          <Title order={3}>Elevation</Title>
          <Text size="sm" c="dimmed" mt="xs">
            The shadow sits below the card, follows the tilt and deepens while you hover.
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
    <Center w="100%" h={380}>
      <Parallax{{props}} w={{ base: '100%', xs: 320 }} radius="lg" threshold={24}>
        <Paper radius="lg" p="xl">
          <Title order={3}>Elevation</Title>
          <Text size="sm" c="dimmed" mt="xs">
            The shadow sits below the card, follows the tilt and deepens
            while you hover.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}
`;

export const dynamicShadow: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  controls: [
    {
      prop: 'shadowEffect',
      type: 'boolean',
      initialValue: true,
      libraryValue: false,
    },
    {
      prop: 'shadowElevation',
      type: 'number',
      initialValue: 14,
      libraryValue: 0,
      min: 0,
      max: 40,
      step: 1,
    },
    {
      prop: 'shadowBlur',
      type: 'number',
      initialValue: 30,
      libraryValue: 30,
      min: 0,
      max: 100,
      step: 1,
    },
    {
      prop: 'shadowOffset',
      type: 'number',
      initialValue: 0.8,
      libraryValue: 0.8,
      min: 0,
      max: 3,
      step: 0.1,
    },
  ],
};
