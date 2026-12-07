'use client';

import { forwardRef } from 'react';
import { EuropeMap, type EuropeMapProps, type EuropeMapRefHandle } from '@nas-planetek/components';

const EuropeMapClient = forwardRef<EuropeMapRefHandle, Omit<EuropeMapProps, 'ref'>>((props, ref) => (
  <EuropeMap {...props} ref={ref} />
));

EuropeMapClient.displayName = 'EuropeMapClient';

export default EuropeMapClient;
