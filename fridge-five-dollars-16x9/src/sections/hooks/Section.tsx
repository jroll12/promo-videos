// PLACEHOLDER for the 'hooks' folder (sections: prehook1 hook1 hook2). Replaced in Phase 2 by this folder's agent.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SectionProps} from '../../lib/sectionRoot';
import {useGlobalFrame, useSection} from '../../lib/context';
import {Camera, REST_POSE} from '../../lib/camera';
import {Kitchen, Fridge} from '../../lib/props';
import {FRIDGE_HOME, humAt} from '../../data/contract';
import {C, FONT} from '../../lib/theme';

const Section: React.FC<SectionProps> = ({id}) => {
  const frame = useGlobalFrame();
  const s = useSection();
  return (
    <AbsoluteFill>
      <Camera pose={REST_POSE}>
        <Kitchen frame={frame}>
          <Fridge x={FRIDGE_HOME.x} y={FRIDGE_HOME.y} height={FRIDGE_HOME.height} frame={frame} hum={humAt(frame)} />
        </Kitchen>
      </Camera>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', fontFamily: FONT.display, fontWeight: 800, fontSize: 110, color: C.paper}}>
        {id} {frame - s.startFrame}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export default Section;
