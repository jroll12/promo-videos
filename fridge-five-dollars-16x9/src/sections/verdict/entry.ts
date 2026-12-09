// Stand-alone entry for the 'verdict' folder: compositions hook3 outro.
//   node tools/stills.mjs src/sections/verdict/entry.ts <compositionId> <local frames...> --out out/verdict
import {registerRoot} from 'remotion';
import {createElement, Fragment} from 'react';
import {SectionComposition} from '../../lib/sectionRoot';
import Section from './Section';

registerRoot(() => createElement(Fragment, null,
  createElement(SectionComposition, {id: 'hook3', Comp: Section}),
  createElement(SectionComposition, {id: 'outro', Comp: Section}),
));
