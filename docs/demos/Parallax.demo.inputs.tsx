import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, SimpleGrid, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 3 }} py="xl">
      <Parallax
        h={140}
        radius="lg"
        threshold={24}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%" p="md">
          <Text fw={600} ta="center">
            Drag
          </Text>
        </Center>
      </Parallax>

      <Parallax
        h={140}
        radius="lg"
        threshold={24}
        gyroscopeEnabled
        touchEnabled={false}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%" p="md">
          <Text fw={600} ta="center">
            Tilt your phone
          </Text>
        </Center>
      </Parallax>

      <Parallax
        h={140}
        radius="lg"
        threshold={24}
        keyboardEnabled
        touchEnabled={false}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%" p="md">
          <Text fw={600} ta="center">
            Tab here, then arrow keys
          </Text>
        </Center>
      </Parallax>
    </SimpleGrid>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, SimpleGrid, Text } from '@mantine/core';

function Demo() {
  return (
    <SimpleGrid cols={{ base: 1, xs: 3 }} py="xl">
      <Parallax
        h={140}
        radius="lg"
        threshold={24}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%" p="md">
          <Text fw={600} ta="center">
            Drag
          </Text>
        </Center>
      </Parallax>

      <Parallax
        h={140}
        radius="lg"
        threshold={24}
        gyroscopeEnabled
        touchEnabled={false}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%" p="md">
          <Text fw={600} ta="center">
            Tilt your phone
          </Text>
        </Center>
      </Parallax>

      <Parallax
        h={140}
        radius="lg"
        threshold={24}
        keyboardEnabled
        touchEnabled={false}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%" p="md">
          <Text fw={600} ta="center">
            Tab here, then arrow keys
          </Text>
        </Center>
      </Parallax>
    </SimpleGrid>
  );
}
`;

export const inputs: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
