import { Parallax, ParallaxProps } from '@gfazioli/mantine-parallax';
import { Center, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo(props: ParallaxProps) {
  return (
    <Center w="100%" h={300}>
      <Parallax
        {...props}
        w={{ base: '100%', xs: 300 }}
        h={200}
        p="md"
        radius="md"
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Title order={3}>Parallax</Title>
        <Text c="dimmed" mt="sm">
          Each child moves by its index: this text twice as far as the title.
        </Text>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Center w="100%" h={300}>
      <Parallax
        {{props}}
        w={{ base: '100%', xs: 300 }}
        h={200}
        p="md"
        radius="md"
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Title order={3}>Parallax</Title>
        <Text c="dimmed" mt="sm">
          Each child moves by its index: this text twice as far as the title.
        </Text>
      </Parallax>
    </Center>
  );
}
`;

export const parallax: MantineDemo = {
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
      initialValue: 0.3,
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
  ],
};
