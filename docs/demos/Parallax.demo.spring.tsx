import { Parallax, ParallaxProps } from '@gfazioli/mantine-parallax';
import { Card, Center, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo(props: ParallaxProps) {
  return (
    <Center w="100%" h={420}>
      <Parallax
        {...props}
        w={{ base: '100%', xs: 320 }}
        radius="lg"
        lightOverlay
        lightMotion="transform"
        style={{ '--parallax-light-rest-opacity': 0 }}
      >
        <Card radius="lg" padding="lg" withBorder>
          <Card.Section
            h={140}
            bg="linear-gradient(135deg, var(--mantine-color-teal-5), var(--mantine-color-blue-7))"
          />
          <Title order={3} mt="md">
            Spring physics
          </Title>
          <Text size="sm" c="dimmed" mt="xs">
            Sweep the pointer across the card, then leave it: it settles with a little overshoot.
          </Text>
        </Card>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Card, Center, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Center w="100%" h={420}>
      <Parallax
        {{props}}
        w={{ base: '100%', xs: 320 }}
        radius="lg"
        lightOverlay
        lightMotion="transform"
        style={{ '--parallax-light-rest-opacity': 0 }}
      >
        <Card radius="lg" padding="lg" withBorder>
          <Card.Section
            h={140}
            bg="linear-gradient(135deg, var(--mantine-color-teal-5), var(--mantine-color-blue-7))"
          />
          <Title order={3} mt="md">
            Spring physics
          </Title>
          <Text size="sm" c="dimmed" mt="xs">
            Sweep the pointer across the card, then leave it: it settles with
            a little overshoot.
          </Text>
        </Card>
      </Parallax>
    </Center>
  );
}
`;

export const spring: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  controls: [
    {
      prop: 'springEffect',
      type: 'boolean',
      initialValue: true,
      libraryValue: false,
    },
    {
      prop: 'springStiffness',
      type: 'number',
      initialValue: 170,
      libraryValue: 150,
      min: 10,
      max: 500,
      step: 10,
    },
    {
      prop: 'springDamping',
      type: 'number',
      initialValue: 14,
      libraryValue: 12,
      min: 1,
      max: 40,
      step: 1,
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
      prop: 'lightEffect',
      type: 'boolean',
      initialValue: true,
      libraryValue: false,
    },
    {
      prop: 'shadowEffect',
      type: 'boolean',
      initialValue: true,
      libraryValue: false,
    },
  ],
};
