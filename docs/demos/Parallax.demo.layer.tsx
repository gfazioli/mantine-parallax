import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo() {
  return (
    <Center h={360}>
      <Parallax
        w={{ base: '100%', xs: 340 }}
        h={260}
        p="xl"
        radius="lg"
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Parallax.Layer depth={0.25}>
          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
            Depth 0.25
          </Text>
        </Parallax.Layer>
        <Parallax.Layer depth={0.5}>
          <Title order={3} mt="xs">
            Parallax layers
          </Title>
        </Parallax.Layer>
        <Parallax.Layer depth={0.8}>
          <Text c="dimmed" mt="sm">
            Each layer moves at its own speed, set by its depth.
          </Text>
        </Parallax.Layer>
        <Parallax.Layer depth={1.2}>
          <Text c="blue" mt="lg" size="xl" fw={900}>
            Hover me
          </Text>
        </Parallax.Layer>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Text, Title } from '@mantine/core';

function Demo() {
  return (
    <Center h={360}>
      <Parallax
        w={{ base: '100%', xs: 340 }}
        h={260}
        p="xl"
        radius="lg"
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Parallax.Layer depth={0.25}>
          <Text size="xs" c="dimmed" tt="uppercase" fw={700}>
            Depth 0.25
          </Text>
        </Parallax.Layer>
        <Parallax.Layer depth={0.5}>
          <Title order={3} mt="xs">
            Parallax layers
          </Title>
        </Parallax.Layer>
        <Parallax.Layer depth={0.8}>
          <Text c="dimmed" mt="sm">
            Each layer moves at its own speed, set by its depth.
          </Text>
        </Parallax.Layer>
        <Parallax.Layer depth={1.2}>
          <Text c="blue" mt="lg" size="xl" fw={900}>
            Hover me
          </Text>
        </Parallax.Layer>
      </Parallax>
    </Center>
  );
}
`;

export const layer: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
