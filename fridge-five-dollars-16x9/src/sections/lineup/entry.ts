// Stand-alone entry for the 'lineup' folder: compositions bridge.
//   node tools/stills.mjs src/sections/lineup/entry.ts <compositionId> <local frames...> --out out/lineup
import {registerRoot} from 'remotion';
import {createElement, Fragment} from 'react';
import {SectionComposition} from '../../lib/sectionRoot';
import Section from './Section';

registerRoot(() => createElement(Fragment, null,
  createElement(SectionComposition, {id: 'bridge', Comp: Section}),
));
