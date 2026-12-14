import { Parallax, ParallaxProps } from '@gfazioli/mantine-parallax';
import { Badge, Button, Card, Center, Group, Image, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';

function Demo(props: ParallaxProps) {
  return (
    <Center w="100%" h={480}>
      <Parallax {...props} w={{ base: '100%', xs: 400 }} radius="md">
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Card.Section>
            <Image
              src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-8.png"
              height={160}
              alt="Norway"
            />
          </Card.Section>

          <Group justify="space-between" mt="md" mb="xs">
            <Text fw={500}>Norway Fjord Adventures</Text>
            <Badge color="pink">On Sale</Badge>
          </Group>

          <Text size="sm" c="dimmed">
            With Fjord Tours you can explore more of the magical fjord landscapes with tours and
            activities on and around the fjords of Norway
          </Text>

          <Button color="blue" fullWidth mt="md" radius="md">
            Book classic tour now
          </Button>
        </Card>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Badge, Button, Card, Center, Group, Image, Text } from '@mantine/core';

function Demo() {
  return (
    <Center w="100%" h={480}>
      <Parallax{{props}} w={{ base: '100%', xs: 400 }} radius="md">
        <Card shadow="sm" padding="lg" radius="md" withBorder>
          <Card.Section>
            <Image
              src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-8.png"
              height={160}
              alt="Norway"
            />
          </Card.Section>

          <Group justify="space-between" mt="md" mb="xs">
            <Text fw={500}>Norway Fjord Adventures</Text>
            <Badge color="pink">On Sale</Badge>
          </Group>

          <Text size="sm" c="dimmed">
            With Fjord Tours you can explore more of the magical fjord
            landscapes with tours and activities on and around the fjords of
            Norway
          </Text>

          <Button color="blue" fullWidth mt="md" radius="md">
            Book classic tour now
          </Button>
        </Card>
      </Parallax>
    </Center>
  );
}
`;

export const configurator: MantineDemo = {
  type: 'configurator',
  component: Demo,
  code,
  controls: [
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
      prop: 'perspective',
      type: 'number',
      initialValue: 1000,
      libraryValue: 1000,
      min: 100,
      max: 10000,
      step: 50,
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
    {
      prop: 'resetOnLeave',
      type: 'boolean',
      initialValue: true,
      libraryValue: true,
    },
    {
      prop: 'invertRotation',
      type: 'boolean',
      initialValue: false,
      libraryValue: false,
    },
    {
      prop: 'disabled',
      type: 'boolean',
      initialValue: false,
      libraryValue: false,
    },
  ],
};
