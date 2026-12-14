import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import classes from './Parallax.demo.rimLight.module.css';

function Demo() {
  return (
    <Center h={380}>
      <Parallax
        w={{ base: '100%', xs: 320 }}
        radius="lg"
        threshold={24}
        shadowEffect
        shadowElevation={14}
      >
        <Paper radius="lg" p="xl" className={classes.surface}>
          <Title order={3}>Rim light</Title>
          <Text size="sm" c="dimmed" mt="xs">
            In the dark color scheme a thin inner highlight draws the edge of the card.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Paper, Text, Title } from '@mantine/core';
import classes from './Demo.module.css';

function Demo() {
  return (
    <Center h={380}>
      <Parallax
        w={{ base: '100%', xs: 320 }}
        radius="lg"
        threshold={24}
        shadowEffect
        shadowElevation={14}
      >
        <Paper radius="lg" p="xl" className={classes.surface}>
          <Title order={3}>Rim light</Title>
          <Text size="sm" c="dimmed" mt="xs">
            In the dark color scheme a thin inner highlight draws the edge of
            the card.
          </Text>
        </Paper>
      </Parallax>
    </Center>
  );
}
`;

const cssCode = `
/* A rim light for dark pages: a thin inner highlight on the card's surface */
.surface {
  @mixin dark {
    box-shadow:
      inset 0 0 0 1px rgb(255 255 255 / 0.1),
      inset 0 1px 0 rgb(255 255 255 / 0.22);
  }
}
`;

export const rimLight: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'Demo.module.css', code: cssCode, language: 'scss' },
  ],
  defaultExpanded: false,
};
