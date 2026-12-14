import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Group } from '@mantine/core';
import { MantineDemo } from '@mantinex/demo';
import classes from './Parallax.demo.liveVariables.module.css';

function Demo() {
  return (
    <Center h={300}>
      <Parallax
        w={{ base: '100%', xs: 320 }}
        h={200}
        radius="lg"
        threshold={24}
        className={classes.card}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%">
          <Group gap="lg">
            <div className={classes.eye}>
              <div className={classes.pupil} />
            </div>
            <div className={classes.eye}>
              <div className={classes.pupil} />
            </div>
          </Group>
        </Center>
      </Parallax>
    </Center>
  );
}

const code = `
import { Parallax } from '@gfazioli/mantine-parallax';
import { Center, Group } from '@mantine/core';
import classes from './Demo.module.css';

function Demo() {
  return (
    <Center h={300}>
      <Parallax
        w={{ base: '100%', xs: 320 }}
        h={200}
        radius="lg"
        threshold={24}
        className={classes.card}
        bg="var(--mantine-color-default)"
        bd="1px solid var(--mantine-color-default-border)"
      >
        <Center h="100%">
          <Group gap="lg">
            <div className={classes.eye}>
              <div className={classes.pupil} />
            </div>
            <div className={classes.eye}>
              <div className={classes.pupil} />
            </div>
          </Group>
        </Center>
      </Parallax>
    </Center>
  );
}
`;

const cssCode = `
.eye {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border: 2px solid var(--mantine-color-default-border);
  border-radius: 50%;
  background: var(--mantine-color-white);
}

/* The card writes --parallax-ratio-x and -y, from -1 to 1, pointing toward the pointer */
.pupil {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--mantine-color-dark-9);
  transform: translate(
    calc(var(--parallax-ratio-x, 0) * 16px),
    calc(var(--parallax-ratio-y, 0) * 16px)
  );
  transition:
    transform 150ms ease-out,
    background-color 150ms ease-out;
}

/* data-active is on the card while it is active */
.card[data-active] .pupil {
  background: var(--mantine-primary-color-filled);
}
`;

export const liveVariables: MantineDemo = {
  type: 'code',
  component: Demo,
  code: [
    { fileName: 'Demo.tsx', code, language: 'tsx' },
    { fileName: 'Demo.module.css', code: cssCode, language: 'scss' },
  ],
  defaultExpanded: false,
};
