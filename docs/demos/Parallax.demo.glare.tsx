import { Parallax, ParallaxProps } from '@gfazioli/mantine-parallax';
import { Center, Stack, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo(props: ParallaxProps) {
  return (
    <Center w="100%" h={400}>
      <Parallax
        {...props}
        w={{ base: '100%', xs: 320 }}
        h={280}
        p="xl"
        radius="lg"
        threshold={24}
        glareEffect
        lightOverlay
        lightMotion="transform"
        style={{ '--parallax-light-rest-opacity': 0 }}
        bg="linear-gradient(135deg, var(--mantine-color-indigo-6), var(--mantine-color-grape-6))"
      >
        <Stack justify="flex-end" h="100%" gap={4}>
          <Title order={3} c="white">
            Glare and light
          </Title>
          <Text c="white" size="sm">
            Switch the glare type and move the pointer across the card.
          </Text>
        </Stack>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Stack, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Center w="100%" h={400}>
      <Parallax
        {{props}}
        w={{ base: '100%', xs: 320 }}
        h={280}
        p="xl"
        radius="lg"
        threshold={24}
        glareEffect
        lightOverlay
        lightMotion="transform"
        style={{ '--parallax-light-rest-opacity': 0 }}
        bg="linear-gradient(135deg, var(--mantine-color-indigo-6), var(--mantine-color-grape-6))"
      >
        <Stack justify="flex-end" h="100%" gap={4}>
          <Title order={3} c="white">
            Glare and light
          </Title>
          <Text c="white" size="sm">
            Switch the glare type and move the pointer across the card.
          </Text>
        </Stack>
      </Parallax>
    </Center>
  );
}
`;

export const glare: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  controls: [
    {
      prop: 'glareType',
      type: 'segmented',
      data: [
        { label: 'Band', value: 'band' },
        { label: 'Spot', value: 'spot' },
        { label: 'Sheen', value: 'sheen' },
      ],
      initialValue: 'spot',
      libraryValue: 'band',
    },
    {
      prop: 'glareMaxOpacity',
      type: 'number',
      initialValue: 0.4,
      libraryValue: 0.4,
      min: 0,
      max: 1,
      step: 0.05,
    },
    {
      prop: 'glareSize',
      type: 'number',
      initialValue: 30,
      libraryValue: 30,
      min: 5,
      max: 80,
      step: 1,
    },
    {
      prop: 'glareOverlay',
      type: 'boolean',
      initialValue: true,
      libraryValue: true,
    },
    {
      prop: 'lightEffect',
      type: 'boolean',
      initialValue: true,
      libraryValue: false,
    },
  ],
};
