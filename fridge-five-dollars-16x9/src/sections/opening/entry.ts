// Stand-alone entry for the 'opening' folder: compositions intro verse1.
//   node tools/stills.mjs src/sections/opening/entry.ts <compositionId> <local frames...> --out out/opening
import {registerRoot} from 'remotion';
import {createElement, Fragment} from 'react';
import {SectionComposition} from '../../lib/sectionRoot';
import Section from './Section';

registerRoot(() => createElement(Fragment, null,
  createElement(SectionComposition, {id: 'intro', Comp: Section}),
  createElement(SectionComposition, {id: 'verse1', Comp: Section}),
));
