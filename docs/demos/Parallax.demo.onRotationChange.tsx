import { Parallax } from '@gfazioli/mantine-parallax';
import { Badge, Card, Center, Code, Group, Stack, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import { useState } from 'react';

function Demo() {
  const [info, setInfo] = useState({ rotateX: 0, rotateY: 0, isHovering: false });

  return (
    <Stack align="center" gap="md">
      <Center w="100%" h={260}>
        <Parallax
          w={{ base: '100%', xs: 300 }}
          radius="md"
          lightEffect
          lightOverlay
          lightMotion="transform"
          style={{ '--parallax-light-rest-opacity': 0 }}
          onRotationChange={setInfo}
        >
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={500}>Hover this card</Text>
            <Text size="sm" c="dimmed">
              The rotation values are displayed below in real time.
            </Text>
          </Card>
        </Parallax>
      </Center>
      <Group>
        <Badge color={info.isHovering ? 'green' : 'gray'} variant="filled">
          {info.isHovering ? 'Hovering' : 'Idle'}
        </Badge>
        <Code>
          X: {info.rotateX.toFixed(1)}° Y: {info.rotateY.toFixed(1)}°
        </Code>
      </Group>
    </Stack>
  );
}

const code = `
import { useState } from 'react';
import { Parallax } from '@gfazioli/mantine-parallax';
import { Badge, Card, Center, Code, Group, Stack, Text } from '@mantine/core';

function Demo() {
  const [info, setInfo] = useState({ rotateX: 0, rotateY: 0, isHovering: false });

  return (
    <Stack align="center" gap="md">
      <Center w="100%" h={260}>
        <Parallax
          w={{ base: '100%', xs: 300 }}
          radius="md"
          lightEffect
          lightOverlay
          lightMotion="transform"
          style={{ '--parallax-light-rest-opacity': 0 }}
          onRotationChange={setInfo}
        >
          <Card shadow="sm" padding="lg" radius="md" withBorder>
            <Text fw={500}>Hover this card</Text>
            <Text size="sm" c="dimmed">
              The rotation values are displayed below in real time.
            </Text>
          </Card>
        </Parallax>
      </Center>
      <Group>
        <Badge color={info.isHovering ? 'green' : 'gray'} variant="filled">
          {info.isHovering ? 'Hovering' : 'Idle'}
        </Badge>
        <Code>
          X: {info.rotateX.toFixed(1)}° Y: {info.rotateY.toFixed(1)}°
        </Code>
      </Group>
    </Stack>
  );
}
`;

export const onRotationChange: MantineDemo = {
  type: 'code',
  component: Demo,
  code,
  defaultExpanded: false,
};
