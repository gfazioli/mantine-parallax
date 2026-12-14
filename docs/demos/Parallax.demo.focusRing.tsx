import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Text } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import classes from './Parallax.demo.focusRing.module.css';

function Demo() {
  return (
    <Center h={280}>
      <Parallax
        w={{ base: '100%', xs: 320 }}
        h={180}
        radius="lg"
        threshold={24}
        keyboardEnabled
        keyboardLabel="Product card. Use the arrow keys to tilt it, Escape to reset it."
        keyboardRoleDescription="tilting card"
        classNames={{ wrapper: classes.wrapper, root: classes.root }}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%" p="md">
          <Text fw={600} ta="center">
            Tab here, then arrow keys
          </Text>
        </Center>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Text } from '@mantine/core';
import classes from './Demo.module.css';

function Demo() {
  return (
    <Center h={280}>
      <Parallax
        w={{ base: '100%', xs: 320 }}
        h={180}
        radius="lg"
        threshold={24}
        keyboardEnabled
        keyboardLabel="Product card. Use the arrow keys to tilt it, Escape to reset it."
        keyboardRoleDescription="tilting card"
        classNames={{ wrapper: classes.wrapper, root: classes.root }}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%" p="md">
          <Text fw={600} ta="center">
            Tab here, then arrow keys
          </Text>
        </Center>
      </Parallax>
    </Center>
  );
}
`;

const cssCode = `
/* The wrapper takes the focus and never tilts: hide its ring and draw one on the card */
.wrapper:focus-visible {
  outline: none;
}

.wrapper:focus-visible > .root {
  outline: 2px solid var(--mantine-primary-color-filled);
  outline-offset: calc(0.125rem * var(--mantine-scale));
}
`;

export const focusRing: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'Demo.module.css', code: cssCode, language: 'scss' },
  ],
  defaultExpanded: false,
};
